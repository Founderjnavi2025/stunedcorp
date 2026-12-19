import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { Agent, fetch as undiciFetch } from "undici";
import type { LookupFunction } from "node:net";
import * as ipaddr from "ipaddr.js";

/* ============================================================
 * Konstanta
 * ============================================================ */

const MAX_HTML_SIZE = 1024 * 1024; // 1 MB
const MAX_SUBFETCH_SIZE = 512 * 1024; // 512 KB (robots.txt & sitemap.xml)
const FETCH_TIMEOUT_MS = 12_000;
const ROBOTS_TIMEOUT_MS = 6_000;
const MAX_URL_LENGTH = 2048;
const MAX_REDIRECTS = 5;

// Rate limit in-memory per instance. Tidak berlaku global pada serverless.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_MAX_BUCKETS = 10_000;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const USER_AGENT = "StunedCorp-WebsiteAuditor/2.0";

/* ============================================================
 * Tipe
 * ============================================================ */

type CheckStatus = "passed" | "error" | "warning" | "notice";

type CheckCategory =
  | "Accessibility"
  | "On-Page SEO"
  | "Technical SEO"
  | "Images"
  | "Social Metadata";

type AuditCheck = {
  name: string;
  category: CheckCategory;
  status: CheckStatus;
  detail: string;
  evidence?: string;
  recommendation?: string;
};

type AuditSummary = {
  total: number;
  passed: number;
  errors: number;
  warnings: number;
  notices: number;
};

type AuditInput = {
  status: number;
  protocol: string;
  contentType: string;
  responseTimeMs: number;
  html: string;
  robotsTxt: string | null;
  sitemapXml: string | null;
};

type FetchResult = {
  response: Response;
  dispatcher: Agent;
};

type DnsRecord = { address: string; family: number };

/* ============================================================
 * Util: respons & error
 * ============================================================ */

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

function publicError(message: string, status: number) {
  return json({ error: message }, status);
}

/* ============================================================
 * Util: validasi IP & host (SSRF guard)
 * ============================================================ */

/**
 * Menolak semua IP yang bukan global unicast:
 * private, loopback, link-local, multicast, reserved, documentation,
 * unspecified, broadcast, dan special-use lainnya.
 *
 * ipaddr.js `range()` mengembalikan kategori seperti "unicast" untuk
 * alamat publik yang valid. Semua kategori lain ditolak.
 *
 * Zone ID (mis. "fe80::1%eth0") akan throw saat parse → dianggap tidak aman.
 * IPv4-mapped IPv6 (::ffff:127.0.0.1) dikenali sebagai "ipv4Mapped" → ditolak.
 */
function isPrivateIP(ip: string): boolean {
  try {
    const cleaned = ip.split("%")[0]; // buang zone ID sebelum parse
    const address = ipaddr.parse(cleaned);
    const range = address.range();
    return range !== "unicast";
  } catch {
    return true;
  }
}

function isLocalHostname(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  return (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h === "0.0.0.0" ||
    h === "[::]" ||
    h === "::"
  );
}

/* ============================================================
 * Util: rate limit sederhana (in-memory, per instance)
 * ============================================================ */

function cleanupRateBuckets(now: number): void {
  // Lazy cleanup: hapus bucket kedaluwarsa.
  for (const [key, bucket] of rateBuckets) {
    if (bucket.resetAt <= now) {
      rateBuckets.delete(key);
    }
  }
  // Batas keras agar Map tidak tumbuh tanpa batas.
  if (rateBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
    // Hapus bucket dengan resetAt paling awal (paling lama).
    const sorted = [...rateBuckets.entries()].sort(
      (a, b) => a[1].resetAt - b[1].resetAt
    );
    const toRemove = sorted.slice(0, rateBuckets.size - RATE_LIMIT_MAX_BUCKETS);
    for (const [key] of toRemove) {
      rateBuckets.delete(key);
    }
  }
}

function getClientKey(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}

function checkRateLimit(key: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  cleanupRateBuckets(now);

  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }
  if (bucket.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  bucket.count += 1;
  return { allowed: true, retryAfter: 0 };
}

/* ============================================================
 * Util: DNS + pinned dispatcher (SSRF guard inti)
 * ============================================================ */

/**
 * Membuat Undici Agent dengan lookup yang di-pin ke hasil DNS resolution.
 *
 * Alur:
 * 1. Bersihkan hostname (strip kurung IPv6, lowercase, strip trailing dot).
 * 2. Tolak hostname lokal.
 * 3. Jika hostname adalah IP literal → pakai langsung.
 *    Jika bukan → lakukan lookup DNS sekali.
 * 4. Tolak jika ada IP private di hasil resolusi.
 * 5. Kembalikan Agent dengan lookup custom yang hanya mengembalikan
 *    IP yang sudah divalidasi (mencegah DNS rebinding saat connect).
 */
