"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

type Client = {
  id: string;
  name: string;
  domain: string;
  package: string;
};

type Report = {
  id: string;
  clientId: string;
  date: string;
  category: string;
  activity: string;
  status: "Selesai" | "Proses" | "Kendala";
  notes: string;
};

const KEY = "stunedcorp_maintenance_v1";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function MaintenancePage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"daily" | "monthly" | "clients">("daily");
  const [date, setDate] = useState("");
  const [month, setMonth] = useState("");
  const [clientId, setClientId] = useState("");
  const [activity, setActivity] = useState("");
  const [category, setCategory] = useState("Pemeriksaan");
  const [status, setStatus] = useState<Report["status"]>("Selesai");
  const [notes, setNotes] = useState("");
  const [clientName, setClientName] = useState("");
  const [domain, setDomain] = useState("");
  const [pkg, setPkg] = useState("Standard");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const currentDate = today();
    setDate(currentDate);
    setMonth(currentDate.slice(0, 7));
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setClients(data.clients || []);
        setReports(data.reports || []);
      }
    } catch {
      console.error("Maintenance data could not be loaded");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(KEY, JSON.stringify({ clients, reports }));
    }
  }, [clients, reports, ready]);

  const selectedDateReports = useMemo(
    () => reports.filter(r => r.date === date),
    [reports, date]
  );

  const monthlyReports = useMemo(
    () => reports.filter(r => r.date.startsWith(month)),
    [reports, month]
  );

  const completed = monthlyReports.filter(r => r.status === "Selesai").length;
  const issues = monthlyReports.filter(r => r.status === "Kendala").length;
  const inProgress = monthlyReports.filter(r => r.status === "Proses").length;

  const clientNameOf = (id: string) =>
    clients.find(c => c.id === id)?.name || "Klien dihapus";

  function addReport(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId || !activity.trim()) return;

    setReports(old => [{
      id: crypto.randomUUID(),
      clientId,
      date,
      category,
      activity: activity.trim(),
      status,
      notes: notes.trim()
    }, ...old]);

    setActivity("");
    setNotes("");
  }

  function addClient(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim() || !domain.trim()) return;

    setClients(old => [...old, {
      id: crypto.randomUUID(),
      name: clientName.trim(),
      domain: domain.trim(),
      package: pkg
    }]);

    setClientName("");
    setDomain("");
  }

  function removeReport(id: string) {
    if (confirm("Hapus laporan ini?")) {
      setReports(old => old.filter(r => r.id !== id));
    }
  }

  function exportCSV() {
    const rows = [
      ["Tanggal", "Klien", "Kategori", "Aktivitas", "Status", "Catatan"],
      ...monthlyReports.map(r => [
        r.date, clientNameOf(r.clientId), r.category,
        r.activity, r.status, r.notes
      ])
    ];

    const csv = rows.map(row =>
      row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")
    ).join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stunedcorp-maintenance-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const visibleClients = clients.filter(c =>
    `${c.name} ${c.domain}`.toLowerCase().includes(search.toLowerCase())
  );

  if (!ready) return <main className={styles.page}>Loading maintenance...</main>;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <a href="/" className={styles.brand}>{"</>"} STUNEDCORP</a>
        <span className={styles.tag}>OPERATIONS CENTER</span>
      </header>

      <section className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>CLIENT SERVICE MANAGEMENT</span>
          <h1>Maintenance<br /><span>Reports.</span></h1>
          <p>Monitor, document, and manage every website maintenance activity.</p>
        </div>
        <div className={styles.heroIcon}>⌘</div>
      </section>

      <nav className={styles.tabs}>
        <button className={tab === "daily" ? styles.active : ""} onClick={() => setTab("daily")}>Daily Report</button>
        <button className={tab === "monthly" ? styles.active : ""} onClick={() => setTab("monthly")}>Monthly Report</button>
        <button className={tab === "clients" ? styles.active : ""} onClick={() => setTab("clients")}>Client List</button>
      </nav>

      {tab === "daily" && (
        <>
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <div><span className={styles.eyebrow}>DAILY ACTIVITY</span><h2>Daily Report</h2></div>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>

            <form onSubmit={addReport} className={styles.form}>
              <label>Client
                <select value={clientId} onChange={e => setClientId(e.target.value)} required>
                  <option value="">Pilih klien</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.domain}</option>)}
                </select>
              </label>
              <label>Category
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  {["Pemeriksaan", "Uptime Monitoring", "Error Checking", "Security Check", "Backup", "Update", "Performance", "Content Update", "Bug Fix", "Technical Support", "Lainnya"].map(x => <option key={x}>{x}</option>)}
                </select>
              </label>
              <label className={styles.full}>Activity
                <input value={activity} onChange={e => setActivity(e.target.value)} placeholder="Contoh: Memeriksa halaman utama dan navigasi" required />
              </label>
              <label>Status
                <select value={status} onChange={e => setStatus(e.target.value as Report["status"])}>
                  <option>Selesai</option><option>Proses</option><option>Kendala</option>
                </select>
              </label>
              <label>Notes
                <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Catatan tambahan (opsional)" />
              </label>
              <button className={styles.primary} type="submit">+ Simpan Aktivitas</button>
            </form>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHead}><h2>Activity History</h2><span>{selectedDateReports.length} aktivitas</span></div>
            {selectedDateReports.length === 0 ? <div className={styles.empty}>Belum ada aktivitas pada tanggal ini.</div> :
              selectedDateReports.map(r => (
                <article className={styles.report} key={r.id}>
                  <div className={styles.reportTop}>
                    <strong>{r.activity}</strong>
                    <span className={`${styles.status} ${r.status === "Selesai" ? styles.done : r.status === "Kendala" ? styles.issue : styles.progress}`}>{r.status}</span>
                  </div>
                  <p>{clientNameOf(r.clientId)} · {r.category}</p>
                  {r.notes && <small>{r.notes}</small>}
                  <button className={styles.delete} onClick={() => removeReport(r.id)}>Hapus</button>
                </article>
              ))
            }
          </section>
        </>
      )}

      {tab === "monthly" && (
        <>
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <div><span className={styles.eyebrow}>MONTHLY OVERVIEW</span><h2>Monthly Report</h2></div>
              <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
            </div>
            <div className={styles.stats}>
              <div><span>Total Aktivitas</span><strong>{monthlyReports.length}</strong></div>
              <div><span>Selesai</span><strong className={styles.green}>{completed}</strong></div>
              <div><span>Dalam Proses</span><strong>{inProgress}</strong></div>
              <div><span>Kendala</span><strong className={styles.red}>{issues}</strong></div>
            </div>
            <button className={styles.primary} onClick={exportCSV}>↓ Export Laporan CSV</button>
          </section>
          <section className={styles.panel}>
            <h2>Monthly Activity Log</h2>
            {monthlyReports.length === 0 ? <div className={styles.empty}>Belum ada laporan untuk bulan ini.</div> :
              monthlyReports.map(r => (
                <article className={styles.report} key={r.id}>
                  <div className={styles.reportTop}><strong>{r.activity}</strong><span className={styles.date}>{r.date}</span></div>
                  <p>{clientNameOf(r.clientId)} · {r.category}</p>
                  <span className={`${styles.status} ${r.status === "Selesai" ? styles.done : r.status === "Kendala" ? styles.issue : styles.progress}`}>{r.status}</span>
                </article>
              ))
            }
          </section>
          <section className={styles.panel}>
            <h2>Client Maintenance Summary</h2>
            {clients.map(c => {
              const count = monthlyReports.filter(r => r.clientId === c.id).length;
              return <div className={styles.summary} key={c.id}><span>{c.name}<small>{c.domain}</small></span><strong>{count} aktivitas</strong></div>;
            })}
            {clients.length === 0 && <div className={styles.empty}>Belum ada klien terdaftar.</div>}
          </section>
        </>
      )}

      {tab === "clients" && (
        <>
          <section className={styles.panel}>
            <span className={styles.eyebrow}>CUSTOMER DATABASE</span>
            <h2>Register New Client</h2>
            <form onSubmit={addClient} className={styles.form}>
              <label>Client Name<input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Nama bisnis / klien" required /></label>
              <label>Website Domain<input value={domain} onChange={e => setDomain(e.target.value)} placeholder="contoh.com" required /></label>
              <label>Maintenance Package
                <select value={pkg} onChange={e => setPkg(e.target.value)}>
                  <option>Basic - Rp50.000</option><option>Standard - Rp100.000</option><option>Premium - Rp150.000</option>
                </select>
              </label>
              <button className={styles.primary} type="submit">+ Register Client</button>
            </form>
          </section>
          <section className={styles.panel}>
            <div className={styles.panelHead}><h2>Registered Clients</h2><strong>{clients.length} klien</strong></div>
            <input className={styles.search} value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama atau domain..." />
            {visibleClients.map(c => (
              <article className={styles.report} key={c.id}>
                <strong>{c.name}</strong><p>{c.domain}</p><span className={styles.status}>{c.package}</span>
              </article>
            ))}
            {visibleClients.length === 0 && <div className={styles.empty}>Belum ada klien yang cocok.</div>}
          </section>
        </>
      )}

      <footer className={styles.footer}>
        STUNEDCORP · INTERNAL MAINTENANCE MANAGEMENT
        <a href="/">← Kembali ke beranda</a>
      </footer>
    </main>
  );
}
