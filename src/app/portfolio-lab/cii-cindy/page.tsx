"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import dataset from "../data/produkdatasetsementara.json";

type Video = {
  id: string;
  url: string;
  title: string;
  productCodes: string[];
  status: string;
};

const STORAGE_KEY = "cii-cindy-admin-videos";

const menu = [
  ["▦", "Dashboard", "#dashboard", true],
  ["👗", "Produk", "#produk", true],
  ["🛍️", "Pesanan", "#pesanan", true],
  ["👥", "Pelanggan", "#pelanggan", false],
  ["🏷️", "Kategori", "#kategori", false],
  ["▶", "Konten Katalog", "#konten", true],
  ["🎥", "Video", "/portfolio-lab/cii-cindy/admin/videos", true],
  ["📊", "Laporan", "#laporan", false],
  ["％", "Diskon & Promo", "#promo", false],
  ["⚙", "Pengaturan", "#pengaturan", false],
] as const;

export default function AdminDashboard() {
  const [videos, setVideos] = useState<Video[]>(dataset.videos);
  const [isReady, setIsReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setVideos([...dataset.videos, ...JSON.parse(saved)]);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = original;
    };
  }, [menuOpen]);

  const activeVideos = videos.filter(
    (video) => video.status === "published"
  ).length;

  const orderCount = 0;

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main className={styles.page}>
      <aside
        className={`${styles.sidebar} ${
          menuOpen ? styles.sidebarOpen : ""
        }`}
      >
        <button
          type="button"
          className={styles.closeMenu}
          onClick={closeMenu}
          aria-label="Tutup menu"
        >
          ✕
        </button>

        <div className={styles.logo}>
          <div className={styles.logoIcon}>C</div>
          <div>
            <strong>CC SESIL</strong>
            <span>Sesilia Nic Cindy</span>
            <small>INDONESIAN CLOTHING STORE</small>
          </div>
        </div>

        <nav className={styles.menu}>
          {menu.map(([icon, label, href, available], index) => (
            <a
              key={label}
              href={href}
              className={[
                index === 0 ? styles.active : "",
                !available ? styles.menuDisabled : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={closeMenu}
              aria-disabled={!available}
            >
              <span>{icon}</span>
              {label}
              {!available && (
                <small className={styles.soonBadge}>Segera</small>
              )}
              {label === "Pesanan" && orderCount > 0 && (
                <small className={styles.menuBadge}>{orderCount}</small>
              )}
            </a>
          ))}
        </nav>

        <div className={styles.promo}>
          <div className={styles.promoImage}>♡</div>
          <strong>Koleksi CC SESIL</strong>
          <span>Lihat katalog toko</span>
          <Link href="/portfolio-lab/cii-cindy" onClick={closeMenu}>
            Buka Katalog →
          </Link>
        </div>

        <div className={styles.sidebarUser}>
          <div className={styles.avatar}>S</div>
          <div>
            <strong>Sesilia Nic</strong>
            <small>Admin Toko</small>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <div
          className={styles.overlay}
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      <section className={styles.main} id="dashboard">
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu"
            >
              ☰
            </button>
            <div>
              <span className={styles.eyebrow}>STORE MANAGEMENT</span>
              <h1>
                Dashboard <span>♡</span>
              </h1>
              <p>Selamat datang di pusat operasional CC SESIL.</p>
            </div>
          </div>

          <div className={styles.topActions}>
            <span className={styles.demo}>MODE DEMO</span>
            <Link
              href="/portfolio-lab/cii-cindy"
              className={styles.storeLink}
            >
              Lihat Toko ↗
            </Link>
          </div>
        </header>

        <section className={styles.stats}>
          <article>
            <span className={styles.statIcon}>👗</span>
            <div>
              <small>Total Produk</small>
              <strong>{dataset.products.length}</strong>
              <span>Produk aktif di katalog</span>
            </div>
          </article>

          <article>
            <span className={styles.statIcon}>🎥</span>
            <div>
              <small>Total Konten Video</small>
              <strong>{videos.length}</strong>
              <span>
                {activeVideos} sudah dipublikasikan
              </span>
            </div>
          </article>

          <article>
            <span className={styles.statIcon}>🛍️</span>
            <div>
              <small>Pesanan Tercatat</small>
              <strong>{orderCount}</strong>
              <span>Belum terhubung ke penyimpanan</span>
            </div>
          </article>

          <article>
            <span className={styles.statIcon}>📦</span>
            <div>
              <small>Status Sistem</small>
              <strong>Demo</strong>
              <span>Data tersimpan lokal di browser</span>
            </div>
          </article>
        </section>

        <div className={styles.content}>
          <div className={styles.leftColumn}>
            <section className={styles.card} id="produk">
              <div className={styles.cardHeader}>
                <div>
                  <h2>Daftar Produk</h2>
                  <p>Katalog produk CC SESIL</p>
                </div>
                <span className={styles.count}>
                  {dataset.products.length} produk
                </span>
              </div>

              <div className={styles.tableWrap}>
                <table>
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Kode</th>
                      <th>Harga</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dataset.products.map((product) => (
                      <tr key={product.code}>
                        <td data-label="Produk">
                          <strong>{product.name}</strong>
                        </td>
                        <td data-label="Kode">
                          <span className={styles.code}>
                            {product.code}
                          </span>
                        </td>
                        <td data-label="Harga">
                          Rp{" "}
                          {product.price.toLocaleString("id-ID")}
                        </td>
                        <td data-label="Status">
                          <span className={styles.activeStatus}>
                            ● Terdaftar
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={styles.card} id="pesanan">
              <div className={styles.cardHeader}>
                <div>
                  <h2>Pesanan Terbaru</h2>
                  <p>Aktivitas pemesanan pelanggan</p>
                </div>
                <span className={styles.count}>Belum tersedia</span>
              </div>

              <div className={styles.empty}>
                <span>🛍️</span>
                <strong>Belum ada data pesanan</strong>
                <p>
                  Pesanan akan muncul di sini setelah checkout
                  terhubung ke sistem penyimpanan.
                </p>
              </div>
            </section>
          </div>

          <aside className={styles.rightColumn}>
            <section className={styles.card} id="konten">
              <div className={styles.cardHeader}>
                <div>
                  <h2>Konten Katalog</h2>
                  <p>
                    Kelola video Facebook dan hubungkan dengan
                    produk.
                  </p>
                </div>
              </div>

              <div className={styles.empty}>
                <span>🎥</span>
                <strong>Manajemen Konten Katalog</strong>
                <p>
                  Tambahkan video Facebook, judul konten, kode
                  produk, nama produk, dan harga melalui halaman
                  manajemen video.
                </p>

                <Link
                  href="/portfolio-lab/cii-cindy/admin/videos"
                  className={styles.manageLink}
                >
                  Buka Manajemen Video →
                </Link>
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h2>Video Terdaftar</h2>
                  <p>Ringkasan konten katalog</p>
                </div>
                <Link href="/portfolio-lab/cii-cindy/admin/videos">
                  Kelola →
                </Link>
              </div>

              <div className={styles.videoList}>
                {!isReady && (
                  <p className={styles.videoLoading}>
                    Memuat daftar video...
                  </p>
                )}

                {isReady &&
                  videos
                    .slice(-4)
                    .reverse()
                    .map((video) => (
                      <article key={video.id}>
                        <span className={styles.play}>▶</span>
                        <div>
                          <strong>{video.title}</strong>
                          <small>
                            {video.productCodes.join(", ") ||
                              "Tanpa produk"}
                          </small>
                        </div>
                        <span className={styles.videoStatus}>
                          {video.status === "published"
                            ? "Live"
                            : video.status === "inactive"
                              ? "Nonaktif"
                              : "Draft"}
                        </span>
                      </article>
                    ))}

                {isReady && videos.length === 0 && (
                  <p className={styles.videoLoading}>
                    Belum ada video terdaftar.
                  </p>
                )}
              </div>

              <Link
                className={styles.manageLink}
                href="/portfolio-lab/cii-cindy/admin/videos"
              >
                Buka Manajemen Video →
              </Link>
            </section>
          </aside>
        </div>

        <footer className={styles.footer}>
          CC SESIL · Admin Dashboard · Demo Environment
        </footer>
      </section>
    </main>
  );
}
