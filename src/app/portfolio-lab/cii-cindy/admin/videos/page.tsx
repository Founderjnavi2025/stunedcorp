
"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";
import dataset from "../../data/produkdatasetsementara.json";

type Video = {
  id: string;
  url: string;
  title: string;
  productCodes: string[];
  status: string;
};

const STORAGE_KEY = "cii-cindy-admin-videos";

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<Video[]>(dataset.videos);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [codes, setCodes] = useState("");
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");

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

  function saveVideo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const productCodes = codes
      .split(",")
      .map((code) => code.trim())
      .filter(Boolean);

    if (!url.includes("facebook.com")) {
      setMessage("Masukkan link video Facebook yang valid.");
      return;
    }

    if (productCodes.length === 0) {
      setMessage("Masukkan minimal satu kode produk.");
      return;
    }

    const unknownCodes = productCodes.filter(
      (code) => !dataset.products.some((product) => product.code === code)
    );

    if (unknownCodes.length > 0) {
      setMessage("Kode produk tidak ditemukan: " + unknownCodes.join(", "));
      return;
    }

    const newVideo: Video = {
      id: "video-" + Date.now(),
      url,
      title,
      productCodes,
      status: "published",
    };

    const currentSaved = localStorage.getItem(STORAGE_KEY);
    const savedVideos: Video[] = currentSaved
      ? JSON.parse(currentSaved)
      : [];

    const updatedSaved = [...savedVideos, newVideo];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSaved));
    setVideos([...dataset.videos, ...updatedSaved]);

    // Data harga dan nama hanya disimpan sebagai catatan demo.
    if (productName.trim() || price.trim()) {
      const productNotes = JSON.parse(
        localStorage.getItem("cii-cindy-product-notes") || "{}"
      );

      productCodes.forEach((code) => {
        productNotes[code] = {
          name: productName.trim(),
          price: Number(price) || 0,
        };
      });

      localStorage.setItem(
        "cii-cindy-product-notes",
        JSON.stringify(productNotes)
      );
    }

    setUrl("");
    setTitle("");
    setCodes("");
    setProductName("");
    setPrice("");
    setMessage("Video dan catatan harga berhasil disimpan!");
  }

  function deleteVideo(id: string) {
    if (dataset.videos.some((video) => video.id === id)) {
      setMessage("Video bawaan dataset tidak dapat dihapus dari demo ini.");
      return;
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    const current: Video[] = saved ? JSON.parse(saved) : [];
    const updated = current.filter((video) => video.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setVideos([...dataset.videos, ...updated]);
    setMessage("Video berhasil dihapus.");
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>CC SESIL · MANAGEMENT</span>
          <h1>Manajemen Video</h1>
          <p>Kelola video Facebook dan hubungkan dengan kode produk.</p>
        </div>
        <span className={styles.badge}>ADMIN DEMO</span>
      </header>

      <section className={styles.card}>
        <h2>Tambah video baru</h2>
        <p className={styles.description}>
          Masukkan video Facebook, kode produk, dan informasi harga.
        </p>

        <form onSubmit={saveVideo}>
          <label>Link video Facebook *</label>
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.facebook.com/reel/..."
          />

          <label>Judul / keterangan video *</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Koleksi Tanktop Knit"
          />

          <label>Kode produk *</label>
          <input
            required
            value={codes}
            onChange={(e) => setCodes(e.target.value)}
            placeholder="0057, 0058, 0059"
          />
          <small className={styles.hint}>
            Pisahkan beberapa kode produk dengan tanda koma.
          </small>

          <label>Nama produk (catatan demo)</label>
          <input
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="Contoh: Tanktop Knit Pink"
          />

          <label>Harga produk (Rp)</label>
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="39000"
          />

          <div className={styles.productReference}>
            <strong>Kode produk tersedia</strong>
            <div className={styles.codeList}>
              {dataset.products.map((product) => (
                <span key={product.code}>
                  {product.code} · {product.name} · Rp{" "}
                  {product.price.toLocaleString("id-ID")}
                </span>
              ))}
            </div>
          </div>

          {message && <p className={styles.message}>{message}</p>}

          <button type="submit" className={styles.primary}>
            + Simpan video
          </button>
        </form>
      </section>

      <section className={styles.card}>
        <div className={styles.listHeader}>
          <div>
            <h2>Daftar video</h2>
            <p className={styles.description}>
              {videos.length} video terdaftar
            </p>
          </div>
        </div>

        <div className={styles.videoList}>
          {videos.map((video) => (
            <article className={styles.videoItem} key={video.id}>
              <div className={styles.videoIcon}>▶</div>
              <div className={styles.videoInfo}>
                <strong>{video.title}</strong>
                <span>{video.url}</span>
                <div className={styles.codes}>
                  {video.productCodes.map((code) => (
                    <small key={code}>{code}</small>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className={styles.delete}
                onClick={() => deleteVideo(video.id)}
              >
                Hapus
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
