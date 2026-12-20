"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./page.module.css";

const slides = [
  {
    section: "INTRODUCTION",
    title: "CC SESIL",
    subtitle: "DIGITAL COMMERCE EXPERIENCE",
    description:
      "Membangun pengalaman belanja fashion yang terhubung dari konten hingga pengelolaan toko.",
    type: "cover",
  },
  {
    section: "THE CHALLENGE",
    title: "Konten menarik. Tetapi bagaimana pelanggan membeli?",
    description:
      "Bisnis fashion membutuhkan lebih dari sekadar konten media sosial. Pelanggan perlu menemukan produk, memahami harga, dan melakukan pemesanan dengan mudah.",
    points: [
      ["01", "Konten tersebar", "Video dan informasi produk berada di tempat berbeda."],
      ["02", "Informasi produk", "Pelanggan perlu mencari detail produk secara manual."],
      ["03", "Proses pemesanan", "Alur pembelian perlu dibuat lebih terstruktur."],
    ],
    type: "challenge",
  },
  {
    section: "THE SOLUTION",
    title: "Satu pengalaman. Satu ekosistem.",
    description:
      "CC SESIL dirancang sebagai pusat pengalaman digital toko fashion yang menghubungkan katalog, video, checkout, dan administrasi.",
    points: [
      ["01", "Storefront", "Etalase produk digital."],
      ["02", "Video Commerce", "Konten video terhubung dengan produk."],
      ["03", "Admin System", "Pusat pengelolaan operasional."],
    ],
    type: "solution",
  },
  {
    section: "CUSTOMER EXPERIENCE",
    title: "Pelanggan menemukan produk dengan mudah.",
    description:
      "Pengalaman belanja dimulai dari katalog yang menampilkan koleksi produk, harga, dan informasi yang dibutuhkan pelanggan.",
    points: [
      ["01", "Discover", "Menemukan koleksi."],
      ["02", "Explore", "Melihat detail produk."],
      ["03", "Purchase", "Melanjutkan ke checkout."],
    ],
    type: "customer",
  },
  {
    section: "VIDEO COMMERCE",
    title: "Video menjadi pintu masuk penjualan.",
    description:
      "Konten Facebook dan Reels dapat diarahkan ke produk terkait sehingga pelanggan tidak hanya menonton, tetapi juga dapat melanjutkan ke katalog.",
    points: [
      ["01", "Video", "Konten promosi."],
      ["02", "Product Link", "Produk terkait."],
      ["03", "Checkout", "Langkah pembelian."],
    ],
    type: "video",
  },
  {
    section: "PRODUCT CATALOG",
    title: "Koleksi produk dalam satu tempat.",
    description:
      "Setiap produk memiliki kode, nama, harga, dan informasi katalog yang dapat dikelola secara terpusat.",
    type: "catalog",
  },
  {
    section: "ADMIN MANAGEMENT",
    title: "Operasional toko lebih terorganisir.",
    description:
      "Dashboard admin menjadi pusat untuk melihat ringkasan produk, konten video, dan aktivitas pengelolaan toko.",
    points: [
      ["01", "Product Management", "Informasi koleksi."],
      ["02", "Content Management", "Pengelolaan video."],
      ["03", "Store Overview", "Ringkasan operasional."],
    ],
    type: "admin",
  },
  {
    section: "ORDER WORKFLOW",
    title: "Alur pemesanan yang lebih jelas.",
    description:
      "Pelanggan memilih produk dan mengisi checkout. Admin kemudian dapat menangani konfirmasi serta proses pesanan.",
    points: [
      ["01", "Pilih produk", "Pelanggan menentukan koleksi."],
      ["02", "Checkout", "Mengisi informasi pemesanan."],
      ["03", "Konfirmasi", "Admin menangani pesanan."],
      ["04", "Pemrosesan", "Pesanan masuk proses operasional."],
    ],
    type: "workflow",
  },
  {
    section: "BUSINESS VALUE",
    title: "Bukan hanya tampilan toko.",
    description:
      "Sistem ini menjadi fondasi untuk menghubungkan aktivitas pemasaran digital dengan proses operasional bisnis.",
    points: [
      ["01", "Customer Journey", "Pengalaman pelanggan lebih terarah."],
      ["02", "Centralized Catalog", "Informasi produk lebih terpusat."],
      ["03", "Operational Structure", "Pengelolaan lebih terorganisir."],
    ],
    type: "value",
  },
  {
    section: "ROADMAP",
    title: "Fondasi hari ini. Pengembangan berikutnya.",
    description:
      "Pengembangan selanjutnya dapat diarahkan pada kebutuhan operasional toko setelah proses dan kebutuhan bisnis tervalidasi.",
    points: [
      ["PHASE 01", "Fondasi", "Katalog, video, dan dashboard demo."],
      ["PHASE 02", "Operasional", "Penyimpanan produk dan pesanan."],
      ["PHASE 03", "Integrasi", "Pembayaran dan notifikasi."],
      ["PHASE 04", "Optimasi", "Laporan dan pengembangan lanjutan."],
    ],
    type: "roadmap",
  },
  {
    section: "THANK YOU",
    title: "Let's build the next experience.",
    subtitle: "CC SESIL × STUNEDCORP",
    description:
      "Digital Business Solutions",
    type: "closing",
  },
];