async function createPinnedDispatcher(
  hostname: string
): Promise<{ dispatcher: Agent; records: DnsRecord[] } | null> {
  const host = hostname
    .replace(/^\[|\]$/g, "")
    .toLowerCase()
    .replace(/\.$/, "");

  if (!host || isLocalHostname(host)) {
    return null;
  }

  let records: DnsRecord[];

  if (isIP(host)) {
    records = [{ address: host, family: isIP(host) }];
  } else {
    try {
      records = await lookup(host, { all: true, verbatim: true });
    } catch {
      return null;
    }
  }

  if (
    records.length === 0 ||
    records.some((record) => isPrivateIP(record.address))
  ) {
    return null;
  }

  const pinnedLookup: LookupFunction = (_hostname, options, callback) => {
    const opts = typeof options === "object" ? options : {};

    // Tentukan family yang diminta.
    let requestedFamily = 0;
    if (typeof opts.family === "number") {
      requestedFamily = opts.family;
    } else if (opts.family === "IPv4") {
      requestedFamily = 4;
    } else if (opts.family === "IPv6") {
      requestedFamily = 6;
    }

    const matching = requestedFamily
      ? records.filter((r) => r.family === requestedFamily)
      : records;

    const wantAll = opts.all === true;

    // Signature callback node:net:
    // - all=true:  (err, addresses[])
    // - all=false: (err, address, family)
    type AllCb = (
      err: NodeJS.ErrnoException | null,
      addresses: DnsRecord[]
    ) => void;
    type OneCb = (
      err: NodeJS.ErrnoException | null,
      address: string,
      family: number
    ) => void;

    if (matching.length === 0) {
      const error = Object.assign(
        new Error("No matching DNS records for pinned lookup"),
        { code: "ENOTFOUND" as const }
      );
      if (wantAll) {
        (callback as unknown as AllCb)(error, []);
      } else {
        (callback as unknown as OneCb)(error, "", 0);
      }
      return;
    }

    if (wantAll) {
      (callback as unknown as AllCb)(null, matching);
      return;
    }

    const first = matching[0];
    (callback as unknown as OneCb)(null, first.address, first.family);
  };

  const dispatcher = new Agent({
    connect: {
      lookup: pinnedLookup,
    },
  });

  return { dispatcher, records };
}

/* ============================================================
 * Util: validasi URL (protokol, kredensial, port)
 * ============================================================ */

/**
 * Validasi URL dasar (tanpa DNS).
 * Mengembalikan pesan error publik jika tidak valid, atau null jika OK.
 */
function validateUrlShape(url: URL): string | null {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return "Protokol tidak diizinkan.";
  }
  if (url.username || url.password) {
    return "URL tidak boleh mengandung kredensial.";
  }
  if (!url.hostname) {
    return "Hostname tidak valid.";
  }

  const allowedPort = url.protocol === "https:" ? "443" : "80";
  // URL.port kosong berarti default port protokol → OK.
  if (url.port && url.port !== allowedPort) {
    return "Website hanya boleh menggunakan port standar HTTP/HTTPS.";
  }

  return null;
}

/* ============================================================
 * Util: fetch dengan timeout + batas ukuran
 * ============================================================ */

async function readLimitedBody(
  response: Response,
  maxBytes: number
): Promise<string> {
  const rawContentLength = response.headers.get("content-length");
  if (rawContentLength !== null) {
    const parsed = Number(rawContentLength);
    if (Number.isFinite(parsed) && parsed > maxBytes) {
      await cancelBody(response);
      throw new Error("BODY_TOO_LARGE");
    }
  }

  if (!response.body) return "";

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = "";
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("BODY_TOO_LARGE");
      }
      result += decoder.decode(value, { stream: true });
    }
    result += decoder.decode();
    return result;
  } catch (err) {
    try {
      await reader.cancel();
    } catch {
      /* ignore */
    }
    throw err;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* ignore */
    }
  }
}

async function cancelBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    /* ignore */
  }
}

/**
 * Fetch satu URL dengan pinned dispatcher.
 *
 * - Tidak pernah mengikuti redirect otomatis (redirect: "manual").
 * - Caller bertanggung jawab menutup dispatcher.
 * - Body response tidak dikonsumsi di sini; caller yang mengurus.
 */
async function fetchWithPin(
  url: URL,
  timeoutMs: number,
  accept: string
): Promise<FetchResult> {
  const pin = await createPinnedDispatcher(url.hostname);
  if (!pin) {
    throw new Error("HOST_NOT_PUBLIC");
  }

  const dispatcher = pin.dispatcher;

  try {
    const response = await undiciFetch(url.toString(), {
      dispatcher,
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "manual",
      headers: {
        "User-Agent": USER_AGENT,
        Accept: accept,
      },
    });

    return {
      response: response as unknown as Response,
      dispatcher,
    };
  } catch (error) {
    await dispatcher.close().catch(() => {});
    throw error;
  }
}

