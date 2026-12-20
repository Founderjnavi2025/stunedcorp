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
  ["▦", "Dashboard", "#dashboard"],
  ["👗", "Produk", "#produk"],
  ["🛍️", "Pesanan", "#pesanan"],
  ["👥", "Pelanggan", "#pelanggan"],
  ["🏷️", "Kategori", "#kategori"],
  ["▶", "Konten Katalog", "#konten"],
  ["🎥", "Video", "/portfolio-lab/cii-cindy/admin/videos"],
  ["📊", "Laporan", "#laporan"],
  ["％", "Diskon & Promo", "#promo"],
  ["⚙", "Pengaturan", "#pengaturan"],
];

export default function AdminDashboard() {
  const [videos, setVideos] = useState<Video[]>(dataset.videos);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setVideos([...dataset.videos, ...JSON.parse(saved)]);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const activeVideos = videos.filter(
    (video) => video.status === "published"
  ).length;

  return (
    <main className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>C</div>
          <div>
            <strong>CC SESIL</strong>
            <span>Sesilia Nic Cindy</span>
            <small>INDONESIAN CLOTHING STORE</small>
          </div>
        </div>

        <nav className={styles.menu}>
          {menu.map(([icon, label, href], index) => (
            <a
              key={label}
              href={href}
              className={index === 0 ? styles.active : ""}
            >
              <span>{icon}</span>
              {label}
              {label === "Pesanan" && (
                <small className={styles.menuBadge}>0</small>
              )}
            </a>
          ))}
        </nav>

        <div className={styles.promo}>
          <div className={styles.promoImage}>♡</div>
          <strong>Koleksi CC SESIL</strong>
          <span>Lihat katalog toko</span>
          <Link href="/portfolio-lab/cii-cindy">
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

      <section className={styles.main} id="dashboard">
        <header className={styles.topbar}>
          <div>
            <span className={styles.eyebrow}>STORE MANAGEMENT</span>
            <h1>Dashboard <span>♡</span></h1>
            <p>Selamat datang di pusat operasional CC SESIL.</p>
          </div>
          <div className={styles.topActions}>
            <span className={styles.demo}>MODE DEMO</span>
            <Link href="/portfolio-lab/cii-cindy">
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
              <span>Produk dalam dataset</span>
            </div>
          </article>

          <article>
            <span className={styles.statIcon}>🎥</span>
            <div>
              <small>Total Konten Video</small>
              <strong>{videos.length}</strong>
              <span>{activeVideos} sudah dipublikasikan</span>
            </div>
          </article>

          <article>
            <span className={styles.statIcon}>🛍️</span>
            <div>
              <small>Pesanan Tercatat</small>
              <strong>0</strong>
              <span>Belum terhubung ke penyimpanan pesanan</span>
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
                        <td>
                          <strong>{product.name}</strong>
                        </td>
                        <td>
                          <span className={styles.code}>
                            {product.code}
                          </span>
                        </td>
                        <td>
                          Rp {product.price.toLocaleString("id-ID")}
                        </td>
                        <td>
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
                  <p>Kelola video Facebook dan hubungkan dengan produk.</p>
                </div>
              </div>

              <div className={styles.empty}>
                <span>🎥</span>
                <strong>Manajemen Konten Katalog</strong>
                <p>
                  Tambahkan video Facebook, judul konten, kode produk,
                  nama produk, dan harga melalui halaman manajemen video.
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
                {videos.slice(-4).reverse().map((video) => (
                  <article key={video.id}>
                    <span className={styles.play}>▶</span>
                    <div>
                      <strong>{video.title}</strong>
                      <small>
                        {video.productCodes.join(", ")}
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