const products = [
  { code: "0057", name: "Tanktop Knit Navy", price: "39.000", color: "navy" },
  { code: "0058", name: "Tanktop Knit Hitam", price: "39.000", color: "black" },
  { code: "0059", name: "Hotpen Cindy", price: "55.000", color: "brown" },
  { code: "0060", name: "Kaos Sale", price: "43.000", color: "cream" },
];

export default function PresentationPage() {
  const [current, setCurrent] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const goTo = useCallback((index: number) => {
    setCurrent(Math.max(0, Math.min(index, slides.length - 1)));
  }, []);

  const next = useCallback(() => {
    setCurrent((value) => Math.min(value + 1, slides.length - 1));
  }, []);

  const previous = useCallback(() => {
    setCurrent((value) => Math.max(value - 1, 0));
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") next();
      if (e.key === "ArrowLeft") previous();
      if (e.key === "Home") goTo(0);
      if (e.key === "End") goTo(slides.length - 1);
      if (e.key === "Escape") setFullscreen(false);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [next, previous, goTo]);

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  }

  const slide = slides[current];

  return (
    <main className={styles.presentation}>
      <div className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>C</span>
          <span>CC SESIL <small>× STUNEDCORP</small></span>
        </div>
        <span className={styles.topLabel}>BUSINESS PRESENTATION / 2026</span>
        <button className={styles.fullscreen} onClick={toggleFullscreen}>
          ⛶ <span>Fullscreen</span>
        </button>
      </div>

      <section className={styles.viewport}>
        <div className={styles.slide} key={current}>
          <div className={styles.slideHeader}>
            <span>{slide.section}</span>
            <span>{String(current + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
          </div>

          {slide.type === "cover" && (
            <div className={styles.cover}>
              <div className={styles.coverText}>
                <span className={styles.overline}>DIGITAL COMMERCE EXPERIENCE</span>
                <h1>CC <em>SESIL.</em></h1>
                <p>{slide.description}</p>
                <div className={styles.coverTag}>A DIGITAL STORE CONCEPT</div>
              </div>
              <div className={styles.coverVisual}>
                <div className={styles.coverCircle}>CC</div>
                <div className={styles.coverCaption}>
                  <span>FASHION</span>
                  <strong>MEETS DIGITAL.</strong>
                </div>
              </div>
            </div>
          )}

          {slide.type === "closing" && (
            <div className={styles.closing}>
              <span className={styles.overline}>THANK YOU FOR YOUR TIME</span>
              <h1>Let's build<br /><em>the next experience.</em></h1>
              <p>{slide.description}</p>
              <strong>CC SESIL × STUNEDCORP</strong>
            </div>
          )}

          {slide.type === "catalog" && (
            <div className={styles.standard}>
              <div className={styles.heading}>
                <span className={styles.overline}>{slide.section}</span>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
              </div>
              <div className={styles.productGrid}>
                {products.map((product) => (
                  <article className={styles.product} key={product.code}>
                    <div className={`${styles.productVisual} ${styles[product.color]}`}>
                      <span>CC</span>
                    </div>
                    <div className={styles.productInfo}>
                      <small>CODE {product.code}</small>
                      <strong>{product.name}</strong>
                      <b>Rp {product.price}</b>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {slide.type === "admin" && (
            <div className={styles.adminLayout}>
              <div className={styles.heading}>
                <span className={styles.overline}>{slide.section}</span>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
                <div className={styles.points}>
                  {slide.points?.map((p) => (
                    <div className={styles.point} key={p[0]}>
                      <small>{p[0]}</small>
                      <strong>{p[1]}</strong>
                      <span>{p[2]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={styles.dashboardMock}>
                <div className={styles.mockHeader}>CC SESIL <span>ADMIN</span></div>
                <div className={styles.mockWelcome}>Store Overview</div>
                <div className={styles.mockStats}>
                  <div><small>PRODUCTS</small><b>04</b></div>
                  <div><small>VIDEOS</small><b>03</b></div>
                  <div><small>ORDERS</small><b>00</b></div>
                </div>
                <div className={styles.mockChart}>
                  <span>CONTENT OVERVIEW</span>
                  <div className={styles.bars}>
                    {[35, 60, 45, 85, 55, 75, 95].map((n, i) => (
                      <i key={i} style={{ height: `${n}%` }} />
                    ))}
                  </div>
                </div>
                <small className={styles.demoNote}>ILLUSTRATIVE DEMO INTERFACE</small>
              </div>
            </div>
          )}

          {slide.type !== "cover" &&
            slide.type !== "closing" &&
            slide.type !== "catalog" &&
            slide.type !== "admin" && (
            <div className={styles.standard}>
              <div className={styles.heading}>
                <span className={styles.overline}>{slide.section}</span>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
              </div>

              {slide.type === "video" && (
                <div className={styles.videoVisual}>
                  <div className={styles.phone}>
                    <div className={styles.phoneScreen}>
                      <span>CC SESIL</span>
                      <div className={styles.videoPlaceholder}>▶</div>
                      <strong>NEW COLLECTION</strong>
                      <small>Discover the look</small>
                      <div className={styles.phoneProduct}>Lihat Produk ↓</div>
                    </div>
                  </div>
                  <div className={styles.videoSteps}>
                    {slide.points?.map((p) => (
                      <div className={styles.point} key={p[0]}>
                        <small>{p[0]}</small>
                        <strong>{p[1]}</strong>
                        <span>{p[2]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {slide.type !== "video" && (
                <div className={styles.points}>
                  {slide.points?.map((p) => (
                    <div className={styles.point} key={p[0]}>
                      <small>{p[0]}</small>
                      <strong>{p[1]}</strong>
                      <span>{p[2]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <footer className={styles.controls}>
        <div className={styles.progress}>
          <div style={{ width: `${((current + 1) / slides.length) * 100}%` }} />
        </div>

        <div className={styles.footerInfo}>
          <span>STUNEDCORP <i>·</i> DIGITAL BUSINESS SOLUTIONS</span>
          <div className={styles.dots}>
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Slide ${i + 1}`}
                className={current === i ? styles.dotActive : ""}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
          <div className={styles.navButtons}>
            <button onClick={previous} disabled={current === 0}>←</button>
            <button onClick={next} disabled={current === slides.length - 1}>→</button>
          </div>
        </div>
        <div className={styles.keyboardHint}>USE ← → ARROW KEYS TO NAVIGATE</div>
      </footer>
    </main>
  );
}
