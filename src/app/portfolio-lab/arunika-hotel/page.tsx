
import Link from "next/link";
import styles from "./page.module.css";

const rooms = [
  {
    name: "Deluxe Room",
    price: "IDR 1,250,000",
    size: "32 m²",
    image: "photo-1611892440504-42a792e24d32",
  },
  {
    name: "Premier Suite",
    price: "IDR 1,850,000",
    size: "48 m²",
    image: "photo-1616486338812-3dadae4b4ace",
  },
  {
    name: "Private Villa",
    price: "IDR 3,200,000",
    size: "85 m²",
    image: "photo-1613490493576-7fde63acd811",
  },
];

const facilities = [
  ["01", "Infinity Pool", "A peaceful escape with beautiful surroundings."],
  ["02", "Fine Dining", "Discover thoughtful cuisine and local flavors."],
  ["03", "Wellness & Spa", "Reconnect with yourself through relaxation."],
];

export default function ArunikaHotelPage() {
  return (
    <main className={styles.page}>
      <nav className={styles.nav}>
        <Link href="/portfolio-lab" className={styles.back}>
          ← STUNEDCORP PORTFOLIO
        </Link>
        <Link href="/" className={styles.logo}>
          ARUNIKA<span>.</span>
          <small>BOUTIQUE HOTEL</small>
        </Link>
        <Link href="/portfolio-lab/arunika-hotel/rooms" className={styles.navButton}>
          EXPLORE ROOMS ↗
        </Link>
      </nav>

      <section className={styles.hero}>
        <div className={styles.heroImage} />
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            AN EXCLUSIVE BOUTIQUE EXPERIENCE · UBUD, BALI
          </span>
          <h1>
            Escape the ordinary.
            <br />
            <em>Embrace the extraordinary.</em>
          </h1>
          <p>
            Discover a sanctuary where timeless elegance meets the
            warmth of Indonesian hospitality.
          </p>
          <Link href="/portfolio-lab/arunika-hotel/rooms" className={styles.primaryButton}>
            DISCOVER YOUR STAY <span>↗</span>
          </Link>
        </div>
        <div className={styles.heroIndex}>01 / 04 — THE ARUNIKA EXPERIENCE</div>
      </section>

      <section className={styles.booking}>
        <div>
          <span>YOUR EXPERIENCE</span>
          <strong>Find your perfect stay</strong>
        </div>
        <Link href="/portfolio-lab/arunika-hotel/booking">
          CHECK AVAILABILITY <span>↗</span>
        </Link>
      </section>

      <section className={styles.intro}>
        <span className={styles.eyebrow}>WELCOME TO ARUNIKA</span>
        <h2>A place to slow down.<br /><em>A moment to remember.</em></h2>
        <p>
          More than just a destination, Arunika is an invitation
          to experience comfort, thoughtful design, and genuine
          hospitality in the heart of Bali.
        </p>
      </section>

      <section className={styles.rooms}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>ACCOMMODATION</span>
            <h2>Rooms & <em>Suites</em></h2>
          </div>
          <Link href="/portfolio-lab/arunika-hotel/rooms">VIEW ALL ROOMS ↗</Link>
        </div>

        <div className={styles.roomGrid}>
          {rooms.map((room) => (
            <article className={styles.roomCard} key={room.name}>
              <div
                className={styles.roomImage}
                style={{
                  backgroundImage: `url(https://images.unsplash.com/${room.image}?auto=format&fit=crop&w=900&q=80)`,
                }}
              />
              <div className={styles.roomInfo}>
                <span>{room.size} · PRIVATE ACCOMMODATION</span>
                <h3>{room.name}</h3>
                <div className={styles.roomPrice}>
                  {room.price} <small>/ NIGHT</small>
                </div>
                <Link href="/portfolio-lab/arunika-hotel/rooms">
                  EXPLORE ROOM ↗
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.experience}>
        <div className={styles.experienceImage} />
        <div className={styles.experienceContent}>
          <span className={styles.eyebrow}>THE ARUNIKA EXPERIENCE</span>
          <h2>Designed for<br /><em>the art of living.</em></h2>
          <p>
            Every detail is thoughtfully considered to create
            an experience that feels personal, peaceful, and unforgettable.
          </p>
          <Link href="/portfolio-lab/arunika-hotel/facilities">
            EXPLORE FACILITIES ↗
          </Link>
        </div>
      </section>

      <section className={styles.facilities}>
        <span className={styles.eyebrow}>BEYOND YOUR ROOM</span>
        <h2>Discover our <em>facilities.</em></h2>
        <div className={styles.facilityGrid}>
          {facilities.map(([number, name, description]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.cta}>
        <span className={styles.eyebrow}>YOUR NEXT CHAPTER BEGINS HERE</span>
        <h2>Make room for<br /><em>something beautiful.</em></h2>
        <Link href="/portfolio-lab/arunika-hotel/booking">
          RESERVE YOUR STAY ↗
        </Link>
      </section>

      <footer className={styles.footer}>
        <Link href="/portfolio-lab" className={styles.back}>
          ← STUNEDCORP
        </Link>
        <div className={styles.logo}>ARUNIKA<span>.</span></div>
        <p>Where comfort meets elegance.</p>
        <small>© 2026 ARUNIKA HOTEL · PORTFOLIO DEMONSTRATION</small>
      </footer>
    </main>
  );
}
