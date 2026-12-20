import Link from "next/link";
import styles from "./page.module.css";

const rooms = [
  {
    slug: "deluxe-room",
    name: "Deluxe Room",
    category: "CLASSIC COLLECTION",
    size: "32 m²",
    guests: "2 Guests",
    bed: "King Size Bed",
    price: "IDR 1,250,000",
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85",
    description:
      "A peaceful retreat featuring elegant interiors, warm details, and modern comfort.",
  },
  {
    slug: "premier-suite",
    name: "Premier Suite",
    category: "PREMIUM COLLECTION",
    size: "48 m²",
    guests: "2 Guests",
    bed: "King Size Bed",
    price: "IDR 1,850,000",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
    description:
      "A spacious private suite with refined furnishings and a relaxing atmosphere.",
  },
  {
    slug: "private-villa",
    name: "Private Villa",
    category: "EXCLUSIVE COLLECTION",
    size: "85 m²",
    guests: "4 Guests",
    bed: "King Size Bed",
    price: "IDR 3,200,000",
    image:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=85",
    description:
      "An exclusive sanctuary offering privacy, generous space, and a private pool.",
  },
];

export default function RoomsPage() {
  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <Link href="/portfolio-lab/arunika-hotel">
          ← BACK TO HOTEL
        </Link>

        <Link href="/portfolio-lab/arunika-hotel" className={styles.logo}>
          ARUNIKA<span>.</span>
          <small>BOUTIQUE HOTEL</small>
        </Link>

        <Link href="/portfolio-lab/arunika-hotel/booking">
          RESERVATIONS ↗
        </Link>
      </nav>

      <header className={styles.hero}>
        <span>YOUR PRIVATE SANCTUARY</span>
        <h1>
          Rooms & <em>Suites</em>
        </h1>
        <p>
          Thoughtfully designed spaces where comfort,
          elegance, and tranquility come together.
        </p>
      </header>

      <section className={styles.content}>
        <div className={styles.heading}>
          <div>
            <span>FIND YOUR PERFECT SPACE</span>
            <h2>Stay your way.</h2>
          </div>

          <p>
            Discover our collection of rooms and private
            accommodation, each designed for a memorable stay.
          </p>
        </div>

        <div className={styles.roomList}>
          {rooms.map((room, index) => (
            <article className={styles.card} key={room.slug}>
              <div className={styles.image}>
                <img src={room.image} alt={room.name} />
                <span>0{index + 1} / 03</span>
              </div>

              <div className={styles.details}>
                <span className={styles.category}>
                  {room.category}
                </span>

                <h3>{room.name}</h3>

                <p>{room.description}</p>

                <div className={styles.meta}>
                  <span>{room.size}</span>
                  <span>{room.guests}</span>
                  <span>{room.bed}</span>
                </div>

                <div className={styles.bottom}>
                  <div>
                    <small>STARTING FROM</small>
                    <strong>{room.price}</strong>
                    <small>/ NIGHT</small>
                  </div>

                  <Link
                    href={`/portfolio-lab/arunika-hotel/rooms/${room.slug}`}
                  >
                    EXPLORE ROOM ↗
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <span>READY FOR YOUR NEXT ESCAPE?</span>
        <h2>
          Your stay begins <em>here.</em>
        </h2>
        <Link href="/portfolio-lab/arunika-hotel/booking">
          CHECK AVAILABILITY ↗
        </Link>
      </section>

      <footer className={styles.footer}>
        <Link href="/portfolio-lab/arunika-hotel">
          ARUNIKA HOTEL
        </Link>
        <span>© 2026 · PORTFOLIO DEMONSTRATION</span>
      </footer>
    </main>
  );
}