/* ============================================================
 * Util: fetch dengan redirect manual (aman dari SSRF redirect)
 * ============================================================ */

type RedirectResult =
  | { kind: "ok"; response: Response; finalUrl: URL }
  | { kind: "redirect"; location: string }
  | { kind: "too_many" };

/**
 * Fetch dengan redirect manual maksimal MAX_REDIRECTS hop.
 *
 * Setiap hop divalidasi ulang:
 * - protokol http/https
 * - tanpa kredensial
 * - port standar (80/443)
 * - DNS + semua IP publik
 *
 * Dispatcher dan body response selalu ditutup setiap berpindah hop.
 * Caller bertanggung jawab menutup dispatcher pada response final.
 */
async function fetchWithManualRedirects(
  initialUrl: URL,
  timeoutMs: number,
  accept: string
): Promise<{
  response: Response;
  finalUrl: URL;
  dispatcher: Agent;
}> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const shapeError = validateUrlShape(currentUrl);
    if (shapeError) {
      throw new Error(`REDIRECT_INVALID_URL:${shapeError}`);
    }

    const { response, dispatcher } = await fetchWithPin(
      currentUrl,
      timeoutMs,
      accept
    );

    const status = response.status;

    if (status >= 300 && status < 400) {
      const location = response.headers.get("location");
      await cancelBody(response);
      await dispatcher.close().catch(() => {});

      if (!location) {
        throw new Error("REDIRECT_MISSING_LOCATION");
      }

      if (hop === MAX_REDIRECTS) {
        throw new Error("TOO_MANY_REDIRECTS");
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(location, currentUrl);
      } catch {
        throw new Error("REDIRECT_INVALID_LOCATION");
      }

      // Validasi ulang bentuk URL sebelum hop berikutnya.
      const nextShapeError = validateUrlShape(nextUrl);
      if (nextShapeError) {
        throw new Error(`REDIRECT_INVALID_URL:${nextShapeError}`);
      }

      currentUrl = nextUrl;
      continue;
    }

    return { response, finalUrl: currentUrl, dispatcher };
  }

  throw new Error("TOO_MANY_REDIRECTS");
}

/* ============================================================
 * Util: HTML helpers
 * ============================================================ */

