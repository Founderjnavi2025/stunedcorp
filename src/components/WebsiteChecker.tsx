"use client";

import { useState } from "react";
import styles from "./WebsiteChecker.module.css";

type CheckStatus = "passed" | "error" | "warning" | "notice";

type CheckCategory =
  | "Accessibility"
  | "On-Page SEO"
  | "Technical SEO"
  | "Images"
  | "Social Metadata";

type Check = {
  name: string;
  category: CheckCategory;
  status: CheckStatus;
  detail: string;
  evidence?: string;
  recommendation?: string;
};

type Summary = {
  total: number;
  passed: number;
  errors: number;
  warnings: number;
  notices: number;
};

type Result = {
  url: string;
  score: number;
  summary: Summary;
  checks: Check[];
};

const STATUS_LABEL: Record<CheckStatus, string> = {
  passed: "Baik",
  error: "Error",
  warning: "Perlu dicek",
  notice: "Info",
};

const STATUS_ICON: Record<CheckStatus, string> = {
  passed: "✓",
  error: "✕",
  warning: "!",
  notice: "i",
};

const STATUS_CLASS: Record<CheckStatus, string | undefined> = {
  passed: styles.pass,
  error: styles.fail,
  warning: styles.warn,
  notice: styles.notice,
};

const CATEGORY_ORDER: CheckCategory[] = [
  "Accessibility",
  "On-Page SEO",
  "Technical SEO",
  "Images",
  "Social Metadata",
];

function scoreColor(score: number): string {
  if (score >= 80) return "#16a34a";
  if (score >= 50) return "#eab308";
  return "#dc2626";
}

export default function WebsiteChecker() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  async function handleCheck(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanUrl = url.trim();

    setError("");
    setResult(null);

    if (cleanUrl.length < 4) {
      setError("Masukkan alamat website yang benar.");
      return;
    }

    if (/\s/.test(cleanUrl)) {
      setError("Alamat website tidak boleh mengandung spasi.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/website-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: cleanUrl }),
      });

      const raw = await response.text();
      let data: {
        error?: string;
        url?: string;
        score?: number;
        summary?: Summary;
        checks?: Check[];
      };

      try {
        data = JSON.parse(raw);
      } catch {
        console.error("Respons API bukan JSON:", response.status, raw);
        throw new Error("Server tidak memberikan respons yang valid.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Pemeriksaan gagal.");
      }

      if (
        typeof data.score !== "number" ||
        !Array.isArray(data.checks) ||
        !data.summary
      ) {
        throw new Error("Format hasil pemeriksaan tidak valid.");
      }

      setResult({
        url: data.url || cleanUrl,
        score: data.score,
        summary: data.summary,
        checks: data.checks,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi."
      );
    } finally {
      setLoading(false);
    }
  }

  const grouped = result
    ? CATEGORY_ORDER.map((cat) => ({
        category: cat,
        items: result.checks.filter((c) => c.category === cat),
      })).filter((g) => g.items.length > 0)
    : [];

  return (
    <section className={styles.checker} id="website-checker">
      <div className={styles.heading}>
        <span>FREE TECHNICAL SEO AUDIT</span>

        <h2>Bagaimana kondisi teknis website kamu?</h2>

        <p>
          Periksa dasar-dasar Technical SEO website Anda secara gratis bersama
          StunedCorp.
        </p>
      </div>

      <form onSubmit={handleCheck} className={styles.form}>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Masukkan alamat website..."
          inputMode="url"
          autoComplete="url"
          required
          disabled={loading}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Memeriksa..." : "Periksa Website"}
        </button>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className={styles.result}>
          <div className={styles.score}>
            <strong style={{ color: scoreColor(result.score) }}>
              {result.score}
            </strong>
            <span>Site Health Score</span>
          </div>

          <p className={styles.url}>{result.url}</p>

          <div className={styles.summary}>
            <div>
              <strong>{result.summary.total}</strong>
              <small>Total</small>
            </div>
            <div>
              <strong>{result.summary.passed}</strong>
              <small>Passed</small>
            </div>
            <div className={styles.fail}>
              <strong>{result.summary.errors}</strong>
              <small>Error</small>
            </div>
            <div className={styles.warn}>
              <strong>{result.summary.warnings}</strong>
              <small>Warning</small>
            </div>
            <div className={styles.notice}>
              <strong>{result.summary.notices}</strong>
              <small>Notice</small>
            </div>
          </div>

          <p className={styles.disclaimer}>
            Skor ini adalah estimasi berdasarkan pemeriksaan teknis yang
            dilakukan, bukan jaminan peringkat di Google.
          </p>

          {grouped.map((group) => (
            <div key={group.category} className={styles.group}>
              <h3>{group.category}</h3>
              <div className={styles.checks}>
                {group.items.map((check) => (
                  <div key={check.name} className={styles.check}>
                    <span
                      className={STATUS_CLASS[check.status]}
                      aria-label={STATUS_LABEL[check.status]}
                    >
                      {STATUS_ICON[check.status]}
                    </span>

                    <div className={styles.checkBody}>
                      <strong>{check.name}</strong>
                      <small>{check.detail}</small>
                      {check.evidence && (
                        <em className={styles.evidence}>
                          {check.evidence}
                        </em>
                      )}
                      {check.recommendation && (
                        <p className={styles.recommendation}>
                          {check.recommendation}
                        </p>
                      )}
                    </div>

                    <b className={STATUS_CLASS[check.status]}>
                      {STATUS_LABEL[check.status]}
                    </b>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <a href="mailto:hello@stunedcorp.com">
            Butuh bantuan memperbaiki website?
            Hubungi StunedCorp
          </a>
        </div>
      )}
    </section>
  );
}
