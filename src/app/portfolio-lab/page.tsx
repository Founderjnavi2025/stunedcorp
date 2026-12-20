"use client";

import { useState } from "react";
import styles from "../products/page.module.css";

type Project = {
  slug: string;
  name: string;
  category: string;
  status: "Live" | "Demo" | "Concept";
  description: string;
  features: string[];
  audience: string;
  accent: string;
  href?: string;
};

const projects: Project[] = [
  {
    slug: "cii-cindy",
    name: "Cii Cindy",
    category: "E-Commerce",
    status: "Demo",
    description:
      "Platform video commerce untuk katalog fashion, pencarian kode produk, keranjang, dan simulasi checkout.",
    features: [
      "Katalog video Facebook",
      "Kode produk",
      "Daftar produk",
      "Keranjang belanja",
      "Simulasi checkout",
      "Panel pengelolaan video",
    ],
    audience: "Bisnis fashion, grosir, dan penjual melalui video.",
    accent: "pink",
    href: "/portfolio-lab/cii-cindy",
  },
  {
    slug: "stunedcorp",
    name: "StunedCorp Official",
    category: "Business Website",
    status: "Live",
    description:
      "Website resmi StunedCorp untuk memperkenalkan layanan, solusi digital, dan identitas bisnis.",
    features: [
      "Company profile",
      "Daftar layanan",
      "Informasi bisnis",
      "Kontak calon klien",
      "Website responsif",
    ],
    audience: "Perusahaan, UMKM, dan profesional.",
    accent: "blue",
    href: "/",
  },
  {
    slug: "yoko-online",
    name: "Yoko Online",
    category: "E-Commerce",
    status: "Concept",
    description:
      "Konsep toko online untuk bisnis produk fisik dengan katalog, keranjang, checkout, dan pengelolaan pesanan.",
    features: [
      "Etalase produk",
      "Detail produk",
      "Keranjang belanja",
      "Checkout",
      "Pembayaran QRIS dan bank",
      "Manajemen pesanan",
    ],
    audience: "UMKM, toko retail, dan pemilik usaha produk fisik.",
    accent: "purple",
  },
    {
    slug: "arunika-hotel",
    name: "Arunika Hotel",
    category: "Hospitality",
    status: "Demo",
    description:
      "Modern hotel website with room showcases, reservation system, guest services, and hotel management dashboard.",
    features: [
      "Hotel landing page",
      "Rooms and suites catalog",
      "Room availability checker",
      "Reservation system",
      "Booking confirmation",
      "Facilities and dining",
      "Offers and packages",
      "Admin dashboard",
      "Local JSON data management",
    ],
    audience:
      "Boutique hotels, resorts, accommodation businesses, and hospitality operators.",
    accent: "blue",
    href: "/portfolio-lab/arunika-hotel",
  },
];

const categories = [
  "All Projects",
  "E-Commerce",
  "Business Website",
  "Hospitality",
];

export default function PortfolioLabPage() {
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects =
    activeCategory === "All Projects"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  const statusClass = (status: Project["status"]) =>
    status === "Concept" ? styles.concept : styles.development;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/" className={styles.brand}>
          STUNED<span>CORP.</span>
        </a>
        <nav>
          <a href="/">Home</a>
          <a href="/products">My Products</a>
          <a href="/portfolio-lab" className={styles.activeLink}>
            My Etalase
          </a>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.eyebrow}>
          <span /> DIGITAL PROJECT SHOWCASE
        </div>

        <h1>
          Ideas into<br />
          <span>digital solutions.</span>
        </h1>

        <p>
          Explore digital projects, business systems, and application
          demonstrations developed by StunedCorp.
        </p>

        <div className={styles.heroMeta}>
          <div>
            <strong>03</strong>
            <span>Featured projects</span>
          </div>
          <div>
            <strong>02</strong>
            <span>Project categories</span>
          </div>
          <div>
            <strong>∞</strong>
            <span>Ideas to explore</span>
          </div>
        </div>
      </section>

      <section className={styles.catalog}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>EXPLORE OUR WORK</span>
            <h2>My Etalase</h2>
            <p>Digital projects and systems from StunedCorp.</p>
          </div>
          <span className={styles.count}>
            {filteredProjects.length} PROJECTS
          </span>
        </div>

        <div className={styles.filters}>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={
                activeCategory === category ? styles.filterActive : ""
              }
            >
              {category}
            </button>
          ))}
        </div>

        <div className={styles.grid}>
          {filteredProjects.map((project, index) => (
            <button
              type="button"
              key={project.slug}
              className={styles.card}
              onClick={() => setSelectedProject(project)}
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <div className={`${styles.visual} ${styles[project.accent]}`}>
                <div className={styles.visualTop}>
                  <span>{project.category.toUpperCase()}</span>
                  <span className={styles.arrow}>↗</span>
                </div>

                <div className={styles.visualIcon}>
                  {project.slug === "cii-cindy"
                    ? "✿"
                    : project.slug === "stunedcorp"
                      ? "⌘"
                      : project.slug === "arunika-hotel"
                      ? "⌂"
                      : "◈"}
                </div>

                <div className={styles.visualBottom}>
                  <span>STUNEDCORP / {String(index + 1).padStart(2, "0")}</span>
                  <span>PROJECT SHOWCASE</span>
                </div>
              </div>

              <div className={styles.cardContent}>
                <div className={styles.cardTitle}>
                  <h3>{project.name}</h3>
                  <span className={statusClass(project.status)}>
                    {project.status}
                  </span>
                </div>

                <p>{project.description}</p>

                <div className={styles.cardFooter}>
                  <span>Explore project</span>
                  <span>↗</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.contact}>
        <span className={styles.kicker}>HAVE A PROJECT IDEA?</span>
        <h2>
          Let's build something<br />
          <span>meaningful.</span>
        </h2>
        <p>
          Have a business idea or need a digital system?
          Let's discuss how we can build a solution for your needs.
        </p>
        <a href="mailto:hello@stunedcorp.com">
          Discuss a project <span>↗</span>
        </a>
      </section>

      <footer className={styles.footer}>
        <a href="/" className={styles.brand}>
          STUNED<span>CORP.</span>
        </a>
        <span>Digital solutions for real business needs.</span>
        <span>© 2026 StunedCorp</span>
      </footer>

      {selectedProject && (
        <div
          className={styles.overlay}
          onClick={() => setSelectedProject(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-title"
          >
            <button
              type="button"
              className={styles.close}
              onClick={() => setSelectedProject(null)}
              aria-label="Close"
            >
              ×
            </button>

            <span className={styles.kicker}>
              {selectedProject.category.toUpperCase()}
            </span>

            <h2 id="project-title">{selectedProject.name}</h2>

            <span className={statusClass(selectedProject.status)}>
              {selectedProject.status}
            </span>

            <p className={styles.modalDescription}>
              {selectedProject.description}
            </p>

            <h3>Key capabilities</h3>
            <ul>
              {selectedProject.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            <h3>Designed for</h3>
            <p>{selectedProject.audience}</p>

            {selectedProject.href ? (
              <a
                href={selectedProject.href}
                className={styles.modalCta}
              >
                Open project <span>↗</span>
              </a>
            ) : (
              <a
                href="mailto:hello@stunedcorp.com?subject=Yoko%20Online"
                className={styles.modalCta}
              >
                Discuss this project <span>↗</span>
              </a>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