function stripNoise(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ");
}

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function getAttr(tag: string, attr: string): string | null {
  const re = new RegExp(
    `\\b${attr}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
    "i"
  );
  const m = tag.match(re);
  if (!m) return null;
  return decodeEntities(m[1] ?? m[2] ?? m[3] ?? "");
}

function findAll(html: string, tag: string): string[] {
  const re = new RegExp(`<${tag}\\b[^>]*>`, "gi");
  return html.match(re) ?? [];
}

/* ============================================================
 * Util: heuristik kata
 * ============================================================ */

function countWords(html: string): number {
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html;
  const text = stripNoise(body)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return 0;
  return text.split(" ").filter((w) => /[a-zA-Z0-9\u00C0-\u024F]/.test(w)).length;
}

/* ============================================================
 * Pemeriksaan audit
 * ============================================================ */

function buildChecks(input: AuditInput): AuditCheck[] {
  const checks: AuditCheck[] = [];
  const {
    status,
    protocol,
    contentType,
    responseTimeMs,
    html,
    robotsTxt,
    sitemapXml,
  } = input;

  const clean = stripNoise(html);

  /* ---------- A. Accessibility ---------- */

  checks.push({
    name: "Website dapat diakses",
    category: "Accessibility",
    status: status >= 200 && status < 400 ? "passed" : "error",
    detail:
      status >= 200 && status < 400
        ? "Halaman berhasil dimuat."
        : "Halaman mengembalikan status gagal.",
    evidence: `HTTP ${status}`,
    recommendation:
      status >= 200 && status < 400
        ? undefined
        : "Pastikan halaman utama dapat diakses tanpa error. Periksa konfigurasi server.",
  });

  checks.push({
    name: "HTTPS aktif",
    category: "Accessibility",
    status: protocol === "https:" ? "passed" : "warning",
    detail:
      protocol === "https:"
        ? "Website menggunakan koneksi aman."
        : "Website belum menggunakan HTTPS.",
    evidence: protocol,
    recommendation:
      protocol === "https:"
        ? undefined
        : "Aktifkan HTTPS agar pengunjung dan mesin pencari mempercayai website Anda.",
  });

  const isHtml = contentType.toLowerCase().includes("text/html");
  checks.push({
    name: "Content-Type HTML",
    category: "Accessibility",
    status: isHtml ? "passed" : "error",
    detail: isHtml
      ? "Server mengembalikan halaman HTML."
      : "Server tidak mengembalikan halaman HTML.",
    evidence: contentType || "tidak diketahui",
    recommendation: isHtml
      ? undefined
      : "Pastikan halaman utama mengembalikan Content-Type text/html.",
  });

  let timeStatus: CheckStatus = "passed";
  let timeDetail = "Waktu respons baik.";
  if (responseTimeMs > 3000) {
    timeStatus = "error";
    timeDetail = "Waktu respons sangat lambat.";
  } else if (responseTimeMs > 1000) {
    timeStatus = "warning";
    timeDetail = "Waktu respons perlu dipercepat.";
  }
  checks.push({
    name: "Waktu respons server",
    category: "Accessibility",
    status: timeStatus,
    detail: timeDetail,
    evidence: `${responseTimeMs} ms`,
    recommendation:
      timeStatus === "passed"
        ? undefined
        : "Optimalkan hosting, cache, dan ukuran halaman agar lebih cepat dimuat.",
  });

  /* ---------- B. On-Page SEO ---------- */

  const titleMatch = clean.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : null;
  const titleLen = title?.length ?? 0;

  checks.push({
    name: "Page title tersedia",
    category: "On-Page SEO",
    status: title && titleLen > 0 ? "passed" : "error",
    detail:
      title && titleLen > 0
        ? "Halaman memiliki judul."
        : "Halaman tidak memiliki judul.",
    evidence: title ? `"${title}"` : "tidak ditemukan",
    recommendation:
      title && titleLen > 0
        ? undefined
        : "Tambahkan tag <title> yang menjelaskan isi halaman.",
  });

  if (title && titleLen > 0) {
    let s: CheckStatus = "passed";
    let d = "Panjang judul ideal.";
    let r: string | undefined;
    if (titleLen < 30) {
      s = "warning";
      d = "Judul terlalu pendek.";
      r = "Perpanjang judul agar lebih deskriptif (idealnya 30–60 karakter).";
    } else if (titleLen > 60) {
      s = "warning";
      d = "Judul terlalu panjang dan bisa terpotong di hasil pencarian.";
      r = "Persingkat judul menjadi sekitar 60 karakter.";
    }
    checks.push({
      name: "Panjang page title",
      category: "On-Page SEO",
      status: s,
      detail: d,
      evidence: `${titleLen} karakter`,
      recommendation: r,
    });
  }

  const metaDescTag = clean.match(
    /<meta\b[^>]*\bname\s*=\s*["']description["'][^>]*>/i
  )?.[0];
  const metaDesc = metaDescTag ? getAttr(metaDescTag, "content") : null;

  checks.push({
    name: "Meta description tersedia",
    category: "On-Page SEO",
    status: metaDesc && metaDesc.length > 0 ? "passed" : "warning",
    detail:
      metaDesc && metaDesc.length > 0
        ? "Halaman memiliki meta description."
        : "Halaman tidak memiliki meta description.",
    evidence: metaDesc ? `"${metaDesc}"` : "tidak ditemukan",
    recommendation:
      metaDesc && metaDesc.length > 0
        ? undefined
        : "Tambahkan meta description yang menjelaskan halaman Anda (idealnya 120–160 karakter).",
  });

  if (metaDesc && metaDesc.length > 0) {
    let s: CheckStatus = "passed";
    let d = "Panjang meta description ideal.";
    let r: string | undefined;
    if (metaDesc.length < 70) {
      s = "warning";
      d = "Meta description terlalu pendek.";
      r = "Perpanjang meta description agar lebih informatif (idealnya 120–160 karakter).";
    } else if (metaDesc.length > 160) {
      s = "warning";
      d = "Meta description terlalu panjang.";
      r = "Persingkat meta description menjadi sekitar 160 karakter.";
    }
    checks.push({
      name: "Panjang meta description",
      category: "On-Page SEO",
      status: s,
      detail: d,
      evidence: `${metaDesc.length} karakter`,
      recommendation: r,
    });
  }

  const h1Tags = findAll(clean, "h1");
  const h1Count = h1Tags.length;

  checks.push({
    name: "H1 tersedia",
    category: "On-Page SEO",
    status: h1Count >= 1 ? "passed" : "error",
    detail:
      h1Count >= 1
        ? "Halaman memiliki heading utama."
        : "Halaman tidak memiliki heading utama (H1).",
    evidence: `${h1Count} H1`,
    recommendation:
      h1Count >= 1
        ? undefined
        : "Tambahkan satu <h1> yang menjelaskan topik utama halaman.",
  });

  if (h1Count >= 1) {
    checks.push({
      name: "Jumlah H1",
      category: "On-Page SEO",
      status: h1Count === 1 ? "passed" : "warning",
      detail:
        h1Count === 1
          ? "Satu H1 per halaman — ideal."
          : "Ada lebih dari satu H1.",
      evidence: `${h1Count} H1`,
      recommendation:
        h1Count === 1
          ? undefined
          : "Gunakan hanya satu H1 agar hierarki halaman jelas.",
    });
  }

  const h2Count = findAll(clean, "h2").length;
  checks.push({
    name: "H2 tersedia",
    category: "On-Page SEO",
    status: h2Count >= 1 ? "passed" : "notice",
    detail:
      h2Count >= 1
        ? "Halaman memiliki sub-heading (H2)."
        : "Halaman belum memiliki sub-heading (H2).",
    evidence: `${h2Count} H2`,
    recommendation:
      h2Count >= 1
        ? undefined
        : "Pertimbangkan menambahkan H2 untuk membagi konten.",
  });

  const htmlTagMatch = clean.match(/<html\b[^>]*>/i)?.[0];
  const lang = htmlTagMatch ? getAttr(htmlTagMatch, "lang") : null;
  checks.push({
    name: "Atribut HTML lang",
    category: "On-Page SEO",
    status: lang && lang.trim().length > 0 ? "passed" : "warning",
    detail: lang
      ? `Bahasa halaman dinyatakan: ${lang}`
      : "Atribut lang pada <html> tidak ditemukan.",
    evidence: lang ?? "tidak ditemukan",
    recommendation: lang
      ? undefined
      : 'Tambahkan atribut lang, misalnya <html lang="id">.',
  });

  const wordCount = countWords(html);
  let wcStatus: CheckStatus = "passed";
  let wcDetail = "Jumlah kata cukup.";
  let wcRec: string | undefined;
  if (wordCount < 300) {
    wcStatus = "notice";
    wcDetail = "Konten halaman relatif singkat.";
    wcRec =
      "Untuk topik kompetitif, pertimbangkan menambah konten berkualitas.";
  }
  checks.push({
    name: "Jumlah kata halaman",
    category: "On-Page SEO",
    status: wcStatus,
    detail: wcDetail,
    evidence: `± ${wordCount} kata`,
    recommendation: wcRec,
  });

  /* ---------- C. Technical SEO ---------- */

  const viewportTag = clean.match(
    /<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/i
  )?.[0];
  checks.push({
    name: "Mobile viewport",
    category: "Technical SEO",
    status: viewportTag ? "passed" : "error",
    detail: viewportTag
      ? "Meta viewport ditemukan."
      : "Meta viewport tidak ditemukan — tampilan mobile berisiko buruk.",
    evidence: viewportTag
      ? getAttr(viewportTag, "content") ?? "ada"
      : "tidak ditemukan",
    recommendation: viewportTag
      ? undefined
      : 'Tambahkan <meta name="viewport" content="width=device-width, initial-scale=1">.',
  });

  const charsetTag = clean.match(
    /<meta\b[^>]*\bcharset\s*=\s*["']?[^"'>\s]+["']?[^>]*>/i
  );
  checks.push({
    name: "Charset dideklarasikan",
    category: "Technical SEO",
    status: charsetTag ? "passed" : "warning",
    detail: charsetTag
      ? "Deklarasi charset ditemukan."
      : "Deklarasi charset tidak ditemukan.",
    evidence: charsetTag
      ? getAttr(charsetTag[0], "charset") ?? "ada"
      : "tidak ditemukan",
    recommendation: charsetTag
      ? undefined
      : 'Tambahkan <meta charset="UTF-8"> di bagian <head>.',
  });

  const canonicalTag = clean.match(
    /<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/i
  )?.[0];
  const canonicalHref = canonicalTag ? getAttr(canonicalTag, "href") : null;
  checks.push({
    name: "Canonical URL",
    category: "Technical SEO",
    status: canonicalHref ? "passed" : "warning",
    detail: canonicalHref
      ? "Canonical URL dideklarasikan."
      : "Canonical URL tidak ditemukan.",
    evidence: canonicalHref ?? "tidak ditemukan",
    recommendation: canonicalHref
      ? undefined
      : 'Tambahkan <link rel="canonical"> untuk menghindari konten duplikat.',
  });

  const robotsMeta = clean.match(
    /<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i
  )?.[0];
  const robotsContent = robotsMeta ? getAttr(robotsMeta, "content") ?? "" : "";
  let robotsStatus: CheckStatus = "passed";
  let robotsDetail = "Tidak ada larangan crawler di meta robots.";
  let robotsRec: string | undefined;
  if (/noindex/i.test(robotsContent)) {
    robotsStatus = "error";
    robotsDetail = "Halaman di-set noindex — tidak akan diindeks Google.";
    robotsRec =
      "Hapus 'noindex' jika halaman ini memang ingin muncul di Google.";
  } else if (/nofollow/i.test(robotsContent)) {
    robotsStatus = "warning";
    robotsDetail = "Meta robots memuat 'nofollow'.";
    robotsRec = "Pastikan 'nofollow' memang disengaja.";
  }
  checks.push({
    name: "Robots meta",
    category: "Technical SEO",
    status: robotsStatus,
    detail: robotsDetail,
    evidence: robotsContent || "tidak ada (default: index, follow)",
    recommendation: robotsRec,
  });

  const faviconTag = clean.match(
    /<link\b[^>]*\brel\s*=\s*["'][^"']*icon[^"']*["'][^>]*>/i
  )?.[0];
  checks.push({
    name: "Favicon",
    category: "Technical SEO",
    status: faviconTag ? "passed" : "notice",
    detail: faviconTag
      ? "Favicon ditemukan."
      : "Favicon tidak terdeteksi di HTML.",
    evidence: faviconTag
      ? getAttr(faviconTag, "href") ?? "ada"
      : "tidak ditemukan",
    recommendation: faviconTag
      ? undefined
      : "Tambahkan favicon agar website tampak profesional di tab browser.",
  });

  let robotsStatus2: CheckStatus = "notice";
  let robotsEvidence = "tidak dapat diakses";
  if (robotsTxt !== null) {
    if (robotsTxt.trim().length === 0) {
      robotsStatus2 = "warning";
      robotsEvidence = "file kosong";
    } else if (/^\s*disallow\s*:\s*\/\s*$/im.test(robotsTxt)) {
      robotsStatus2 = "error";
      robotsEvidence = "Disallow: / terdeteksi";
    } else {
      robotsStatus2 = "passed";
      robotsEvidence = "robots.txt ditemukan dan valid";
    }
  }
  checks.push({
    name: "robots.txt",
    category: "Technical SEO",
    status: robotsStatus2,
    detail:
      robotsStatus2 === "passed"
        ? "robots.txt dapat diakses dan tidak memblokir seluruh situs."
        : robotsStatus2 === "error"
        ? "robots.txt melarang seluruh situs di-crawl."
        : "robots.txt tidak ditemukan atau bermasalah.",
    evidence: robotsEvidence,
    recommendation:
      robotsStatus2 === "passed"
        ? undefined
        : "Pastikan /robots.txt dapat diakses dan tidak memblokir mesin pencari.",
  });

  let sitemapStatus: CheckStatus = "notice";
  let sitemapEvidence = "tidak ditemukan di /sitemap.xml";
  if (sitemapXml !== null && sitemapXml.trim().length > 0) {
    if (/<urlset\b|<sitemapindex\b/i.test(sitemapXml)) {
      sitemapStatus = "passed";
      sitemapEvidence = "sitemap XML valid terdeteksi";
    } else {
      sitemapStatus = "warning";
      sitemapEvidence = "respons bukan sitemap XML yang dikenali";
    }
  }
  checks.push({
    name: "XML sitemap",
    category: "Technical SEO",
    status: sitemapStatus,
    detail:
      sitemapStatus === "passed"
        ? "Sitemap XML ditemukan."
        : "Sitemap XML tidak terdeteksi di /sitemap.xml.",
    evidence: sitemapEvidence,
    recommendation:
      sitemapStatus === "passed"
        ? undefined
        : "Buat dan daftarkan sitemap.xml ke Google Search Console.",
  });

  /* ---------- D. Images ---------- */

  const imgTags = findAll(clean, "img");
  const imgCount = imgTags.length;
  const missingAlt = imgTags.filter((t) => getAttr(t, "alt") === null).length;
  const missingDimension = imgTags.filter(
    (t) => getAttr(t, "width") === null || getAttr(t, "height") === null
  ).length;

  checks.push({
    name: "Jumlah gambar",
    category: "Images",
    status: "notice",
    detail: `Halaman memuat ${imgCount} gambar.`,
    evidence: `${imgCount} <img>`,
  });

  if (imgCount > 0) {
    let altStatus: CheckStatus = "passed";
    let altDetail = "Semua gambar memiliki atribut alt.";
    let altRec: string | undefined;
    if (missingAlt > 0) {
      const ratio = missingAlt / imgCount;
      if (ratio >= 0.5) {
        altStatus = "error";
        altDetail = "Sebagian besar gambar tidak memiliki atribut alt.";
      } else {
        altStatus = "warning";
        altDetail = "Beberapa gambar tidak memiliki atribut alt.";
      }
      altRec = "Tambahkan atribut alt yang deskriptif pada setiap gambar.";
    }
    checks.push({
      name: "Gambar tanpa ALT",
      category: "Images",
      status: altStatus,
      detail: altDetail,
      evidence: `${missingAlt} dari ${imgCount} gambar`,
      recommendation: altRec,
    });

    let dimStatus: CheckStatus = "passed";
    let dimDetail = "Gambar memiliki atribut width/height.";
    let dimRec: string | undefined;
    if (missingDimension > 0) {
      dimStatus = "warning";
      dimDetail =
        "Sebagian gambar tidak memiliki width/height — berisiko menyebabkan layout shift.";
      dimRec = "Tambahkan width dan height pada <img> untuk mencegah CLS.";
    }
    checks.push({
      name: "Gambar tanpa width/height",
      category: "Images",
      status: dimStatus,
      detail: dimDetail,
      evidence: `${missingDimension} dari ${imgCount} gambar`,
      recommendation: dimRec,
    });
  }

  /* ---------- E. Social Metadata ---------- */

  const og = (property: string): string | null => {
    const tag = clean.match(
      new RegExp(
        `<meta\\b[^>]*\\bproperty\\s*=\\s*["']${property}["'][^>]*>`,
        "i"
      )
    )?.[0];
    return tag ? getAttr(tag, "content") : null;
  };

  const ogTitle = og("og:title");
  const ogDesc = og("og:description");
  const ogImage = og("og:image");
  const twitterCardTag = clean.match(
    /<meta\b[^>]*\bname\s*=\s*["']twitter:card["'][^>]*>/i
  )?.[0];
  const twitterCard = twitterCardTag
    ? getAttr(twitterCardTag, "content")
    : null;

  checks.push({
    name: "Open Graph title",
    category: "Social Metadata",
    status: ogTitle ? "passed" : "notice",
    detail: ogTitle
      ? "Open Graph title tersedia."
      : "Open Graph title tidak ditemukan.",
    evidence: ogTitle ?? "tidak ditemukan",
    recommendation: ogTitle
      ? undefined
      : 'Tambahkan <meta property="og:title" content="..."> untuk tampilan berbagi yang lebih baik.',
  });

  checks.push({
    name: "Open Graph description",
    category: "Social Metadata",
    status: ogDesc ? "passed" : "notice",
    detail: ogDesc
      ? "Open Graph description tersedia."
      : "Open Graph description tidak ditemukan.",
    evidence: ogDesc ?? "tidak ditemukan",
    recommendation: ogDesc
      ? undefined
      : 'Tambahkan <meta property="og:description" content="...">.',
  });

  checks.push({
    name: "Open Graph image",
    category: "Social Metadata",
    status: ogImage ? "passed" : "notice",
    detail: ogImage
      ? "Open Graph image tersedia."
      : "Open Graph image tidak ditemukan.",
    evidence: ogImage ?? "tidak ditemukan",
    recommendation: ogImage
      ? undefined
      : 'Tambahkan <meta property="og:image" content="..."> dengan gambar yang representatif.',
  });

  checks.push({
    name: "Twitter Card",
    category: "Social Metadata",
    status: twitterCard ? "passed" : "notice",
    detail: twitterCard
      ? "Twitter Card metadata tersedia."
      : "Twitter Card metadata tidak ditemukan.",
    evidence: twitterCard ?? "tidak ditemukan",
    recommendation: twitterCard
      ? undefined
      : 'Tambahkan <meta name="twitter:card" content="summary_large_image">.',
  });

  return checks;
}

