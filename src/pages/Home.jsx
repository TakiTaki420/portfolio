import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, finePointer, lenis, useSite } from "../lib/motion.js";
import * as motion from "../lib/motion.js";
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
  FORMS,
} from "../content.js";
import { ParticleStory } from "../three/particles.js";
import { sound } from "../lib/sound.js";
import { Arrow, Split, Magnetic, Counter, Poster, ScrollFill, Status, ExtLink, useReveal } from "../components/ui.jsx";

/* ---------------- PARTICLE STAGE: the fixed 3D canvas behind the home page ---------------- */
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);
/* hold each form, then travel to the next */
function plateau(p) {
  if (p < 0.14) return 2;
  if (p < 0.4) return 2 + smooth((p - 0.14) / 0.26);
  if (p < 0.6) return 3;
  if (p < 0.86) return 3 + smooth((p - 0.6) / 0.26);
  return 4;
}
const LAYOUT = {
  wide: [
    { x: 0, y: 0, s: 1 },
    { x: 0.44, y: 0.2, s: 0.95 },
    { x: 0.42, y: 0.02, s: 1.0 },
    { x: 0.42, y: 0.0, s: 1.0 },
    { x: 0.42, y: 0.02, s: 0.92 },
    { x: 0, y: 0, s: 1 },
    { x: 0, y: 0.36, s: 0.92 },
  ],
  narrow: [
    { x: 0, y: 0, s: 1 },
    { x: 0, y: 0.5, s: 0.86 },
    { x: 0, y: 0.42, s: 1.0 },
    { x: 0, y: 0.4, s: 1.05 },
    { x: 0, y: 0.42, s: 1.0 },
    { x: 0, y: 0, s: 1 },
    { x: 0, y: 0.5, s: 0.78 },
  ],
};

function ParticleStage({ formsST, contactRef }) {
  const { booted, introDelay } = useSite();
  const canvas = useRef(null);
  const engine = useRef(null);
  useEffect(() => {
    let dead = false;
    const make = () => {
      if (dead || !canvas.current) return;
      try {
        engine.current = new ParticleStory(canvas.current, {
          reduced,
          mobile: !finePointer || window.innerWidth < 700,
          layout: (i, narrow) => {
            const l = (narrow ? LAYOUT.narrow : LAYOUT.wide)[i];
            // "TAKI." rides along with the contact section, just above its heading
            if (i === 6 && contactRef.current) {
              const vh = window.innerHeight;
              const top = contactRef.current.getBoundingClientRect().top;
              const screenY = top + (narrow ? Math.max(90, vh * 0.16) : vh * 0.3);
              return { ...l, y: 1 - (2 * screenY) / vh };
            }
            return l;
          },
          getTarget: () => {
            const y = window.scrollY, vh = window.innerHeight;
            let m = 0;
            const st = formsST.current;
            if (st) {
              if (y < st.start) m = 2 * clamp01((y - (st.start - vh)) / vh);
              else if (y <= st.end) m = plateau((y - st.start) / Math.max(1, st.end - st.start));
              else m = 4 + clamp01((y - st.end) / (vh * 0.8));
            }
            const c = contactRef.current;
            if (c) {
              const t = clamp01((vh - c.getBoundingClientRect().top) / (vh * 0.7));
              if (t > 0) m = 5 + t;
            }
            return m;
          },
        });
        engine.current.velocity = () => motion.lenis?.velocity || 0;
        if (booted) setTimeout(() => engine.current?.release(), 120);
      } catch (e) {
        canvas.current.style.display = "none";
      }
    };
    // the "TAKI." formation needs the display font before it is drawn
    const fontReady = document.fonts?.load ? document.fonts.load('900 290px "Montserrat"').catch(() => {}) : Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 2500))]).then(make);
    return () => {
      dead = true;
      engine.current?.dispose();
      engine.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!booted || !engine.current) return;
    const id = setTimeout(() => engine.current?.release(), introDelay * 1000 + 100);
    return () => clearTimeout(id);
  }, [booted, introDelay]);
  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}

/* vector stand-ins for the particle forms (phones) */
function FormGlyphs({ step }) {
  return (
    <div className="glyphs" aria-hidden="true">
      <svg viewBox="0 0 200 160" className={`glyph ${step === 0 ? "is-on" : ""}`}>
        <rect x="12" y="20" width="176" height="120" rx="34" pathLength="1" />
        <rect x="26" y="34" width="148" height="92" rx="24" pathLength="1" className="glyph__soft" />
        <path d="M86 56 L126 80 L86 104 Z" pathLength="1" className="glyph__fill" />
      </svg>
      <svg viewBox="0 0 200 160" className={`glyph ${step === 1 ? "is-on" : ""}`}>
        <path d="M100 10 L176 128 L100 150 L24 128 Z" pathLength="1" />
        <path d="M100 10 L100 150" pathLength="1" />
        <path d="M100 10 L70 112 L176 128 M70 112 L24 128" pathLength="1" className="glyph__soft" />
      </svg>
      <svg viewBox="0 0 200 160" className={`glyph ${step === 2 ? "is-on" : ""}`}>
        {[0, 1, 2].flatMap((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={34 + c * 46} y={14 + r * 46} width="38" height="38" rx="10" pathLength="1" className={(r + c) % 2 ? "glyph__soft" : ""} />
          ))
        )}
      </svg>
    </div>
  );
}

