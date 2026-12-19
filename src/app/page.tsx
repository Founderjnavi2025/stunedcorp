"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";
import WebsiteChecker from "@/components/WebsiteChecker";
const rooms = [
  { name: "KiriRoom", image: "/wallpapers/kiriroom.png" },
  { name: "TengahRoom", image: "/wallpapers/tengahroom.png" },
  { name: "KananRoom", image: "/wallpapers/kananroom.png" },
];

export default function Home() {
  const roomRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);

  const quizQuestions = [
    {
      question: "Apa kepanjangan dari HTML?",
      options: [
        "HyperText Markup Language",
        "HighText Machine Language",
        "Hyper Transfer Main Link",
        "Home Tool Markup Language",
      ],
      answer: 0,
    },
    {
      question: "Teknologi apa yang digunakan untuk mengatur tampilan website?",
      options: ["Python", "CSS", "SQL", "Node.js"],
      answer: 1,
    },
    {
      question: "Apa fungsi utama JavaScript?",
      options: [
        "Menyimpan database",
        "Mengatur domain",
        "Membuat halaman web interaktif",
        "Mengganti sistem operasi",
      ],
      answer: 2,
    },
  ];

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);

  function submitQuiz() {
    if (quizChoice === null || quizAnswered) return;
    if (quizChoice === quizQuestions[quizIndex].answer) {
      setQuizScore((score) => score + 1);
    }
    setQuizAnswered(true);
  }

  function nextQuiz() {
    if (quizIndex === quizQuestions.length - 1) {
      setQuizFinished(true);
      return;
    }
    setQuizIndex((index) => index + 1);
    setQuizChoice(null);
    setQuizAnswered(false);
  }

  function restartQuiz() {
    setQuizIndex(0);
    setQuizChoice(null);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizAnswered(false);
  }


  useEffect(() => {
    if (roomRef.current) {
      roomRef.current.scrollLeft = roomRef.current.clientWidth;
    }
  }, []);

  useEffect(() => {
    if (bubbleDismissed || quizOpen) return;

    let hideTimer: ReturnType<typeof setTimeout>;

    hideTimer = setTimeout(() => setBubbleVisible(false), 5000);

    const interval = setInterval(() => {
      setBubbleVisible(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setBubbleVisible(false), 5000);
    }, 120000);

    return () => {
      clearTimeout(hideTimer);
      clearInterval(interval);
    };
  }, [bubbleDismissed, quizOpen]);


  return (
    <main className={styles.page}>
      <div className={styles.rooms} ref={roomRef}>
        {rooms.map((room, index) => (
          <div className={styles.room} key={room.name}>
            <Image
              src={room.image}
              alt={room.name}
              fill
              priority={index === 1}
              sizes="100vw"
              className={styles.roomImage}
            />
          </div>
        ))}
      </div>

      <div className={styles.shade} />

      <header className={styles.navbar}>
        <a href="#home" className={styles.brand}>StunedCorp</a>

        <div className={styles.menu}>
          <button
            type="button"
            className={styles.menuButton}
            aria-label="Toggle navigasi"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
            <span />
          </button>
          {menuOpen && (
            <nav>
              <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
              <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
              <a href="/products" onClick={() => setMenuOpen(false)}>My Products</a>
              <a href="/portfolio-lab" onClick={() => setMenuOpen(false)}>My Portfolio</a>
              <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
              <a href="mailto:hello@stunedcorp.com">Contact</a>
            </nav>
          )}
        </div>
      </header>

      <section className={styles.content} id="home">
        <article className={styles.profileCard}>
          <div className={styles.avatar}>
            <Image
              src="/assets/mypp.jpg"
              alt="Bambang"
              fill
              priority
              sizes="120px"
            />
          </div>
          

          <div className={styles.profileInfo}>
            <h1>StunedCorp</h1>
            <h2>Digital Business Solutions</h2>
            <p>
              Building thoughtful digital solutions through technology,
              creativity, and practical innovation.
            </p>

            <div className={styles.actions}>
              <a href="#services" className={styles.primary}>Explore Services</a>
              <a href="mailto:hello@stunedcorp.com" className={styles.secondary}>
                Contact
              </a>
            </div>
          </div>
        </article>
        <WebsiteChecker />

        <div className={styles.infoGrid}>
          <article className={styles.infoCard} id="services">
            <div className={styles.cardHeading}>
              <span className={styles.symbol}>✎</span>
              <h2>Services</h2>
            </div>
            <ul>
              <li>Web Development</li>
              <li>AI Customer Service</li>
              <li>Business Automation</li>
            </ul>
          </article>

          <article className={styles.infoCard} id="about">
            <div className={styles.cardHeading}>
              <span className={styles.symbol}>♙</span>
              <h2>About</h2>
            </div>
            <ul>
              <li>Independent Digital Studio</li>
              <li>Based in Indonesia</li>
              <li>Open for Collaborations</li>
            </ul>
          </article>
        </div>
      </section>

      <div className={styles.indicators}>
        {rooms.map((room, index) => (
          <button
            key={room.name}
            aria-label={`Pindah ke ${room.name}`}
            onClick={() => {
              const container = roomRef.current;
              if (container) {
                container.scrollTo({
                  left: index * container.clientWidth,
                  behavior: "smooth",
                });
              }
            }}
          />
        ))}
      </div>

      <div className={styles.quizWidget}>
        {quizOpen ? (
          <section className={styles.quizPanel}>
            <div className={styles.quizHeader}>
              <strong>Quiz ✨</strong>
              <button
                type="button"
                onClick={() => setQuizOpen(false)}
                aria-label="Tutup quiz"
              >
                ×
              </button>
            </div>

            <div className={styles.quizBody}>
              {quizFinished ? (
                <div className={styles.quizResult}>
                  <span className={styles.quizTrophy}>🏆</span>
                  <h3>Quiz Selesai!</h3>
                  <p>
                    Skor kamu: <strong>{quizScore}/{quizQuestions.length}</strong>
                  </p>
                  <button
                    type="button"
                    className={styles.quizSubmit}
                    onClick={restartQuiz}
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : (
                <>
                  <div className={styles.quizProgress}>
                    Pertanyaan {quizIndex + 1} dari {quizQuestions.length}
                  </div>

                  <h3>{quizQuestions[quizIndex].question}</h3>

                  <div className={styles.quizOptions}>
                    {quizQuestions[quizIndex].options.map((option, index) => (
                      <button
                        type="button"
                        key={option}
                        disabled={quizAnswered}
                        className={[
                          styles.quizOption,
                          quizChoice === index ? styles.quizSelected : "",
                          quizAnswered && index === quizQuestions[quizIndex].answer
                            ? styles.quizCorrect
                            : "",
                          quizAnswered && quizChoice === index &&
                          index !== quizQuestions[quizIndex].answer
                            ? styles.quizWrong
                            : "",
                        ].join(" ")}
                        onClick={() => setQuizChoice(index)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  {quizAnswered && (
                    <p className={styles.quizFeedback}>
                      {quizChoice === quizQuestions[quizIndex].answer
                        ? "Benar! Jawaban kamu tepat 🎉"
                        : "Belum tepat. Yuk lanjut belajar!"}
                    </p>
                  )}

                  <button
                    type="button"
                    className={styles.quizSubmit}
                    disabled={quizChoice === null && !quizAnswered}
                    onClick={quizAnswered ? nextQuiz : submitQuiz}
                  >
                    {quizAnswered
                      ? quizIndex === quizQuestions.length - 1
                        ? "Lihat Hasil"
                        : "Pertanyaan Berikutnya"
                      : "Kirim Jawaban"}
                  </button>
                </>
              )}
            </div>
          </section>
        ) : (
          <button
            type="button"
            className={styles.quizLauncher}
            onClick={() => setQuizOpen(true)}
            aria-label="Buka Quiz"
          >
            {bubbleVisible && !bubbleDismissed && (
              <span className={styles.chatBubble}>
                Bantu saya menyelesaikan ini
              </span>
            )}
            <span className={styles.chatAvatar}>
              <Image
                src="/assets/mypp.jpg"
                alt="Profil"
                width={48}
                height={48}
              />
            </span>
          </button>
        )}
      </div>
    </main>
  );
}
