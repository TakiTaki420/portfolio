import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, finePointer, lenis, useSite } from "../lib/motion.js";
import {
  PROFILE,
  LINKS,
  AS_OF,
  HERO_STATS,
  CHAPTERS,
  PROJECTS,
  STATEMENT,
  NOW,
  ABOUT,
  VIDEOS,
  YT_STATS,
  TRIBHUJ,
  AD_CAMPAIGN,
} from "../content.js";
import { Arrow, Split, Magnetic, Counter, Poster, ScrollFill, Status, ExtLink, useReveal } from "../components/ui.jsx";
import { ShaderBg } from "../components/chrome.jsx";

/* ---------------- HERO ---------------- */
function Hero() {
  const { go, booted, introDelay } = useSite();
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (!booted || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: introDelay });
      tl.from(".hero__title .split__c", { yPercent: 120, rotate: 10, duration: 1.5, ease: "expo.out", stagger: 0.022 })
        .from("[data-hero]", { y: 40, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0.45)
        .from(".hero__rule", { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, 0.2);
      gsap.to(".hero__inner", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".hero .shader", {
        scale: 1.2,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [booted, introDelay]);

  return (
    <section className="hero" ref={ref}>
      <ShaderBg c1="oklch(0.84 0.15 78)" c2="oklch(0.38 0.13 25)" />
      <div className="hero__inner">
        <div className="hero__top mono" data-hero>
          <span>{PROFILE.name}</span>
          <span className="hide-sm">Creator · Founder · IBA BBA 34</span>
          <span>{PROFILE.location}</span>
        </div>
        <h1 className="hero__title">
          <span className="hero__line">
            <Split text="I build things" />
          </span>
          <span className="hero__line hero__line--indent">
            <Split text="people" /> <em className="accent"><Split text="actually" /></em>
          </span>
          <span className="hero__line">
            <Split text="use." />
          </span>
        </h1>
        <div className="hero__rule" />
        <div className="hero__bottom">
          <p className="hero__lede" data-hero>
            I'm {PROFILE.name}, a BBA student at IBA, University of Dhaka. I've mentored 300+ students through
            Tribhuj, made YouTube videos with 16M+ views, and I build apps for students.
          </p>
          <div className="hero__actions" data-hero>
            <Magnetic>
              <a href="#reel" className="btn btn--solid" data-cursor="enter" onClick={(e) => (e.preventDefault(), go("reel"))}>
                Enter the Reel <Arrow />
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#tribhuj" className="btn btn--line" data-cursor="enter" onClick={(e) => (e.preventDefault(), go("tribhuj"))}>
                Explore Tribhuj
              </a>
            </Magnetic>
          </div>
          <div className="hero__scroll mono" data-hero aria-hidden="true">
            <span className="hero__scroll-line" />
            Scroll
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- STATS ---------------- */
function Stats() {
  return (
    <section className="stats">
      {HERO_STATS.map((s, i) => (
        <div className="stats__item" key={s.label} data-reveal data-delay={i * 0.1}>
          <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} className="stats__num" />
          <span className="stats__label">{s.label}</span>
          <span className="mono stats__note">{s.note}</span>
        </div>
      ))}
    </section>
  );
}

/* ---------------- MARQUEE that reacts to scroll speed ---------------- */
function Marquee({ words }) {
  const track = useRef(null);
  useEffect(() => {
    const el = track.current;
    if (!el || reduced) return;
    let x = 0, speed = 1, dir = 1;
    const tick = () => {
      const v = lenis ? lenis.velocity : 0;
      if (v > 0.5) dir = 1;
      if (v < -0.5) dir = -1;
      speed += (1 + Math.min(Math.abs(v) * 0.35, 18) - speed) * 0.08;
      const half = el.scrollWidth / 2;
      x -= speed * dir * 0.9;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      gsap.set(el, { x, skewX: gsap.utils.clamp(-14, 14, -v * 0.5) });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  const row = (k) => (
    <div className="marquee__row" aria-hidden={k > 0} key={k}>
      {words.map((w, i) => (
        <span className="marquee__word" key={i}>
          {w}
          <i className="marquee__star">✦</i>
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee" aria-label={words.join(", ")}>
      <div className="marquee__track" ref={track}>
        {[0, 1].map(row)}
      </div>
    </div>
  );
}

/* ---------------- STORY: pinned horizontal scroll ---------------- */
function Story() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const track = ref.current.querySelector(".story__track");
      const dist = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top top",
          end: () => "+=" + dist(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
      gsap.to(".story__bar i", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: () => "+=" + dist(), scrub: true },
      });
      gsap.utils.toArray(".chap").forEach((c, i) => {
        gsap.fromTo(
          c.querySelector(".chap__big"),
          { xPercent: 30 },
          { xPercent: -30, ease: "none", scrollTrigger: { trigger: c, containerAnimation: tween, start: "left right", end: "right left", scrub: true } }
        );
        if (i === 0) return;
        gsap.from(c.querySelectorAll(".chap__text > *"), {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: c, containerAnimation: tween, start: "left 70%" },
        });
      });
    }, ref);
    return () => mm.revert();
  }, []);
  return (
    <section className="story" ref={ref} id="story">
      <div className="story__head">
        <h2 className="h2" data-split-reveal>
          <Split text="How I got here." />
        </h2>
        <div className="story__bar" aria-hidden="true">
          <i />
        </div>
      </div>
      <div className="story__track">
        {CHAPTERS.map((c) => (
          <article className="chap" key={c.tag}>
            <span className="chap__big" aria-hidden="true">
              {c.big}
            </span>
            <div className="chap__text">
              <span className="mono chap__tag">{c.tag}</span>
              <h3 className="chap__title">{c.title}</h3>
              <p className="chap__body">{c.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- WORLDS: stacked portals ---------------- */
function ReelWall() {
  const cols = [0, 1, 2, 3, 4];
  return (
    <div className="wall" aria-hidden="true">
      <div className="wall__plane">
        {cols.map((c) => (
          <div className={`wall__col ${c % 2 ? "is-up" : ""}`} key={c}>
            {[...VIDEOS, ...VIDEOS].map((v, i) => (
              <Poster
                key={i}
                hue={20 + ((i * 37 + c * 19) % 50)}
                index={(i % VIDEOS.length) + 1}
                label="Video"
                image={v.id ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : ""}
                className="wall__poster"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Triangles() {
  return (
    <div className="tris" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <svg key={i} className="tris__t" viewBox="0 0 100 100" style={{ "--i": i }}>
          <path d="M50 6 L94 84 L6 84 Z" fill="none" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}

function Worlds() {
  const { go } = useSite();
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const portals = gsap.utils.toArray(".portal");
      portals.forEach((p, i) => {
        const next = portals[i + 1];
        if (!next) return;
        gsap.to(p.querySelector(".portal__inner"), {
          scale: 0.86,
          opacity: 0.25,
          borderRadius: 32,
          ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
      });
      portals.forEach((p) => {
        gsap.from(p.querySelectorAll(".portal__title .split__c"), {
          yPercent: 110,
          duration: 1.4,
          ease: "expo.out",
          stagger: 0.03,
          scrollTrigger: { trigger: p, start: "top 60%" },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  const enter = (to) => (e) => {
    e.preventDefault();
    go(to);
  };
  return (
    <section className="worlds" ref={ref} id="work">
      <div className="worlds__intro">
        <h2 className="h2" data-split-reveal>
          <Split text="Two things I built from nothing." />
        </h2>
        <p className="lede" data-reveal>
          Each one gets its own page. Step inside.
        </p>
      </div>

      <a href="#reel" className="portal portal--reel" onClick={enter("reel")} data-cursor="enter">
        <div className="portal__inner">
          <ReelWall />
          <div className="portal__shade" />
          <div className="portal__content">
            <span className="mono portal__kicker">
              <i className="rec" /> YouTube · Creator
            </span>
            <h3 className="portal__title">
              <Split text="The Reel" />
            </h3>
            <p className="portal__line">The gaming channel I started at 15. Scripted, edited and packaged by me.</p>
            <div className="portal__stats">
              {YT_STATS.filter((s) => s.label !== "subscribers").map((s) => (
                <span key={s.label}>
                  <b>
                    {s.prefix}
                    {s.value}
                    {s.suffix}
                  </b>{" "}
                  {s.label}
                </span>
              ))}
            </div>
            <span className="portal__cta">
              Enter the Reel <Arrow />
            </span>
          </div>
        </div>
      </a>

      <a href="#tribhuj" className="portal portal--tribhuj" onClick={enter("tribhuj")} data-cursor="enter">
        <div className="portal__inner">
          <Triangles />
          <div className="portal__shade" />
          <div className="portal__content">
            <span className="mono portal__kicker">
              <i className="dot" /> Education · Founder
            </span>
            <h3 className="portal__title">
              <Split text="Tribhuj" />
            </h3>
            <p className="portal__line">{TRIBHUJ.intro}</p>
            <div className="portal__stats">
              <span>
                <b>300+</b> students mentored
              </span>
              <span>
                <b>{TRIBHUJ.status}</b> {TRIBHUJ.next.toLowerCase()}
              </span>
            </div>
            <span className="portal__cta">
              Explore Tribhuj <Arrow />
            </span>
          </div>
        </div>
      </a>
    </section>
  );
}

/* ---------------- META AD CAMPAIGN ---------------- */
export function AdCampaign() {
  const ref = useRef(null);
  const a = AD_CAMPAIGN;
  const roas = a.revenue / a.spend;
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(".ad__bar i", {
        scaleX: 0,
        duration: 1.8,
        ease: "expo.inOut",
        stagger: 0.25,
        scrollTrigger: { trigger: ref.current, start: "top 75%", once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <article className="ad" ref={ref} data-reveal>
      <div className="ad__copy">
        <span className="mono ad__kicker">{a.kicker}</span>
        <h3 className="ad__title">{a.title}</h3>
        <p>{a.line}</p>
      </div>
      <div className="ad__figures">
        <div className="ad__roas">
          <Counter value={Math.floor(roas * 10) / 10} decimals={1} suffix="×" className="ad__roas-num" />
          <span>return on ad spend</span>
        </div>
        <div className="ad__bars">
          <div className="ad__row">
            <span className="mono">Ad spend</span>
            <span className="ad__bar ad__bar--spend" style={{ "--w": `${(a.spend / a.revenue) * 100}%` }}>
              <i />
            </span>
            <span className="ad__val">
              {a.currency}
              {a.spend}
              {a.unit}
            </span>
          </div>
          <div className="ad__row">
            <span className="mono">Revenue</span>
            <span className="ad__bar" style={{ "--w": "100%" }}>
              <i />
            </span>
            <span className="ad__val ad__val--big">
              {a.currency}
              {a.revenue}
              {a.unit}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------- PROJECTS with floating preview ---------------- */
function Projects() {
  const [active, setActive] = useState(0);
  const float = useRef(null);
  const strip = useRef(null);
  const list = useRef(null);
  useEffect(() => {
    if (!finePointer || reduced) return;
    const el = float.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
    const rTo = gsap.quickTo(el, "rotate", { duration: 0.9, ease: "power3" });
    let lastX = 0;
    const move = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      rTo(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    };
    const enter = () => gsap.to(el, { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" });
    const leave = () => gsap.to(el, { scale: 0, opacity: 0, duration: 0.4, ease: "expo.out" });
    const l = list.current;
    window.addEventListener("pointermove", move);
    l.addEventListener("pointerenter", enter);
    l.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      l.removeEventListener("pointerenter", enter);
      l.removeEventListener("pointerleave", leave);
    };
  }, []);
  useEffect(() => {
    if (strip.current) gsap.to(strip.current, { yPercent: -100 * active, duration: 0.9, ease: "expo.out" });
  }, [active]);

  return (
    <section className="projects" id="projects">
      <div className="projects__head">
        <h2 className="h2" data-split-reveal>
          <Split text="Things I've built." />
        </h2>
        <p className="lede" data-reveal>
          Apps and websites I designed and built with AI tools. I'm not a software engineer. I just keep going until the thing works.
        </p>
      </div>
      <AdCampaign />
      <ul className="plist" ref={list}>
        {PROJECTS.map((p, i) => {
          const Inner = (
            <>
              <span className="prow__name">{p.name}</span>
              <span className="prow__line">{p.line}</span>
              <span className="prow__meta">
                <span className="mono prow__kind">{p.kind}</span>
                <Status>{p.status}</Status>
                <span className="prow__go">{p.href ? <Arrow dir="upright" size={22} /> : <em className="mono">soon</em>}</span>
              </span>
            </>
          );
          return (
            <li key={p.name} className={`prow ${active === i ? "is-active" : ""}`} onPointerEnter={() => setActive(i)} data-reveal>
              {p.href ? (
                <a className="prow__in" href={p.href} target="_blank" rel="noreferrer" data-cursor="view">
                  {Inner}
                </a>
              ) : (
                <div className="prow__in" data-cursor="soon" tabIndex={0} onFocus={() => setActive(i)}>
                  {Inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="pfloat" ref={float} aria-hidden="true">
        <div className="pfloat__strip" ref={strip}>
          {PROJECTS.map((p) => (
            <Poster key={p.name} hue={p.hue} image={p.image} title={p.name} label="Screenshot to add" className="pfloat__poster" />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- ABOUT ---------------- */
function About() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about__photo",
        { clipPath: "inset(30% 20% 30% 20% round 24px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 16px)",
          ease: "none",
          scrollTrigger: { trigger: ".about__photo", start: "top 90%", end: "top 30%", scrub: true },
        }
      );
      gsap.fromTo(".about__photo .poster", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".about__photo", start: "top bottom", end: "bottom top", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section className="about" ref={ref} id="about">
      <div className="about__photo">
        <Poster image={PROFILE.portrait} hue={70} title="Portrait of you" label="Photo to add" />
      </div>
      <div className="about__copy">
        <h2 className="h2" data-split-reveal>
          <Split text="A bit about me." />
        </h2>
        {ABOUT.map((p, i) => (
          <p key={i} data-reveal>
            {p}
          </p>
        ))}
        <div className="now" data-reveal>
          <div className="now__head">
            <span className="mono">Right now</span>
            <span className="mono now__date">Updated {AS_OF.now}</span>
          </div>
          <ul>
            {NOW.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------- CONTACT ---------------- */
export function Contact() {
  const items = [
    { label: "Email", href: LINKS.email ? `mailto:${LINKS.email}` : "" },
    { label: "LinkedIn", href: LINKS.linkedin },
    { label: "Instagram", href: LINKS.instagram },
    { label: "YouTube", href: LINKS.youtube },
  ];
  return (
    <section className="contact" id="contact">
      <ShaderBg c1="oklch(0.84 0.15 78)" c2="oklch(0.3 0.1 280)" className="contact__shader" />
      <div className="contact__inner">
        <span className="mono" data-reveal>
          Have an idea?
        </span>
        <h2 className="contact__title" data-split-reveal>
          <Split text="Let's build" />
          <br />
          <em className="accent">
            <Split text="something." />
          </em>
        </h2>
        <p className="lede" data-reveal>
          Collaborations, content, teaching or a business idea you want to talk through. I read everything.
        </p>
        <ul className="contact__links" data-reveal>
          {items.map((it) => (
            <li key={it.label}>
              <Magnetic strength={0.3}>
                <ExtLink href={it.href} className="pill">
                  {it.label}
                </ExtLink>
              </Magnetic>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div ref={ref} className="page page--home">
      <Hero />
      <Stats />
      <Marquee words={["Videos", "Classes", "Mock exams", "Campaigns", "Apps", "Websites"]} />
      <Story />
      <Worlds />
      <Projects />
      <section className="statement">
        <ScrollFill text={STATEMENT} />
      </section>
      <About />
      <Contact />
    </div>
  );
}

export { Marquee };