/* ---------------- FORMS: one habit, three forms (pinned) ---------------- */
function Forms({ formsST, glyphs }) {
  const { go } = useSite();
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  useLayoutEffect(() => {
    let last = -1;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top top",
      end: "+=300%",
      pin: true,
      snap: reduced ? false : { snapTo: [0, 0.5, 1], directional: false, duration: { min: 0.3, max: 0.9 }, delay: 0.15, ease: "power2.inOut" },
      onUpdate: (self) => {
        ref.current.style.setProperty("--fp", self.progress.toFixed(4));
        const s = self.progress < 0.27 ? 0 : self.progress < 0.73 ? 1 : 2;
        if (s !== last) {
          last = s;
          setStep(s);
        }
      },
    });
    formsST.current = st;
    return () => {
      st.kill();
      formsST.current = null;
    };
  }, [formsST]);
  return (
    <section className="forms" data-clip="Three forms" ref={ref} data-tone={FORMS[step].tone}>
      <div className="forms__head">
        <span className="mono forms__kicker">One habit</span>
        <h2 className="forms__h">Three forms.</h2>
      </div>
      <div className="forms__stack">
        {FORMS.map((f, i) => (
          <article key={f.label} className={`form ${i === step ? "is-on" : ""} ${i < step ? "is-past" : ""}`} aria-hidden={i !== step}>
            <span className="mono form__index">
              {String(i + 1).padStart(2, "0")} / {String(FORMS.length).padStart(2, "0")}
            </span>
            <h3 className="form__label">
              <Split text={f.label} />
            </h3>
            <div className="form__stat">
              <span className="form__value">
                <Split text={f.value} />
              </span>
              <span className="form__unit">{f.unit}</span>
            </div>
            <p className="form__line">{f.line}</p>
            <a
              href={`#${f.to === "home" ? f.section : f.to}`}
              className="form__cta"
              data-cursor="enter"
              tabIndex={i === step ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                go(f.to, f.section);
              }}
            >
              {f.cta} <Arrow />
            </a>
          </article>
        ))}
      </div>
      {glyphs && <FormGlyphs step={step} />}
      <div className="forms__rail" aria-hidden="true">
        <span className="forms__fill" />
        {FORMS.map((f, i) => (
          <span
            key={f.label}
            className={`forms__tick ${i <= step ? "is-on" : ""}`}
            data-pos={i === 0 ? "start" : i === FORMS.length - 1 ? "end" : "mid"}
            style={{ "--at": i / (FORMS.length - 1) }}
          >
            <i />
            <b className="mono">{f.label}</b>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ---------------- HERO: program monitor + title sequence ---------------- */
const CUT_WORDS = [
  { w: "I", v: "a" },
  { w: "BUILD", v: "b" },
  { w: "THINGS", v: "c" },
  { w: "PEOPLE", v: "a" },
  { w: "ACTUALLY", v: "b" },
  { w: "USE.", v: "c" },
];
const thumbMax = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const thumbHq = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/* a rapid-cut montage of real thumbnails, graded like a monitor feed */
function Montage({ onCut }) {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const shots = VIDEOS.filter((v) => v.id);
  useEffect(() => {
    if (reduced || shots.length < 2) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(ref.current);
    const id = setInterval(() => {
      if (!visible || document.hidden) return;
      setI((n) => (n + 1) % shots.length);
    }, 1100);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [shots.length]);
  useEffect(() => {
    onCut?.(shots[i]);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!shots.length) return null;
  return (
    <div className="mont" ref={ref} aria-hidden="true">
      {shots.map((v, k) => (
        <img
          key={v.id}
          src={thumbMax(v.id)}
          alt=""
          className={`mont__shot ${k === i ? "is-on" : ""}`}
          style={{ "--kx": `${((k * 37) % 7) - 3}%`, "--ky": `${((k * 23) % 5) - 2}%` }}
          onError={(e) => {
            if (!e.currentTarget.dataset.fb) {
              e.currentTarget.dataset.fb = "1";
              e.currentTarget.src = thumbHq(v.id);
            }
          }}
          draggable="false"
        />
      ))}
      <span className="mont__grade" />
      <span className="mont__scan" />
    </div>
  );
}

function Hero() {
  const { go, booted, introDelay, firstLoad } = useSite();
  const ref = useRef(null);
  const [shot, setShot] = useState(null);
  const shotNo = shot ? VIDEOS.findIndex((v) => v.id === shot.id) + 1 : 1;
  useLayoutEffect(() => {
    if (!booted || reduced) {
      if (ref.current) ref.current.querySelector(".cuts").style.display = "none";
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: introDelay });
      let at = 0;
      if (firstLoad) {
        // hype-edit title sequence: one word per cut, then a flash frame
        const words = gsap.utils.toArray(".cuts__w");
        gsap.set(".cuts", { display: "grid" });
        words.forEach((w, k) => {
          const d = k === words.length - 1 ? 0.3 : 0.15;
          tl.set(w, { display: "block" }, at)
            .add(() => sound.tick(900 + k * 180), at)
            .fromTo(w, { scale: 1.25 }, { scale: 1, duration: d, ease: "power3.out" }, at)
            .set(w, { display: "none" }, at + d);
          at += d;
        });
        tl.set(".cuts__flash", { opacity: 1 }, at)
          .set(".cuts", { display: "none" }, at + 0.05)
          .to(".cuts__flash", { opacity: 0, duration: 0.35 }, at + 0.05);
        at += 0.05;
      } else gsap.set(".cuts", { display: "none" });
      tl.from(".hero__title .split__c", { yPercent: 120, rotate: 10, duration: 1.4, ease: "expo.out", stagger: 0.02 }, at)
        .from(".mont", { scale: 1.25, filter: "blur(20px)", duration: 1.8, ease: "expo.out" }, at)
        .from("[data-hero]", { y: 40, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.08 }, at + 0.4)
        .from(".hero__rule", { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, at + 0.2);
      gsap.to(".hero__inner", {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".mont", {
        scale: 1.15,
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [booted, introDelay, firstLoad]);

  return (
    <section className="hero" data-clip="Intro" ref={ref}>
      <Montage onCut={setShot} />
      <div className="hero__veil" aria-hidden="true" />
      <div className="hero__inner">
        <div className="hero__top mono" data-hero>
          <span>{PROFILE.name}</span>
          <span className="hero__pgm hide-sm">
            <i className="rec" /> PGM · A{String(shotNo).padStart(3, "0")}
            <span className="hero__pgmtitle" key={shot?.id}>
              {shot?.title || "Creator · Founder · IBA BBA 34"}
            </span>
          </span>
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
            <span>
              Scroll
              <br />
              <span className="hero__hint">or drag the timeline below</span>
            </span>
          </div>
        </div>
      </div>
      <div className="cuts" aria-hidden="true">
        {CUT_WORDS.map((c) => (
          <span key={c.w} className={`cuts__w cuts__w--${c.v}`}>
            {c.w}
          </span>
        ))}
      </div>
      <span className="cuts__flash" aria-hidden="true" />
    </section>
  );
}

/* ---------------- STATS ---------------- */
function Stats() {
  return (
    <section className="stats" data-clip="Numbers">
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
    <section className="story" data-clip="How I got here" ref={ref} id="story">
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
    <section className="worlds" data-clip="Two worlds" ref={ref} id="work">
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
    <article className="ad" ref={ref} data-cut>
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
    <section className="projects" data-clip="Projects" id="projects">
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
            <li key={p.name} className={`prow ${active === i ? "is-active" : ""}`} onPointerEnter={() => setActive(i)} data-cut>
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
    <section className="about" data-clip="About" ref={ref} id="about">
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
        <div className="now" data-cut>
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
export function Contact({ innerRef }) {
  const items = [
    { label: "Email", href: LINKS.email ? `mailto:${LINKS.email}` : "" },
    { label: "LinkedIn", href: LINKS.linkedin },
    { label: "Instagram", href: LINKS.instagram },
    { label: "YouTube", href: LINKS.youtube },
  ];
  return (
    <section className="contact" data-clip="Contact" id="contact" ref={innerRef}>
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
  const formsST = useRef(null);
  const contactRef = useRef(null);
  // the particle cloud is a desktop experience; phones get vector glyphs instead
  const [particlesOn] = useState(() => finePointer && window.innerWidth >= 900 && !reduced);
  useReveal(ref);
  return (
    <div ref={ref} className="page page--home">
      {particlesOn && <ParticleStage formsST={formsST} contactRef={contactRef} />}
      <Hero />
      <Stats />
      <Marquee words={["Videos", "Classes", "Mock exams", "Campaigns", "Apps", "Websites"]} />
      <Forms formsST={formsST} glyphs={!particlesOn} />
      <Story />
      <Worlds />
      <Projects />
      <section className="statement" data-clip="The habit">
        <ScrollFill text={STATEMENT} />
      </section>
      <About />
      <Contact innerRef={contactRef} />
    </div>
  );
}

export { Marquee };
