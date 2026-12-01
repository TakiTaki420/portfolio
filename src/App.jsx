import { useEffect, useRef, useState } from "react";
import {
  PROFILE,
  LINKS,
  AS_OF,
  HERO_STATS,
  CHAPTERS,
  FEATURED,
  LAB,
  COMPETITIONS,
  TOOLKIT,
  NOW,
  CURIOUS,
  CASE_STUDIES,
} from "./content.js";

/* ---------------- routing (hash based, GitHub Pages friendly) ---------------- */

function useRoute() {
  const read = () => window.location.hash || "#/";
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => setHash(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

/* ---------------- theme ---------------- */

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "";
    } catch {
      return "";
    }
  });
  useEffect(() => {
    if (theme) document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
    try {
      if (theme) localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);
  const toggle = () => {
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const current = theme || (sysDark ? "dark" : "light");
    setTheme(current === "dark" ? "light" : "dark");
  };
  return toggle;
}

/* ---------------- small pieces ---------------- */

function Arrow({ dir = "right" }) {
  const r = { right: 0, down: 90, upright: -45, left: 180 }[dir];
  return (
    <svg className="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ transform: `rotate(${r}deg)` }}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Status({ children }) {
  const key = String(children).toLowerCase().replace(/\s+/g, "-");
  return <span className={`status status--${key}`}>{children}</span>;
}

function Slot({ src, hint, ratio = "4 / 3", className = "" }) {
  if (src) return <img className={`slot-img ${className}`} src={src} alt={hint} style={{ aspectRatio: ratio }} loading="lazy" />;
  return (
    <div className={`slot ${className}`} style={{ aspectRatio: ratio }} role="img" aria-label={`Image placeholder: ${hint}`}>
      <span className="slot__label">Image to add</span>
      <span className="slot__hint">{hint}</span>
    </div>
  );
}

function Reveal({ children, className = "", as: Tag = "div", delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={{ "--d": `${delay}ms` }}>
      {children}
    </Tag>
  );
}

function CountUp({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const dur = 1100;
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        setN(Math.round(eased * value));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);
  return (
    <span ref={ref} className="num" aria-label={`${prefix}${value}${suffix}`}>
      <span aria-hidden="true">
        {prefix && <span className="num__affix">{prefix}</span>}
        {n}
        {suffix && <span className="num__affix">{suffix}</span>}
      </span>
    </span>
  );
}

function ExtLink({ href, children, className = "" }) {
  if (!href)
    return (
      <span className={`soon ${className}`} title="Link coming soon">
        {children} <em>soon</em>
      </span>
    );
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children} <Arrow dir="upright" />
    </a>
  );
}

/* ---------------- layout ---------------- */

function Nav({ onTheme, isCase }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="wrap nav__inner">
        <a href="#top" className="logo" aria-label="Taki, home">
          taki<span className="logo__dot">.</span>
        </a>
        <nav className="nav__links" aria-label="Main">
          <a href={"#work"} data-scroll="work">Work</a>
          <a href="#story" data-scroll="story">Story</a>
          <a href="#about" data-scroll="about">About</a>
          <a href="#contact" data-scroll="contact" className="nav__cta">
            Get in touch
          </a>
        </nav>
        <button className="theme-btn" onClick={onTheme} aria-label="Toggle light and dark theme">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 2a7 7 0 0 1 0 14z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <span>
          {PROFILE.name} · {PROFILE.location}
        </span>
        <span className="footer__made">Made in Dhaka.</span>
      </div>
    </footer>
  );
}

