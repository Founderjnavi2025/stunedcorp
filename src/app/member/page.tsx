"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

const REPORT_KEY = "stunedcorp_maintenance_v1";
const COMMAND_KEY = "stunedcorp_member_commands";
const SESSION_KEY = "stunedcorp_member_session";

type Client = {
  id: number;
  name: string;
  domain: string;
  package: string;
};

type Report = {
  id: number;
  clientId: number;
  date: string;
  category: string;
  activity: string;
  status: string;
  notes?: string;
};

type Command = {
  id: number;
  member: string;
  message: string;
  date: string;
  status: string;
};

export default function MemberPage() {
  const [member, setMember] = useState("");
  const [password, setPassword] = useState("");
  const [logged, setLogged] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [commands, setCommands] = useState<Command[]>([]);
  const [message, setMessage] = useState("");
  const [month, setMonth] = useState("");
  const [today, setToday] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const now = new Date();
    setMonth(now.toISOString().slice(0, 7));
    setToday(now.toISOString().slice(0, 10));
  }, []);

useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) setLogged(session);

    const load = () => {
      try {
        const data = JSON.parse(localStorage.getItem(REPORT_KEY) || "{}");
        setClients(Array.isArray(data.clients) ? data.clients : []);
        setReports(Array.isArray(data.reports) ? data.reports : []);
      } catch {
        setClients([]);
        setReports([]);
      }

      try {
        setCommands(JSON.parse(localStorage.getItem(COMMAND_KEY) || "[]"));
      } catch {
        setCommands([]);
      }
    };

    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  function login(e: React.FormEvent) {
    e.preventDefault();
    const valid = /^member(0[1-9]|10)$/.test(member) && password === "stuned123";

    if (!valid) {
      setError("Username atau password salah.");
      return;
    }

    localStorage.setItem(SESSION_KEY, member);
    setLogged(member);
    setError("");
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    setLogged("");
    setPassword("");
  }

  function sendCommand(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    const next = [{
      id: Date.now(),
      member: logged,
      message: message.trim(),
      date: new Date().toISOString(),
      status: "Menunggu"
    }, ...commands];

    localStorage.setItem(COMMAND_KEY, JSON.stringify(next));
    setCommands(next);
    setMessage("");
  }

  
  const daily = reports.filter(r => r.date === today);
  const monthly = reports.filter(r => r.date?.startsWith(month));
  const done = monthly.filter(r => r.status === "Selesai").length;

  if (!logged) {
    return (
      <main className={styles.page}>
        <section className={styles.login}>
          <div className={styles.logo}>STUNEDCORP</div>
          <p>MEMBER ACCESS PORTAL</p>
          <h1>Login Anggota</h1>
          <form onSubmit={login}>
            <label>Username</label>
            <input value={member} onChange={e => setMember(e.target.value)} placeholder="member01" required />
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" required />
            {error && <div className={styles.error}>{error}</div>}
            <button type="submit">Masuk ke Dashboard</button>
          </form>
          <small>Portal internal StunedCorp</small>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <div className={styles.logo}>STUNEDCORP</div>
          <small>MEMBER PORTAL · {logged}</small>
        </div>
        <button className={styles.logout} onClick={logout}>Keluar</button>
      </header>

      <section className={styles.welcome}>
        <div>
          <small>MEMBER DASHBOARD</small>
          <h1>Selamat datang, {logged}</h1>
          <p>Pusat instruksi dan laporan operasional perusahaan.</p>
        </div>
      </section>

      <section className={styles.stats}>
        <article><small>Klien</small><strong>{clients.length}</strong></article>
        <article><small>Laporan hari ini</small><strong>{daily.length}</strong></article>
        <article><small>Laporan bulan ini</small><strong>{monthly.length}</strong></article>
        <article><small>Selesai bulan ini</small><strong>{done}</strong></article>
      </section>

      <section className={styles.panel}>
        <h2>Kirim Perintah</h2>
        <p className={styles.muted}>Sampaikan instruksi atau kebutuhan operasional.</p>
        <form onSubmit={sendCommand}>
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Tuliskan perintah atau instruksi..." required />
          <button type="submit">Kirim Perintah</button>
        </form>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelTitle}>
          <h2>Laporan Maintenance</h2>
          <span>Harian · {today}</span>
        </div>
        {daily.length === 0 ? <p className={styles.muted}>Belum ada laporan hari ini.</p> :
          daily.map(r => (
            <div className={styles.item} key={r.id}>
              <strong>{r.activity}</strong>
              <span>{clients.find(c => c.id === r.clientId)?.name || "Klien"} · {r.status}</span>
              {r.notes && <small>{r.notes}</small>}
            </div>
          ))
        }
      </section>

      <section className={styles.panel}>
        <div className={styles.panelTitle}>
          <h2>Rekap Bulanan</h2>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
        </div>
        <div className={styles.monthStats}>
          <strong>{monthly.length} <small>Total aktivitas</small></strong>
          <strong>{done} <small>Selesai</small></strong>
        </div>
        {monthly.map(r => (
          <div className={styles.item} key={r.id}>
            <strong>{r.activity}</strong>
            <span>{r.date} · {r.status}</span>
          </div>
        ))}
        {monthly.length === 0 && <p className={styles.muted}>Belum ada laporan pada bulan ini.</p>}
      </section>

      <section className={styles.panel}>
        <h2>Riwayat Perintah</h2>
        {commands.filter(c => c.member === logged).map(c => (
          <div className={styles.item} key={c.id}>
            <strong>{c.message}</strong>
            <span>{new Date(c.date).toLocaleString("id-ID")} · {c.status}</span>
          </div>
        ))}
        {!commands.some(c => c.member === logged) && <p className={styles.muted}>Belum ada perintah dikirim.</p>}
      </section>
    </main>
  );
}
