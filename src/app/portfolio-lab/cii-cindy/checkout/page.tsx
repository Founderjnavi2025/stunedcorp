"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";
import dataset from "../data/produkdatasetsementara.json";

type CartItem = {
  code: string;
  quantity: number;
};

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([
    { code: "0057", quantity: 1 },
    { code: "0059", quantity: 1 },
    { code: "0060", quantity: 1 },
  ]);

  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    province: "",
    city: "",
    district: "",
    postalCode: "",
    address: "",
    note: "",
    payment: "QRIS",
  });

  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const codes = (params.get("codes") || "")
      .split(",")
      .map((code) => code.trim())
      .filter((code, index, array) =>
        code && array.indexOf(code) === index &&
        dataset.products.some((product) => product.code === code)
      );

    if (codes.length > 0) {
      setCart(codes.map((code) => ({ code, quantity: 1 })));
    }
  }, []);


  const products = useMemo(
    () =>
      cart.map((item) => {
        const product = dataset.products.find(
          (p) => p.code === item.code
        );
        return { ...item, product };
      }).filter((item) => item.product),
    [cart]
  );

  const subtotal = products.reduce(
    (total, item) => total + item.product!.price * item.quantity,
    0
  );

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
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

  function submitOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (products.length === 0) {
      alert("Keranjang masih kosong.");
      return;
    }

    const id = `CC-${Date.now().toString().slice(-8)}`;
    setOrderId(id);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className={styles.page}>
        <section className={styles.success}>
          <div className={styles.successIcon}>✓</div>
          <p className={styles.eyebrow}>DEMO CHECKOUT</p>
          <h1>Pesanan berhasil dibuat!</h1>
          <p>Terima kasih, {form.name}. Pesananmu sudah tercatat dalam simulasi.</p>
          <div className={styles.orderNumber}>
            <span>Nomor pesanan</span>
            <strong>{orderId}</strong>
          </div>
          <div className={styles.summary}>
            <div><span>Metode pembayaran</span><strong>{form.payment}</strong></div>
            <div><span>Total produk</span><strong>{rupiah(subtotal)}</strong></div>
            <div><span>Ongkir</span><strong>Dikonfirmasi admin</strong></div>
          </div>
          <p className={styles.notice}>
            Ini hanya simulasi. Belum ada pembayaran atau pesanan sungguhan.
          </p>
          <button className={styles.primary} onClick={() => window.location.reload()}>
            Kembali ke checkout
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>VIDEO COMMERCE</p>
          <h1>{dataset.store.name}</h1>
          <p>{dataset.store.description}</p>
        </div>
        <span className={styles.demoBadge}>DEMO</span>
      </header>

      <form onSubmit={submitOrder} className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.card}>
            <div className={styles.sectionTitle}>
              <span>01</span>
              <div><h2>Informasi pembeli</h2><p>Siapa yang menerima pesanan?</p></div>
            </div>

            <label>Nama lengkap *</label>
            <input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Nama penerima" />

            <label>Nomor WhatsApp *</label>
            <input required type="tel" value={form.whatsapp} onChange={(e) => updateField("whatsapp", e.target.value)} placeholder="08xxxxxxxxxx" />

          </section>

          <section className={styles.card}>
            <div className={styles.sectionTitle}>
              <span>02</span>
              <div><h2>Alamat pengiriman</h2><p>Pastikan alamat lengkap dan benar.</p></div>
            </div>

            <label>Provinsi *</label>
            <input required value={form.province} onChange={(e) => updateField("province", e.target.value)} placeholder="Provinsi" />

            <div className={styles.twoColumns}>
              <div>
                <label>Kota / Kabupaten *</label>
                <input required value={form.city} onChange={(e) => updateField("city", e.target.value)} placeholder="Kota tujuan" />
              </div>
              <div>
                <label>Kecamatan *</label>
                <input required value={form.district} onChange={(e) => updateField("district", e.target.value)} placeholder="Kecamatan" />
              </div>
            </div>

            <label>Kode pos *</label>
            <input required value={form.postalCode} onChange={(e) => updateField("postalCode", e.target.value)} placeholder="Kode pos" />

            <label>Alamat lengkap *</label>
            <textarea required rows={4} value={form.address} onChange={(e) => updateField("address", e.target.value)} placeholder="Nama jalan, nomor rumah, RT/RW, patokan..." />
          </section>

          <section className={styles.card}>
            <div className={styles.sectionTitle}>
              <span>03</span>
              <div><h2>Catatan pesanan</h2><p>Informasi tambahan jika diperlukan.</p></div>
            </div>
            <textarea rows={3} value={form.note} onChange={(e) => updateField("note", e.target.value)} placeholder="Catatan untuk penjual (opsional)" />
          </section>

          <section className={styles.card}>
            <div className={styles.sectionTitle}>
              <span>04</span>
              <div><h2>Metode pembayaran</h2><p>Pilih metode pembayaran.</p></div>
            </div>
            <label className={styles.paymentOption}>
              <input type="radio" name="payment" checked={form.payment === "QRIS"} onChange={() => updateField("payment", "QRIS")} />
              <span className={styles.paymentIcon}>▦</span>
              <span><strong>QRIS</strong><small>Pembayaran kode QR (simulasi)</small></span>
            </label>
            <label className={styles.paymentOption}>
              <input type="radio" name="payment" checked={form.payment === "BANK_TRANSFER"} onChange={() => updateField("payment", "BANK_TRANSFER")} />
              <span className={styles.paymentIcon}>▤</span>
              <span><strong>Transfer bank</strong><small>Instruksi transfer (simulasi)</small></span>
            </label>
          </section>
        </div>

        <aside className={styles.card + " " + styles.orderCard}>
          <div className={styles.sectionTitle}>
            <span>05</span>
            <div><h2>Pesanan kamu</h2><p>{products.length} jenis produk</p></div>
          </div>

          {products.map(({ code, quantity, product }) => (
            <div className={styles.product} key={code}>
              <div className={styles.productInfo}>
                <strong>{product!.name}</strong>
                <small>Kode: {code}</small>
                <strong>{rupiah(product!.price * quantity)}</strong>
                <div className={styles.quantity}>
                  <button type="button" onClick={() => updateQuantity(code, quantity - 1)}>−</button>
                  <span>{quantity}</span>
                  <button type="button" onClick={() => updateQuantity(code, quantity + 1)}>+</button>
                  <button type="button" className={styles.remove} onClick={() => removeItem(code)}>Hapus</button>
                </div>
              </div>
            </div>
          ))}

          {products.length === 0 && <p>Keranjang kosong.</p>}

          <div className={styles.total}>
            <div><span>Subtotal produk</span><strong>{rupiah(subtotal)}</strong></div>
            <div><span>Ongkos kirim</span><strong>Konfirmasi admin</strong></div>
            <div className={styles.grandTotal}><span>Total sementara</span><strong>{rupiah(subtotal)}</strong></div>
          </div>

          <button className={styles.primary} type="submit">
            Buat pesanan
          </button>
          <p className={styles.disclaimer}>Dengan melanjutkan, kamu menyetujui pemrosesan data untuk pesanan demo ini.</p>
        </aside>
      </form>

      <footer className={styles.footer}>
        {dataset.store.name} · {dataset.store.description}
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
