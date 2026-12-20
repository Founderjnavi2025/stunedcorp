
"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";
import dataset from "../data/produkdatasetsementara.json";

type CartItem = {
  code: string;
  quantity: number;
};

const BANK_NUMBER = "5370281639";
const BANK_OWNER = "SESILIA TRIHARTATI";

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([
    { code: "0057", quantity: 1 },
    { code: "0059", quantity: 1 },
    { code: "0060", quantity: 1 },
  ]);

  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    address: "",
    payment: "BCA",
  });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codes = (params.get("codes") || "")
      .split(",")
      .map((code) => code.trim())
      .filter(
        (code, index, array) =>
          code &&
          array.indexOf(code) === index &&
          dataset.products.some((product) => product.code === code)
      );

    if (codes.length > 0) {
      setCart(codes.map((code) => ({ code, quantity: 1 })));
    }
  }, []);

  const products = useMemo(
    () =>
      cart
        .map((item) => {
          const product = dataset.products.find(
            (p) => p.code === item.code
          );
          return { ...item, product };
        })
        .filter((item) => item.product),
    [cart]
  );

  const subtotal = products.reduce(
    (total, item) => total + item.product!.price * item.quantity,
    0
  );

  function updateField(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateQuantity(code: string, quantity: number) {
    if (quantity < 1) return;

    setCart((prev) =>
      prev.map((item) =>
        item.code === code ? { ...item, quantity } : item
      )
    );
  }

  function removeItem(code: string) {
    setCart((prev) => prev.filter((item) => item.code !== code));
  }

  async function copyBankNumber() {
    try {
      await navigator.clipboard.writeText(BANK_NUMBER);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Nomor rekening: " + BANK_NUMBER);
    }
  }

  function submitOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (products.length === 0) {
      alert("Keranjang masih kosong.");
      return;
    }

    const itemText = products
      .map(
        ({ code, quantity, product }) =>
          `${code} - ${product!.name} x${quantity} = ${rupiah(
            product!.price * quantity
          )}`
      )
      .join("\n");

    const message = [
      "Halo Admin CC SESIL, saya ingin konfirmasi pesanan.",
      "",
      `Nama: ${form.name}`,
      `WhatsApp: ${form.whatsapp}`,
      `Alamat: ${form.address}`,
      "",
      "Rincian pesanan:",
      itemText,
      "",
      `Subtotal: ${rupiah(subtotal)}`,
      "Ongkos kirim: Mohon informasikan melalui WhatsApp.",
      `Metode pembayaran: ${
        form.payment === "BCA"
          ? "Transfer BCA"
          : "Konfirmasi dengan Admin"
      }`,
      "",
      "Mohon konfirmasi total pembayaran dan ongkir. Terima kasih.",
    ].join("\n");

    window.location.href =
      "https://wa.me/?text=" + encodeURIComponent(message);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/portfolio-lab/cii-cindy" className={styles.brand}>
          CC <span>SESIL</span>
        </a>
        <div>
          <strong>Grosir Baju Cewek</strong>
          <small>Checkout pesanan</small>
        </div>
        <a
          href="/portfolio-lab/cii-cindy"
          className={styles.back}
        >
          ← Belanja
        </a>
      </header>

      <form onSubmit={submitOrder} className={styles.layout}>
        <section className={styles.card}>
          <div className={styles.sectionTitle}>
            <span>01</span>
            <div>
              <h2>Pesanan Kamu</h2>
              <p>{products.length} jenis produk dipilih</p>
            </div>
          </div>

          {products.map(({ code, quantity, product }) => (
            <div className={styles.product} key={code}>
              <div className={styles.productInfo}>
                <strong>{product!.name}</strong>
                <small>Kode produk: {code}</small>
                <b>{rupiah(product!.price * quantity)}</b>
                <div className={styles.quantity}>
                  <button
                    type="button"
                    onClick={() => updateQuantity(code, quantity - 1)}
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(code, quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => removeItem(code)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}

          {products.length === 0 && (
            <p className={styles.empty}>Keranjang masih kosong.</p>
          )}

          <div className={styles.total}>
            <div>
              <span>Subtotal produk</span>
              <strong>{rupiah(subtotal)}</strong>
            </div>
            <div>
              <span>Ongkos kirim</span>
              <strong className={styles.shipping}>
                Ditentukan Admin via WA
              </strong>
            </div>
            <div className={styles.grandTotal}>
              <span>Total sementara</span>
              <strong>{rupiah(subtotal)}</strong>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <div className={styles.sectionTitle}>
            <span>02</span>
            <div>
              <h2>Data Pembeli</h2>
              <p>Isi informasi penerima pesanan.</p>
            </div>
          </div>

          <label htmlFor="name">Nama Lengkap *</label>
          <input
            id="name"
            required
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            placeholder="Nama penerima"
          />

          <label htmlFor="whatsapp">Nomor WhatsApp *</label>
          <input
            id="whatsapp"
            required
            type="tel"
            value={form.whatsapp}
            onChange={(e) => updateField("whatsapp", e.target.value)}
            placeholder="08xxxxxxxxxx"
          />

          <label htmlFor="address">Alamat Lengkap *</label>
          <textarea
            id="address"
            required
            rows={4}
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, provinsi, dan kode pos"
          />

          <div className={styles.paymentHeading}>
            <h3>Pembayaran</h3>
            <p>Pilih cara konfirmasi pembayaran.</p>
          </div>

          <label className={styles.paymentOption}>
            <input
              type="radio"
              name="payment"
              checked={form.payment === "BCA"}
              onChange={() => updateField("payment", "BCA")}
            />
            <span className={styles.paymentIcon}>▤</span>
            <span>
              <strong>Transfer BCA</strong>
              <small>{BANK_NUMBER} · a.n. {BANK_OWNER}</small>
            </span>
          </label>

          {form.payment === "BCA" && (
            <button
              type="button"
              className={styles.copyButton}
              onClick={copyBankNumber}
            >
              {copied ? "✓ Nomor rekening tersalin" : "Salin nomor rekening"}
            </button>
          )}

          <label className={styles.paymentOption}>
            <input
              type="radio"
              name="payment"
              checked={form.payment === "WA"}
              onChange={() => updateField("payment", "WA")}
            />
            <span className={styles.paymentIcon}>✆</span>
            <span>
              <strong>Konfirmasi via WA Admin</strong>
              <small>Hubungi admin untuk instruksi pembayaran.</small>
            </span>
          </label>
        </section>

        <div className={styles.stickyBar}>
          <div>
            <small>Total sementara</small>
            <strong>{rupiah(subtotal)}</strong>
          </div>
          <button type="submit" disabled={products.length === 0}>
            Buat Pesanan <span>· {rupiah(subtotal)}</span>
          </button>
          <p>Rincian pesanan akan dibuka melalui WhatsApp.</p>
        </div>
      </form>

      <footer className={styles.footer}>
        CC SESIL · Grosir Baju Cewek
      </footer>
    </main>
  );
}

function rupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