/* ============================================================
 * Skoring
 * ============================================================ */

function summarize(checks: AuditCheck[]): AuditSummary {
  const summary: AuditSummary = {
    total: checks.length,
    passed: 0,
    errors: 0,
    warnings: 0,
    notices: 0,
  };
  for (const c of checks) {
    if (c.status === "passed") summary.passed++;
    else if (c.status === "error") summary.errors++;
    else if (c.status === "warning") summary.warnings++;
    else summary.notices++;
  }
  return summary;
}

function computeScore(summary: AuditSummary): number {
  const penalty = summary.errors * 3 + summary.warnings * 1;
  const score = 100 - penalty;
  return Math.max(0, Math.min(100, score));
}

/* ============================================================
 * Sub-fetch: robots.txt & sitemap.xml (best-effort, aman)
 * ============================================================ */

async function fetchTextIfPossible(
  url: URL,
  timeoutMs: number,
  accept: string
): Promise<string | null> {
  try {
    const { response, dispatcher } = await fetchWithPin(
      url,
      timeoutMs,
      accept
    );

    try {
      if (response.status < 200 || response.status >= 300) {
        await cancelBody(response);
        return null;
      }
      return await readLimitedBody(response, MAX_SUBFETCH_SIZE);
    } finally {
      await dispatcher.close().catch(() => {});
    }
  } catch {
    return null;
  }
}