/* ---------------- home sections ---------------- */

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow hero__in" style={{ "--d": "0ms" }}>
            {PROFILE.name} · {PROFILE.location}
          </p>
          <h1 className="hero__title hero__in" style={{ "--d": "60ms" }}>
            I build things people <span className="hl">actually use.</span>
          </h1>
          <p className="hero__lede hero__in" style={{ "--d": "140ms" }}>
            I'm a BBA student at IBA, University of Dhaka. I grew a YouTube channel to 51K subscribers,
            I run Tribhuj, an IBA admission-prep programme, and now I'm building products for students.
          </p>
          <div className="hero__actions hero__in" style={{ "--d": "200ms" }}>
            <a className="btn btn--primary" href="#work" data-scroll="work">
              See my work <Arrow dir="down" />
            </a>
            <a className="btn btn--ghost" href="#contact" data-scroll="contact">
              Get in touch
            </a>
          </div>
        </div>
        <div className="hero__portrait hero__in" style={{ "--d": "120ms" }}>
          <Slot src={PROFILE.portrait} hint="Portrait photo of you" ratio="4 / 5" />
          <div className="hero__sticker" aria-hidden="true">
            creator
            <br />
            founder
            <br />
            student
          </div>
        </div>
      </div>

      <div className="wrap stats" role="list">
        {HERO_STATS.map((s) => (
          <div className="stat" role="listitem" key={s.label}>
            <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
            <span className="stat__label">{s.label}</span>
            <span className="stat__note">{s.note}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Marquee() {
  const words = ["Videos", "Classes", "Mock exams", "Campaigns", "Products", "Pitches"];
  const row = (k) => (
    <div className="marquee__row" aria-hidden={k > 0} key={k}>
      {words.map((w) => (
        <span key={w + k}>
          {w}
          <i className="marquee__sep">✦</i>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-label="Things I make: videos, classes, mock exams, campaigns, products, pitches">
      <div className="marquee__track">{[0, 1].map(row)}</div>
    </div>
  );
}

function Story() {
  return (
    <section className="section story" id="story">
      <div className="wrap">
        <Reveal>
          <h2 className="h2">
            The thread that ties it together.
          </h2>
          <p className="section__lede">
            It looks like four different things. It's really one habit: find something people want, make it, put it out, learn from what happens.
          </p>
        </Reveal>
        <ol className="chapters">
          {CHAPTERS.map((c, i) => (
            <Reveal as="li" className="chapter" key={c.tag} delay={i * 60}>
              <span className="chapter__tag">{c.tag}</span>
              <h3 className="chapter__title">{c.title}</h3>
              <p className="chapter__body">{c.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="section work" id="work">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="h2">Selected work</h2>
          <p className="section__lede">The two things I've built that have real people and real numbers behind them.</p>
        </Reveal>
        <div className="featured">
          {FEATURED.map((f, i) => (
            <Reveal key={f.slug} delay={i * 80}>
              <a className="feature" href={`#case-${f.slug}`}>
                <div className="feature__media">
                  <Slot src={f.image} hint={f.imageHint} ratio="16 / 10" />
                </div>
                <div className="feature__body">
                  <div className="feature__top">
                    <span className="feature__kind">{f.kind}</span>
                    <Status>{f.status}</Status>
                  </div>
                  <h3 className="feature__name">{f.name}</h3>
                  <p className="feature__line">{f.line}</p>
                  <dl className="feature__proof">
                    {f.proof.map((p) => (
                      <div key={p.v}>
                        <dt>{p.k}</dt>
                        <dd>{p.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <span className="feature__cta">
                    Read the case study <Arrow />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className="lab" id="lab">
          <div className="lab__head">
            <h3 className="h3">The lab</h3>
            <p>Things I'm building or testing right now. Labelled honestly.</p>
          </div>
          <ul className="lab__list">
            {LAB.map((l) => (
              <li className="lab__item" key={l.name}>
                <div className="lab__row">
                  <span className="lab__name">{l.name}</span>
                  <Status>{l.status}</Status>
                </div>
                <p>{l.line}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Pressure() {
  return (
    <section className="section pressure">
      <div className="wrap pressure__grid">
        <Reveal className="pressure__intro">
          <h2 className="h2">Under pressure</h2>
          <p className="section__lede">
            Case competitions, pitches and group discussions are where I practise thinking on my feet with a clock running.
          </p>
        </Reveal>
        <ul className="comp-list">
          {COMPETITIONS.map((c, i) => (
            <Reveal as="li" className="comp" key={c.name} delay={i * 60}>
              <div className="comp__row">
                <span className="comp__name">{c.name}</span>
                <span className="comp__result">{c.result}</span>
              </div>
              <p className="comp__detail">{c.detail}</p>
              {c.quote && <blockquote className="comp__quote">“{c.quote}”</blockquote>}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Toolkit() {
  return (
    <section className="section toolkit">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="h2">What I can do</h2>
          <p className="section__lede">No skill bars. Each set links to the work that proves it.</p>
        </Reveal>
        <div className="tools">
          {TOOLKIT.map((t, i) => (
            <Reveal className="tool" key={t.verb} delay={i * 60}>
              <h3 className="tool__verb">{t.verb}</h3>
              <ul>
                {t.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <a className="tool__proof" href={t.href} data-scroll={t.href.startsWith("#case-") ? undefined : t.href.slice(1)}>
                {t.proof} <Arrow />
              </a>
            </Reveal>
          ))}
        </div>
        <p className="tools__stack">
          Day to day: YouTube Studio, Canva, Excel, Meta Ads Manager, and AI tools like Claude and Gemini for research and prototyping.
        </p>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section about" id="about">
      <div className="wrap about__grid">
        <Reveal className="about__copy">
          <h2 className="h2">About me</h2>
          <p className="about__big">
            I like turning ideas into things people can use: a video, a class, a mock paper, a campaign, a product.
          </p>
          <p>
            I started making content as a teenager because I wanted to make something people would watch. That turned into
            five years of learning what makes people click, stay and come back.
          </p>
          <p>
            Getting into IBA pushed me towards business, and Tribhuj is where the two meet: I teach, but I also had to work out
            how to package the offer, find students and keep a small operation running.
          </p>
          <p>
            Next, I want to keep building at the overlap of media, education and business, and learn as much as I can from
            people who've done it at scale.
          </p>
        </Reveal>
        <div className="about__side">
          <Reveal className="now">
            <div className="now__head">
              <h3 className="h3">Now</h3>
              <span className="now__date">Updated {AS_OF.now}</span>
            </div>
            <ul>
              {NOW.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="curious" delay={80}>
            <h3 className="h3">Curious about</h3>
            <dl>
              {CURIOUS.map((c) => (
                <div key={c.topic}>
                  <dt>{c.topic}</dt>
                  <dd>{c.why}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const items = [
    { label: "Email", href: LINKS.email ? `mailto:${LINKS.email}` : "", show: LINKS.email || "Email" },
    { label: "LinkedIn", href: LINKS.linkedin, show: "LinkedIn" },
    { label: "Instagram", href: LINKS.instagram, show: "Instagram" },
    { label: "YouTube", href: LINKS.youtube, show: "YouTube" },
  ];
  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <Reveal>
          <h2 className="contact__title">
            Let's build <span className="hl">something.</span>
          </h2>
          <p className="contact__lede">
            Collaborations, competitions, teaching, content or a business idea you want to talk through. I read everything.
          </p>
          <ul className="contact__links">
            {items.map((it) => (
              <li key={it.label}>
                <ExtLink href={it.href} className="contact__link">
                  {it.show}
                </ExtLink>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Story />
      <Work />
      <Pressure />
      <Toolkit />
      <About />
      <Contact />
    </>
  );
}

/* ---------------- case study page ---------------- */

function CaseStudy({ slug }) {
  const c = CASE_STUDIES[slug];
  if (!c)
    return (
      <section className="section wrap">
        <h1 className="h2">That page doesn't exist.</h1>
        <a className="btn btn--primary" href="#top">
          Back to the homepage
        </a>
      </section>
    );
  const others = Object.keys(CASE_STUDIES).filter((k) => k !== slug);
  return (
    <article className="case">
      <header className="case__hero wrap">
        <a className="back" href="#top">
          <Arrow dir="left" /> All work
        </a>
        <div className="case__top">
          <span className="eyebrow">{c.number}</span>
          <Status>{c.status}</Status>
        </div>
        <h1 className="case__title">{c.title}</h1>
        <p className="case__sub">{c.subtitle}</p>
        <dl className="case__meta">
          {c.meta.map((m) => (
            <div key={m.k}>
              <dt>{m.k}</dt>
              <dd>{m.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="wrap">
        <div className="case__stats">
          {c.stats.map((s) => (
            <div className="case__stat" key={s.v}>
              <span className="case__stat-k">{s.k}</span>
              <span className="case__stat-v">{s.v}</span>
            </div>
          ))}
        </div>
        <p className="case__note">{c.statsNote}</p>
      </div>

      <div className="wrap case__body">
        {c.sections.map((s) => (
          <Reveal className="case__section" key={s.h}>
            <h2 className="case__h">{s.h}</h2>
            <div className="case__text">
              {s.p && s.p.map((p) => <p key={p}>{p}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              )}
            </div>
          </Reveal>
        ))}

        {c.videos && (
          <Reveal className="case__section">
            <h2 className="case__h">Watch</h2>
            <div className="videos">
              {c.videos.map((v, i) =>
                v.id ? (
                  <iframe
                    key={i}
                    className="video"
                    src={`https://www.youtube-nocookie.com/embed/${v.id}`}
                    title={v.title}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <Slot key={i} hint={`Video embed ${i + 1}: add a YouTube video ID`} ratio="16 / 9" />
                )
              )}
            </div>
          </Reveal>
        )}

        <Reveal className="case__section">
          <h2 className="case__h">From the work</h2>
          <div className={`gallery gallery--${c.gallery.length}`}>
            {c.gallery.map((g, i) => (
              <Slot key={i} src={g.src} hint={g.hint} ratio="4 / 3" />
            ))}
          </div>
        </Reveal>

        {c.links?.length > 0 && (
          <div className="case__links">
            {c.links.map((l) => (
              <ExtLink key={l.label} href={l.href} className="btn btn--ghost">
                {l.label}
              </ExtLink>
            ))}
          </div>
        )}
      </div>

      <nav className="wrap next" aria-label="More work">
        {others.map((k) => (
          <a key={k} className="next__link" href={`#case-${k}`}>
            <span className="next__label">Next case study</span>
            <span className="next__title">
              {CASE_STUDIES[k].title} <Arrow />
            </span>
          </a>
        ))}
      </nav>
    </article>
  );
}

/* ---------------- app ---------------- */

export default function App() {
  const hash = useRoute();
  const toggleTheme = useTheme();
  const caseMatch = hash.match(/^#case-([\w-]+)/);
  const isCase = Boolean(caseMatch);

  // Plain "#section" hashes scroll on the home page instead of routing.
  useEffect(() => {
    if (isCase) {
      window.scrollTo(0, 0);
      return;
    }
    const id = hash.replace(/^#\/?/, "");
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, [hash, isCase]);

  // In-page links from a case study go home first, then scroll.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest("a[data-scroll]");
      if (!a) return;
      const id = a.dataset.scroll;
      e.preventDefault();
      if (isCase) {
        window.location.hash = `#${id}`;
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", `#${id}`);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [isCase]);

  useEffect(() => {
    document.title = isCase && CASE_STUDIES[caseMatch[1]]
      ? `${CASE_STUDIES[caseMatch[1]].title} · Abid Rad Taki`
      : "Abid Rad Taki · Creator, founder, IBA student";
  }, [hash]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav onTheme={toggleTheme} isCase={isCase} />
      <main id="main">{isCase ? <CaseStudy slug={caseMatch[1]} key={caseMatch[1]} /> : <Home />}</main>
      <Footer />
    </>
  );
}
