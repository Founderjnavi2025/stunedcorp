"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import dataset from "./data/produkdatasetsementara.json";

type Video = {
  id: string;
  url: string;
  title: string;
  productCodes: string[];
  status: string;
};

export default function CiiCindyCatalog() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [likes, setLikes] = useState<string[]>([]);

  useEffect(() => {
    const savedVideos = localStorage.getItem("cii-cindy-admin-videos");
    const savedLikes = localStorage.getItem("cii-cindy-likes");

    let extraVideos: Video[] = [];

    try {
      extraVideos = savedVideos ? JSON.parse(savedVideos) : [];
    } catch {
      extraVideos = [];
    }

    try {
      setLikes(savedLikes ? JSON.parse(savedLikes) : []);
    } catch {
      setLikes([]);
    }

    setVideos([...dataset.videos, ...extraVideos]);
  }, []);

  function toggleLike(id: string) {
    const updated = likes.includes(id)
      ? likes.filter((item) => item !== id)
      : [...likes, id];

    setLikes(updated);
    localStorage.setItem("cii-cindy-likes", JSON.stringify(updated));
  }

  function getProduct(code: string) {
    return dataset.products.find((item) => item.code === code);
  }

  function checkout(codes: string[]) {
    window.location.href =
      "/portfolio-lab/cii-cindy/checkout?codes=" +
      encodeURIComponent(codes.join(","));
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>VIDEO COMMERCE</span>
          <h1>CC SESIL</h1>
          <p>Grosir Baju Cewek · Koleksi terbaru</p>
        </div>
        <a href="/portfolio-lab/cii-cindy/checkout" className={styles.cart}>
          <span>🛒</span> Checkout
        </a>
      </header>

      <div className={styles.feed}>
        {videos.map((video) => {
          const products = video.productCodes
            .map(getProduct)
            .filter(
              (product): product is NonNullable<typeof product> =>
                Boolean(product && product.active)
            );

          const embedUrl =
            "https://www.facebook.com/plugins/video.php?href=" +
            encodeURIComponent(video.url) +
            "&show_text=false&width=500";

          return (
            <article className={styles.reel} key={video.id}>
              <div className={styles.videoArea}>
                <iframe
                  src={embedUrl}
                  title={video.title}
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />

                <div className={styles.videoOverlay}>
                  <div className={styles.videoText}>
                    <span className={styles.videoLabel}>CC SESIL VIDEO</span>
                    <h2>{video.title}</h2>
                    <p>Pilih kode produk di bawah untuk membeli.</p>
                  </div>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => toggleLike(video.id)}
                      className={likes.includes(video.id) ? styles.liked : ""}
                    >
                      <span>{likes.includes(video.id) ? "♥" : "♡"}</span>
                      <small>{likes.includes(video.id) ? "Liked" : "Like"}</small>
                    </button>

                    <a href={video.url} target="_blank" rel="noreferrer">
                      <span>↗</span>
                      <small>Video</small>
                    </a>
                  </div>
                </div>
              </div>

              <div className={styles.products}>
                <div className={styles.productHeading}>
                  <strong>Produk dalam video</strong>
                  <span>{products.length} produk</span>
                </div>

                {products.map((product) => (
                  <button
                    key={product.code}
                    className={styles.productButton}
                    onClick={() => checkout([product.code])}
                  >
                    <span>
                      <strong>{product.code}</strong>
                      <small>{product.name}</small>
                    </span>
                    <span className={styles.price}>
                      Rp{product.price.toLocaleString("id-ID")}
                      <b>›</b>
                    </span>
                  </button>
                ))}

                {products.length > 1 && (
                  <button
                    className={styles.buyAll}
                    onClick={() => checkout(products.map((p) => p.code))}
                  >
                    Beli semua produk dalam video
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {videos.length === 0 && (
          <div className={styles.empty}>
            <span>▶</span>
            <h2>Belum ada video</h2>
            <p>Video akan muncul setelah admin menambahkannya.</p>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        CC SESIL · Video Commerce Demo
      </footer>
    </main>
  );
}
