"use client";

import { useState } from "react";
import styles from "./page.module.css";

type Product = {
  slug: string;
  name: string;
  category: string;
  status: "Development" | "Concept";
  description: string;
  features: string[];
  audience: string;
  accent: string;
};

const products: Product[] = [
  {
    slug: "school-management",
    name: "School Management",
    category: "App School",
    status: "Concept",
    description: "Platform administrasi sekolah untuk membantu pengelolaan data akademik dan operasional dalam satu sistem.",
    features: ["Data siswa dan guru", "Manajemen kelas", "Absensi", "Administrasi pembayaran", "Laporan sekolah"],
    audience: "Sekolah, yayasan pendidikan, dan lembaga kursus.",
    accent: "blue",
  },
  {
    slug: "school-canteen",
    name: "School Canteen",
    category: "App School",
    status: "Development",
    description: "Sistem pengelolaan kantin sekolah mulai dari persiapan dagangan, pencatatan stok, hingga laporan penjualan.",
    features: ["Manajemen produk", "Persiapan stok harian", "Pencatatan penjualan", "Sisa dagangan", "Laporan omzet"],
    audience: "Pengelola kantin dan unit usaha sekolah.",
    accent: "orange",
  },
  {
    slug: "online-store",
    name: "Online Store",
    category: "App UMKM",
    status: "Development",
    description: "Sistem toko online untuk menjual produk fisik dengan katalog, transaksi, pembayaran, dan pengelolaan pesanan.",
    features: ["Etalase produk", "Keranjang dan checkout", "Pembayaran bank dan QRIS", "Manajemen pesanan", "Inventori", "Laporan penjualan"],
    audience: "UMKM, toko retail, dan pemilik usaha produk fisik.",
    accent: "purple",
  },
  {
    slug: "business-management",
    name: "Business Management",
    category: "App UMKM",
    status: "Concept",
    description: "Sistem operasional bisnis untuk mengelola produk, pelanggan, transaksi, dan keuangan usaha.",
    features: ["Data produk dan layanan", "Manajemen pelanggan", "Pemasukan dan pengeluaran", "Inventori", "Laporan usaha"],
    audience: "Usaha kecil, toko, dan bisnis berkembang.",
    accent: "green",
  },
  {
    slug: "pos-system",
    name: "Point of Sale",
    category: "App UMKM",
    status: "Concept",
    description: "Sistem kasir digital untuk mempercepat transaksi dan membantu pemilik usaha memantau penjualan.",
    features: ["Transaksi kasir", "Diskon dan promo", "Struk digital", "Manajemen stok", "Rekap penjualan"],
    audience: "Toko, kedai, kafe, dan bisnis retail.",
    accent: "cyan",
  },
  {
    slug: "ai-customer-service",
    name: "AI Customer Service",
    category: "App Lainnya",
    status: "Development",
    description: "Asisten layanan pelanggan yang memahami informasi bisnis dan membantu menjawab pertanyaan secara otomatis.",
    features: ["Basis pengetahuan bisnis", "Pemahaman pertanyaan", "Jawaban otomatis", "Riwayat percakapan", "Eskalasi ke operator"],
    audience: "Bisnis yang melayani pelanggan melalui website atau kanal digital.",
    accent: "pink",
  },
  {
    slug: "business-automation",
    name: "Business Automation",
    category: "App Lainnya",
    status: "Concept",
    description: "Solusi otomatisasi untuk mengurangi pekerjaan berulang dan merapikan alur operasional bisnis.",
    features: ["Formulir digital", "Pengolahan data", "Notifikasi otomatis", "Alur persetujuan", "Rekap laporan"],
    audience: "Tim operasional dan pemilik bisnis.",
    accent: "yellow",
  },
  {
    slug: "company-profile",
    name: "Company Profile",
    category: "App Lainnya",
    status: "Concept",
    description: "Website profesional untuk memperkenalkan bisnis, layanan, portofolio, dan membangun kepercayaan calon pelanggan.",
    features: ["Profil perusahaan", "Daftar layanan", "Portofolio", "Katalog produk", "Formulir prospek", "SEO dasar"],
    audience: "Perusahaan, UMKM, profesional, dan personal brand.",
    accent: "slate",
  },
];