/* ============================================================
 * Handler POST
 * ============================================================ */

export async function POST(req: NextRequest) {
  try {
    // 1. Rate limiting
    const clientKey = getClientKey(req);
    const rl = checkRateLimit(clientKey);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Silakan coba lagi nanti." },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfter) },
        }
      );
    }

    // 2. Parse JSON
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return publicError("Data permintaan tidak valid.", 400);
    }

    // 3. Validasi input URL (setelah trim)
    const rawUrl = (body as { url?: unknown })?.url;

    if (typeof rawUrl !== "string") {
      return publicError("Masukkan alamat website yang valid.", 400);
    }

    const trimmed = rawUrl.trim();

    if (trimmed.length < 4 || trimmed.length > MAX_URL_LENGTH) {
      return publicError("Masukkan alamat website yang valid.", 400);
    }

    let target: URL;
    try {
      target = new URL(
        /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
      );
    } catch {
      return publicError("Format alamat website tidak valid.", 400);
    }

    // Validasi bentuk URL (protokol, kredensial, port)
    const shapeError = validateUrlShape(target);
    if (shapeError) {
      return publicError(shapeError, 400);
    }

    // 4. Fetch utama dengan redirect manual + SSRF guard per hop
    const startTime = Date.now();

    let response: Response;
    let finalUrl: URL;
    let dispatcher: Agent | null = null;
    let html = "";
    let contentType = "";
    let responseTimeMs = 0;

    try {
      const result = await fetchWithManualRedirects(
        target,
        FETCH_TIMEOUT_MS,
        "text/html"
      );
      response = result.response;
      finalUrl = result.finalUrl;
      dispatcher = result.dispatcher;

      responseTimeMs = Date.now() - startTime;
      contentType = response.headers.get("content-type") || "";

      if (!contentType.toLowerCase().includes("text/html")) {
        await cancelBody(response);
        return publicError(
          "Alamat tersebut tidak mengembalikan halaman HTML.",
          422
        );
      }

      html = await readLimitedBody(response, MAX_HTML_SIZE);
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === "AbortError" || err.name === "TimeoutError") {
          return publicError("Website terlalu lama merespons.", 504);
        }
        if (err.message === "BODY_TOO_LARGE") {
          return publicError(
            "Ukuran halaman terlalu besar untuk diperiksa.",
            413
          );
        }
        if (err.message === "HOST_NOT_PUBLIC") {
          return publicError("Alamat server privat tidak diizinkan.", 400);
        }
        if (err.message === "TOO_MANY_REDIRECTS") {
          return publicError(
            "Website mengalihkan terlalu banyak kali.",
            422
          );
        }
        if (err.message.startsWith("REDIRECT_INVALID_URL:")) {
          return publicError(
            "Website mengalihkan ke alamat yang tidak diizinkan.",
            422
          );
        }
        if (
          err.message === "REDIRECT_MISSING_LOCATION" ||
          err.message === "REDIRECT_INVALID_LOCATION"
        ) {
          return publicError(
            "Website mengembalikan pengalihan yang tidak valid.",
            422
          );
        }
      }

      console.error(
        "[WEBSITE CHECK] fetch gagal:",
        err instanceof Error ? err.message : err
      );

      return publicError("Website tidak dapat dihubungi saat ini.", 502);
    } finally {
      if (dispatcher) {
        await dispatcher.close().catch(() => {});
      }
    }

    // 5. Sub-fetch robots.txt & sitemap.xml (best-effort)
    const origin = `${finalUrl.protocol}//${finalUrl.host}`;

    let robotsUrl: URL;
    let sitemapUrl: URL;
    try {
      robotsUrl = new URL(`${origin}/robots.txt`);
      sitemapUrl = new URL(`${origin}/sitemap.xml`);
    } catch {
      return publicError("Alamat website tidak valid.", 400);
    }

    const [robotsTxt, sitemapXml] = await Promise.all([
      fetchTextIfPossible(robotsUrl, ROBOTS_TIMEOUT_MS, "text/plain"),
      fetchTextIfPossible(
        sitemapUrl,
        ROBOTS_TIMEOUT_MS,
        "application/xml, text/xml"
      ),
    ]);

    // 6. Bangun hasil audit
    const checks = buildChecks({
      status: response.status,
      protocol: finalUrl.protocol,
      contentType,
      responseTimeMs,
      html,
      robotsTxt,
      sitemapXml,
    });

    const summary = summarize(checks);
    const score = computeScore(summary);

    // 7. Simpan ke Supabase (best-effort)
    let saved = false;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("[WEBSITE CHECK] Konfigurasi Supabase tidak ditemukan");
    } else {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { error: saveError } = await supabase
          .from("website_audits")
          .insert({
            website_url: finalUrl.toString(),
            score,
            checks,
          });

        if (saveError) {
          console.error(
            "[WEBSITE CHECK] Supabase insert gagal:",
            saveError.message
          );
        } else {
          saved = true;
        }
      } catch (err) {
        console.error(
          "[WEBSITE CHECK] Supabase error:",
          err instanceof Error ? err.message : err
        );
      }
    }

    return json({
      url: finalUrl.toString(),
      score,
      summary,
      checks,
      saved,
    });
  } catch (err) {
    console.error("[WEBSITE CHECK ERROR]", err);
    return publicError("Terjadi kesalahan saat memeriksa website.", 500);
  }
}
