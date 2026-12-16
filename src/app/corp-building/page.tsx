"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

type Task = {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
  completedAt?: string;
};

type Message = {
  id: number;
  role: "bot" | "user";
  text: string;
};

const initialMessages: Message[] = [
  {
    id: 1,
    role: "bot",
    text: "Selamat datang di Corp Building. Gue asisten perusahaan lu. Ceritakan rencana, pekerjaan, atau perkembangan perusahaan. Gue bantu catat dan kelola checklist-nya.",
  },
];

export default function CorpBuildingPage() {
  const [tab, setTab] = useState("notes");
  const [notes, setNotes] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [chat, setChat] = useState("");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const data = localStorage.getItem("corp_building_v1");
      if (data) {
        const parsed = JSON.parse(data);
        setNotes(parsed.notes || "");
        setTasks(parsed.tasks || []);
        setMessages(parsed.messages?.length ? parsed.messages : initialMessages);
      }
    } catch {
      console.warn("Data Corp Building tidak dapat dibaca.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(
      "corp_building_v1",
      JSON.stringify({ notes, tasks, messages })
    );
    setSaved(true);
    const timeout = window.setTimeout(() => setSaved(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [notes, tasks, messages, ready]);

  const completed = tasks.filter((task) => task.done).length;

  const achievements = [
    {
      title: "First Note",
      description: "Menulis catatan perusahaan pertama.",
      unlocked: notes.trim().length > 0,
    },
    {
      title: "First Mission",
      description: "Membuat checklist pertama.",
      unlocked: tasks.length > 0,
    },
    {
      title: "First Completion",
      description: "Menyelesaikan pekerjaan pertama.",
      unlocked: completed >= 1,
    },
    {
      title: "Consistent Builder",
      description: "Menyelesaikan lima pekerjaan.",
      unlocked: completed >= 5,
    },
    {
      title: "Company Foundation",
      description: "Menyelesaikan sepuluh pekerjaan.",
      unlocked: completed >= 10,
    },
  ];

  function reply(text: string) {
    setMessages((old) => [
      ...old,
      { id: Date.now() + 1, role: "bot", text },
    ]);
  }

  function sendMessage() {
    const text = chat.trim();
    if (!text) return;

    setMessages((old) => [
      ...old,
      { id: Date.now(), role: "user", text },
    ]);
    setChat("");

    const lower = text.toLowerCase();

    if (
      lower.includes("selesai") ||
      lower.includes("sudah") ||
      lower.includes("udah")
    ) {
      const pending = tasks.filter((task) => !task.done);

      if (!pending.length) {
        reply("Belum ada pekerjaan tertunda. Ceritakan pekerjaan baru yang ingin dicatat.");
        return;
      }

      const target = pending.find((task) =>
        lower.includes(task.title.toLowerCase())
      );

      if (target) {
        reply(`Konfirmasi: pekerjaan "${target.title}" sudah selesai? Balas "konfirmasi selesai" untuk mencatatnya.`);
        return;
      }

      reply(
        `Gue menemukan ${pending.length} pekerjaan yang belum selesai:\n${pending.map((task, i) => `${i + 1}. ${task.title}`).join("\n")}\n\nSebutkan nama pekerjaan yang ingin dikonfirmasi selesai.`
      );
      return;
    }

    if (
      lower.includes("konfirmasi selesai") ||
      lower.includes("iya, selesai") ||
      lower === "konfirmasi"
    ) {
      const pending = tasks.find((task) => !task.done);
      if (!pending) {
        reply("Tidak ada pekerjaan tertunda.");
        return;
      }

      setTasks((old) =>
        old.map((task) =>
          task.id === pending.id
            ? {
                ...task,
                done: true,
                completedAt: new Date().toLocaleString("id-ID"),
              }
            : task
        )
      );
      reply(`Berhasil dicatat: "${pending.title}" selesai. Progres perusahaan diperbarui.`);
      return;
    }

    if (
      lower.includes("daftar") ||
      lower.includes("tugas") ||
      lower.includes("checklist") ||
      lower.includes("progress")
    ) {
      if (!tasks.length) {
        reply("Belum ada checklist. Ceritakan pekerjaan yang ingin lu masukkan.");
      } else {
        reply(
          `Progres perusahaan:\n${tasks.map((task, i) => `${i + 1}. ${task.done ? "✓" : "○"} ${task.title}`).join("\n")}\n\nSelesai ${completed} dari ${tasks.length} pekerjaan.`
        );
      }
      return;
    }

    if (
      lower.startsWith("catat:") ||
      lower.startsWith("buat tugas:") ||
      lower.startsWith("tambahkan:")
    ) {
      const title = text.slice(text.indexOf(":") + 1).trim();
      if (!title) {
        reply("Tulis nama pekerjaannya setelah tanda titik dua.");
        return;
      }

      setTasks((old) => [
        ...old,
        {
          id: Date.now(),
          title,
          done: false,
          createdAt: new Date().toLocaleString("id-ID"),
        },
      ]);
      reply(`Tugas "${title}" berhasil masuk checklist.`);
      return;
    }

    reply(
      "Gue sudah menerima catatan lu. Untuk mengelola checklist, coba:\n\n• Catat: Riset kompetitor\n• Daftar tugas\n• Selesai [nama tugas]\n• Konfirmasi selesai\n\nFitur percakapan AI lanjutan akan kita integrasikan berikutnya."
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.windowHeader}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>▤</span>
          <div>
            <h1>Corp Building</h1>
            <p>STUNEDCORP — BUILD FROM ZERO</p>
          </div>
        </div>
        <span className={styles.windowTag}>NOTEPAD MODE</span>
      </header>

      <nav className={styles.tabs}>
        <button className={tab === "notes" ? styles.active : ""} onClick={() => setTab("notes")}>
          ✎ Notes
        </button>
        <button className={tab === "checklist" ? styles.active : ""} onClick={() => setTab("checklist")}>
          ☑ Checklist <span>{tasks.filter((t) => !t.done).length}</span>
        </button>
        <button className={tab === "achievements" ? styles.active : ""} onClick={() => setTab("achievements")}>
          ♜ Achievements
        </button>
      </nav>

      <section className={styles.workspace}>
        {tab === "notes" && (
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>CATATAN — Company Notes</h2>
              <span>{notes.length} karakter</span>
            </div>
            <textarea
              className={styles.notes}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={"Mulai membangun StunedCorp dari nol...\n\nTuliskan visi, misi, ide, strategi, riset, dan keputusan perusahaan di sini."}
            />
          </div>
        )}

        {tab === "checklist" && (
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>☑ CHECKLIST — BOT MANAGER</h2>
              <span>{completed}/{tasks.length} selesai</span>
            </div>

            <div className={styles.taskList}>
              {tasks.length === 0 ? (
                <div className={styles.empty}>
                  <span>☑</span>
                  <h3>Belum ada pekerjaan</h3>
                  <p>Ceritakan kepada bot apa yang perlu dibangun perusahaan.</p>
                </div>
              ) : tasks.map((task) => (
                <div className={styles.task} key={task.id}>
                  <span className={task.done ? styles.checked : styles.unchecked}>
                    {task.done ? "✓" : "○"}
                  </span>
                  <div>
                    <strong className={task.done ? styles.doneText : ""}>{task.title}</strong>
                    <small>{task.done ? `Selesai — ${task.completedAt}` : `Dibuat — ${task.createdAt}`}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.bot}>
              <div className={styles.botHeader}>
                <div className={styles.botAvatar}>AI</div>
                <div><strong>Corp Assistant</strong><small>Business Progress Manager</small></div>
                <span className={styles.online}>● ONLINE</span>
              </div>
              <div className={styles.chatMessages}>
                {messages.map((message) => (
                  <div className={`${styles.message} ${message.role === "user" ? styles.userMessage : styles.botMessage}`} key={message.id}>
                    {message.text}
                  </div>
                ))}
              </div>
              <form className={styles.chatInput} onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
                <input value={chat} onChange={(e) => setChat(e.target.value)} placeholder="Ceritakan perkembangan perusahaan..." />
                <button type="submit" disabled={!chat.trim()}>Kirim ↑</button>
              </form>
              <small className={styles.hint}>Contoh: Catat: Riset kompetitor · Daftar tugas · Selesai Riset kompetitor</small>
            </div>
          </div>
        )}

        {tab === "achievements" && (
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>♜ ACHIEVEMENTS — COMPANY MILESTONES</h2>
              <span>{achievements.filter((a) => a.unlocked).length}/{achievements.length} unlocked</span>
            </div>
            <div className={styles.achievementList}>
              {achievements.map((item) => (
                <div className={styles.achievement} key={item.title}>
                  <span className={item.unlocked ? styles.trophy : styles.lock}> {item.unlocked ? "🏆" : "🔒"} </span>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                    <small className={item.unlocked ? styles.unlocked : styles.locked}>
                      {item.unlocked ? "UNLOCKED" : "LOCKED"}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <footer className={styles.statusBar}>
        <span>STUNEDCORP</span>
        <span>{saved ? "Autosaved" : ready ? "Saved" : "Loading..."}</span>
        <span>{completed}/{tasks.length} tasks completed</span>
        <span>LOCAL STORAGE</span>
      </footer>
    </main>
  );
}