const productImages: Record<string, string> = {
  "school-management": "school-management.jpg",
  "school-canteen": "school-canteen.jpg",
  "online-store": "online-store.jpg",
  "business-management": "business-management.jpg",
  "pos-system": "pos-system.jpg",
  "ai-customer-service": "ai-customer-service.jpg",
  "business-automation": "business-automation.jpg",
  "company-profile": "company-profile.jpg",
};

const categories = ["All Products", "App School", "App UMKM", "App Lainnya"];

export default function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts =
    activeCategory === "All Products"
      ? products
      : products.filter((product) => product.category === activeCategory);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/" className={styles.brand}>STUNED<span>CORP.</span></a>
        <nav>
          <a href="/">Home</a>
          <a href="/#services">Services</a>
          <a href="/products" className={styles.activeLink}>My Products</a>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.eyebrow}>
          <span /> DIGITAL SOLUTIONS CATALOG
        </div>
        <h1>Products built for<br /><span>real business needs.</span></h1>
        <p>
          Explore digital products and business systems designed to simplify
          operations, improve productivity, and support business growth.
        </p>
        <div className={styles.heroMeta}>
          <div><strong>08</strong><span>Product solutions</span></div>
          <div><strong>03</strong><span>Product categories</span></div>
          <div><strong>∞</strong><span>Possibilities</span></div>
        </div>
      </section>

      <section className={styles.catalog}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>EXPLORE OUR PRODUCTS</span>
            <h2>My Products</h2>
            <p>Solutions for different business and operational needs.</p>
          </div>
          <span className={styles.count}>{filteredProducts.length} PRODUCTS</span>
        </div>

        <div className={styles.filters}>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={activeCategory === category ? styles.filterActive : ""}
            >
              {category}
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {filteredProducts.map((product, index) => (
            <button
              key={product.slug}
              className={styles.card}
              onClick={() => setSelectedProduct(product)}
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <div className={`${styles.visual} ${styles[product.accent]}`}>
                <img
                  className={styles.productImage}
                  src={`/assets/${productImages[product.slug]}`}
                  alt={product.name}
                />
                <div className={styles.visualTop}>
                  <span>{product.category.toUpperCase()}</span>
                  <span className={styles.arrow}>↗</span>
                </div>
                <div className={styles.visualBottom}>
                  <span>STUNEDCORP / {String(index + 1).padStart(2, "0")}</span>
                  <span>PRODUCT SYSTEM</span>
                </div>
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>
                  <h3>{product.name}</h3>
                  <span className={product.status === "Development" ? styles.development : styles.concept}>
                    {product.status}
                  </span>
                </div>
                <p>{product.description}</p>
                <div className={styles.cardFooter}>
                  <span>Explore product</span><span>↗</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.contact}>
        <span className={styles.kicker}>HAVE A BUSINESS CHALLENGE?</span>
        <h2>Let's build something<br /><span>that works.</span></h2>
        <p>Tell us what your business needs. We can discuss an existing solution or develop a system around your workflow.</p>
        <a href="/#contact">Discuss a project <span>↗</span></a>
      </section>

      <footer className={styles.footer}>
        <a href="/" className={styles.brand}>STUNED<span>CORP.</span></a>
        <span>Digital solutions for real business needs.</span>
        <span>© 2026 StunedCorp</span>
      </footer>

      {selectedProduct && (
        <div className={styles.overlay} onClick={() => setSelectedProduct(null)}>
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-title"
          >
            <button className={styles.close} onClick={() => setSelectedProduct(null)}>×</button>
            <span className={styles.kicker}>{selectedProduct.category.toUpperCase()}</span>
            <h2 id="product-title">{selectedProduct.name}</h2>
            <span className={selectedProduct.status === "Development" ? styles.development : styles.concept}>
              {selectedProduct.status}
            </span>
            <p className={styles.modalDescription}>{selectedProduct.description}</p>
            <h3>Key capabilities</h3>
            <ul>
              {selectedProduct.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
            <h3>Designed for</h3>
            <p>{selectedProduct.audience}</p>
            <a href="/#contact" className={styles.modalCta}>Discuss this solution ↗</a>
          </section>
        </div>
      )}
    </main>
  );
}
