import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  Menu,
  X,
  Music2,
  Sparkles,
  Users,
  Sprout,
} from "lucide-react";
import Schedule from "./components/Schedule.jsx";
import Gallery from "./components/Gallery.jsx";
import Join from "./components/Join.jsx";
import Leadership from "./components/Leadership.jsx";
import Wordmark from "./components/Wordmark.jsx";
import Collaboration from "./components/Collaboration.jsx";
import { getPage, pages } from "./lib/pages.js";

function Header({ currentPath }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="site-name" href="/">
          <Wordmark />
        </a>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav
          id="primary-navigation"
          className={`primary-navigation${menuOpen ? " is-open" : ""}`}
          aria-label="Main navigation"
        >
          {pages.map(({ path, label }) => (
            <a
              key={path}
              href={path}
              aria-current={currentPath === path ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
          <a
            className="button button-primary nav-join"
            href="/#join"
            onClick={() => setMenuOpen(false)}
          >
            Join the harmony <ArrowUpRight size={17} />
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      id="home"
      className="hero section-shell"
      aria-labelledby="hero-heading"
    >
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> GROWING TOGETHER THROUGH MUSIC
        </div>
        <h1 id="hero-heading">
          Small strings.
          <br />
          Big <span className="serif-italic">possibilities.</span>
        </h1>
        <p>
          Every child has a song to share. We help them find it through string
          instruments, caring mentors, and a community that cheers them on.
        </p>
        <div className="hero-actions">
          <a href="#join" className="button button-primary">
            Find your place <ArrowUpRight size={18} />
          </a>
          <a href="/about" className="button button-text">
            Get to know us <ArrowRight size={17} />
          </a>
        </div>
        <div className="hero-note">
          <span className="hero-note-icon">
            <Heart size={18} strokeWidth={1.6} />
          </span>
          <span>
            Made for young musicians.
            <br />
            <strong>Built on a little kindness.</strong>
          </span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-arch" />
        <svg
          className="hero-flourish"
          viewBox="0 0 200 150"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M13 112C-15 56 49 37 54 75c9 64-38 76-24 20C51 9 130 10 141 64c8 40-51 47-45 12 6-35 62-39 87-10"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="m174 54 11 14-16 3"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
        <div className="hero-photo-wrap">
          <img
            className="hero-photo"
            src="/images/hero-mentorship.jpg"
            alt="A Strings of Hope mentor guiding a young student as he learns the violin"
            fetchPriority="high"
            width="960"
            height="1280"
          />
          <div className="photo-label">
            <span /> A little guidance. A lifelong love.
          </div>
        </div>
        <div className="hero-inset">
          <img
            src="/images/community-06.jpg"
            alt="Young cellists making music together at Strings of Hope"
            width="540"
            height="720"
          />
          <span>Better, together.</span>
        </div>
        <div className="hero-roundel">
          <Music2 size={25} strokeWidth={1.5} />
          <span>
            FIND YOUR
            <br />
            <strong>own rhythm.</strong>
          </span>
        </div>
        <span className="hero-spark spark-one" aria-hidden="true">
          ✳
        </span>
        <span className="hero-spark spark-two" aria-hidden="true">
          ✦
        </span>
      </div>
    </section>
  );
}

function ValuesStrip() {
  return (
    <div className="values-strip">
      <div className="section-shell values-inner">
        <p>
          A place to learn.
          <br />
          <em>A place to belong.</em>
        </p>
        <span>
          <Music2 /> Discover the joy of music
        </span>
        <span>
          <Sprout /> Grow a little confidence
        </span>
        <span>
          <Users /> Find your community
        </span>
      </div>
    </div>
  );
}

function About({ preview = false }) {
  const Heading = preview ? "h2" : "h1";
  return (
    <section
      id="about"
      className={`about section-shell${preview ? " about-preview" : ""}`}
      aria-labelledby="about-heading"
    >
      <div className="about-visual">
        <div className="about-photo-wrap">
          <img
            src="/images/our-community.jpg"
            alt="The Strings of Hope community of young musicians and mentors standing together with their instruments"
            width="1280"
            height="960"
            loading="lazy"
          />
        </div>
        {!preview && (
          <>
            <div className="about-caption">
              <Heart size={18} />
              <span>
                Many different stories.
                <br />
                <strong>One shared love of music.</strong>
              </span>
            </div>
            <span className="about-corner-note">
              This is what belonging sounds like.
            </span>
          </>
        )}
      </div>
      <div className="about-copy">
        <div className="eyebrow">
          {preview ? "GET TO KNOW US" : "ABOUT STRINGS OF HOPE"}
        </div>
        <Heading className="section-heading" id="about-heading">
          A small beginning.
          <br />A <em>beautiful</em> journey.
        </Heading>
        <p>
          Strings of Hope is a nonprofit bringing the joy of string instruments
          to young children. We believe a first note can be the start of
          something wonderful.
        </p>
        {!preview && (
          <>
            <p>
              Through patient teaching and shared practice, we create space for
              children to explore, make friends, and discover what they’re
              capable of—one note at a time.
            </p>
            <div className="about-pillars">
              <div>
                <span>
                  <Heart size={18} />
                </span>
                <p>
                  <strong>People before perfection</strong>A welcoming space to
                  try, learn, and grow.
                </p>
              </div>
              <div>
                <span>
                  <Sparkles size={18} />
                </span>
                <p>
                  <strong>Little moments, lasting confidence</strong>
                  Celebrating progress at every pace.
                </p>
              </div>
            </div>
          </>
        )}
        <a className="text-link" href={preview ? "/about" : "/#join"}>
          {preview ? "More about us" : "Be part of our story"}
          <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}

function Instruments() {
  const instruments = [
    {
      name: "Violin",
      description: "Small instrument. A bright, expressive voice.",
      icon: "01",
    },
    {
      name: "Viola",
      description: "A warm sound with a character all its own.",
      icon: "02",
    },
    {
      name: "Cello",
      description: "Rich, resonant notes you can feel.",
      icon: "03",
    },
  ];
  return (
    <section
      className="instruments section-shell"
      aria-labelledby="instruments-heading"
    >
      <div className="instruments-intro">
        <div className="eyebrow">SO MANY WAYS TO BEGIN</div>
        <h2 className="section-heading" id="instruments-heading">
          Find your <em>sound.</em>
        </h2>
        <p>
          Curiosity is the perfect starting point. Explore the strings that
          bring us together.
        </p>
        <a href="/#join" className="text-link">
          Let’s find your fit <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="instrument-list">
        {instruments.map((instrument) => (
          <a href="/#join" className="instrument-row" key={instrument.name}>
            <span className="instrument-number">{instrument.icon}</span>
            <span>
              <strong>{instrument.name}</strong>
              <span>{instrument.description}</span>
            </span>
            <ArrowUpRight size={20} />
          </a>
        ))}
      </div>
      <div className="instrument-image">
        <img
          src="https://images.unsplash.com/photo-1460036521480-ff49c08c2781?auto=format&fit=crop&w=700&q=85"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/images/violin-practice.jpg";
          }}
          alt="A close-up of a violin being played"
          width="700"
          height="800"
          loading="lazy"
        />
        <span>It starts with a single note.</span>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-main">
        <div className="footer-brand">
          <Collaboration />
          <div className="footer-mission">
            <p>
              Opening a world of possibility,
              <br />
              one string at a time.
            </p>
            <p className="footer-credit">Designed and built by Andrew Chen</p>
          </div>
        </div>
        <div className="footer-links">
          <span>TAKE A LOOK AROUND</span>
          <nav aria-label="Footer navigation">
            {pages.map(({ path, label }) => (
              <a key={path} href={path}>
                {label}
              </a>
            ))}
          </nav>
        </div>
        <div className="footer-connect">
          <span>LET’S MAKE SOMETHING BEAUTIFUL</span>
          <a href="/#join">
            There’s a place for you here. <ArrowUpRight size={21} />
          </a>
          <p>Students. Mentors. Friends of music.</p>
        </div>
      </div>
      <div className="section-shell footer-bottom">
        <span>
          © {new Date().getFullYear()} Strings of Hope. Made with heart.
        </span>
        <a href="#page-top">Back to top ↑</a>
      </div>
    </footer>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <ValuesStrip />
      <About preview />
      <Schedule preview />
      <Gallery preview />
      <Join />
    </>
  );
}

function PageContent({ page }) {
  if (!page) {
    return (
      <section className="page-not-found section-shell">
        <p className="eyebrow">PAGE NOT FOUND</p>
        <h1 className="section-heading">Let’s find your way home.</h1>
        <p>This page isn’t here. There’s still plenty to explore.</p>
        <a className="button button-primary" href="/">
          Back to home <ArrowRight size={18} />
        </a>
      </section>
    );
  }
  if (page.path === "/") return <Home />;

  return (
    <>
      <nav className="page-breadcrumb section-shell" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{page.label}</span>
      </nav>
      {page.path === "/about" && (
        <>
          <About />
          <Leadership />
          <Instruments />
        </>
      )}
      {page.path === "/schedule" && <Schedule />}
      {page.path === "/gallery" && <Gallery />}
    </>
  );
}

export default function App({ pathname = window.location.pathname }) {
  const page = getPage(pathname);

  useEffect(() => {
    document.title = page?.title || "Page not found — Strings of Hope";
  }, [page]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    const sections = [
      ...document.querySelectorAll(
        "#main-content > section, #main-content > .values-strip",
      ),
    ];
    const reveal = (section) => {
      section.dataset.flow = "visible";
      observer.unobserve(section);
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target);
        }),
      { rootMargin: "0px 0px -24px 0px" },
    );

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top >= window.innerHeight) {
        section.dataset.flow = "pending";
        observer.observe(section);
      }
    });

    // Honor a changed accessibility preference without waiting for another scroll.
    const onMotionChange = () => {
      if (reducedMotion.matches) sections.forEach(reveal);
    };
    reducedMotion.addEventListener("change", onMotionChange);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
      sections.forEach((section) => delete section.dataset.flow);
    };
  }, [pathname]);

  return (
    <div id="page-top">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header currentPath={page?.path} />
      <main
        id="main-content"
        className={page?.path === "/" ? "home-page" : "detail-page"}
      >
        <PageContent page={page} />
      </main>
      <Footer />
    </div>
  );
}
