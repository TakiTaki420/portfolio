import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, finePointer, useSite } from "../lib/motion.js";
import { TRIBHUJ, EVENTS, PROJECTS, TRIBHUJ_BUILT, TRIBHUJ_LESSON } from "../content.js";
import { StandingStart, Playbook, MediaWall } from "./TribhujMarketing.jsx";
import { AdCampaign } from "./Home.jsx";
import { Arrow, Split, Magnetic, Counter, Poster, ScrollFill, Status, ExtLink, useReveal } from "../components/ui.jsx";
import { ShaderBg, NextWorld, ProjectsLink } from "../components/chrome.jsx";

/* ---------------- a CSS 3D square pyramid ---------------- */
function Pyramid({ innerRef, className = "" }) {
  const edge = (
    <svg className="pyr__edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M50 0.8 L99.4 99.4 L0.6 99.4 Z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
  return (
    <div className={`pyr ${className}`} aria-hidden="true">
      <div className="pyr__body" ref={innerRef}>
        {[0, 1, 2, 3].map((i) => (
          <div className="pyr__face" style={{ "--i": i }} key={i}>
            {edge}
          </div>
        ))}
        <div className="pyr__base" />
        <div className="pyr__glow" />
      </div>
    </div>
  );
}

/* ---------------- HERO ---------------- */
function TriHero() {
  const { booted, introDelay } = useSite();
  const ref = useRef(null);
  const body = useRef(null);
  useLayoutEffect(() => {
    if (!booted) return;
    const ctx = gsap.context(() => {
      if (!reduced) {
        const tl = gsap.timeline({ delay: introDelay });
        tl.from(".thero__title .split__c", { yPercent: 120, duration: 1.5, ease: "expo.out", stagger: 0.04 })
          .from(".thero .pyr", { scale: 0.3, opacity: 0, y: 120, duration: 2.2, ease: "expo.out" }, 0)
          .from("[data-hero]", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.5);
        gsap.to(body.current, { "--spin": 360, duration: 24, ease: "none", repeat: -1 });
        gsap.to(".thero .pyr", {
          yPercent: 40,
          scale: 0.7,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, ref);
    let off = () => {};
    if (finePointer && !reduced) {
      const rx = gsap.quickTo(body.current, "--tx", { duration: 1.2, ease: "power3" });
      const ry = gsap.quickTo(body.current, "--ty", { duration: 1.2, ease: "power3" });
      const move = (e) => {
        rx((e.clientY / window.innerHeight - 0.5) * -24);
        ry((e.clientX / window.innerWidth - 0.5) * 40);
      };
      window.addEventListener("pointermove", move);
      off = () => window.removeEventListener("pointermove", move);
    }
    return () => {
      ctx.revert();
      off();
    };
  }, [booted, introDelay]);

  return (
    <section className="thero" data-clip="Tribhuj" ref={ref}>
      <ShaderBg c1="oklch(0.72 0.15 160)" c2="oklch(0.3 0.08 200)" />
      <div className="thero__grid" aria-hidden="true" />
      <Pyramid className="pyr--hero" innerRef={body} />
      <div className="thero__content">
        <div className="thero__meta" data-hero>
          <Status>{TRIBHUJ.status}</Status>
          <span className="mono">{TRIBHUJ.next}</span>
        </div>
        <h1 className="thero__title">
          <Split text="Tribhuj" />
        </h1>
        <p className="thero__bn" data-hero>
          <span lang="bn">ত্রিভুজ</span>
          <span className="mono">Bangla for “triangle”</span>
        </p>
        <p className="thero__lede" data-hero>
          {TRIBHUJ.intro}
        </p>
      </div>
    </section>
  );
}

/* ---------------- EVENTS: tickets dealt from a stack ---------------- */
function Events() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const grid = ref.current.querySelector(".ev__grid");
      const tix = gsap.utils.toArray(".ticket", ref.current);
      const offset = (t) => {
        const g = grid.getBoundingClientRect();
        const r = t.getBoundingClientRect();
        return { x: g.left + g.width / 2 - (r.left + r.width / 2), y: g.top + g.height / 2 - (r.top + r.height / 2) };
      };
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
      });
      tix.forEach((t, i) => {
        tl.from(
          t,
          {
            x: () => offset(t).x - gsap.getProperty(t, "x"),
            y: () => offset(t).y - gsap.getProperty(t, "y") - i * 6,
            rotate: (i - 2) * 5,
            scale: 0.9,
            ease: "power3.inOut",
            duration: 1,
          },
          i * 0.12
        );
      });
    });
    mm.add("(max-width: 899px)", () => {
      gsap.utils.toArray(".ticket", ref.current).forEach((t) =>
        gsap.from(t, { y: 50, opacity: 0, rotate: -2, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 92%", once: true } })
      );
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="ev" data-clip="Events" ref={ref}>
      <div className="ev__sticky">
        <div className="ev__head">
          <span className="mono ev__kicker">For the aspirants</span>
          <h2 className="h2">What I did for the students.</h2>
          <p className="lede">Free sessions, mocks, a quiz competition and masterclasses. Events I planned, promoted and hosted myself.</p>
        </div>
        <div className="ev__grid">
          {EVENTS.map((e, i) => (
            <article className="ticket" key={e.title} style={{ zIndex: EVENTS.length - i }}>
              <div className="ticket__stub">
                <span className="ticket__num">
                  {e.big ?? e.count}
                  {e.suffix && <span className="ticket__suffix">{e.suffix}</span>}
                </span>
                <span className="mono">{e.unit}</span>
              </div>
              <div className="ticket__main">
                <span className="mono ticket__tag">{e.tag}</span>
                <h3 className="ticket__title">{e.title}</h3>
                <p>{e.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- NUMBERS ---------------- */
function Numbers() {
  return (
    <section className="tnums" data-clip="Growth">
      {TRIBHUJ.stats.map((s, i) => (
        <div className="tnums__item" key={s.label} data-reveal data-delay={i * 0.12}>
          <Counter value={s.value} suffix={s.suffix} decimals={s.decimals || 0} className="tnums__num" />
          <span className="tnums__label">{s.label}</span>
        </div>
      ))}
      <span className="mono tnums__note" data-reveal>
        {TRIBHUJ.statsNote}
      </span>
    </section>
  );
}

/* ---------------- BUILT FOR TRIBHUJ: tilt cards ---------------- */
function TiltCard({ p }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!finePointer || reduced) return;
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.6, ease: "power3" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * 14);
      ry(x * 14);
      el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  const Tag = p.href ? "a" : "div";
  return (
    <Tag
      ref={ref}
      className="tcard"
      {...(p.href ? { href: p.href, target: "_blank", rel: "noreferrer", "data-cursor": "view" } : { "data-cursor": "soon" })}
    >
      <Poster hue={p.hue} image={p.image} title={p.name} label="Screenshot to add" className="tcard__poster" />
      <span className="tcard__glare" aria-hidden="true" />
      <span className="tcard__body">
        <span className="tcard__row">
          <span className="tcard__name">{p.name}</span>
          <Status>{p.status}</Status>
        </span>
        <span className="tcard__line">{p.line}</span>
        <span className="tcard__go mono">{p.href ? <>Open <Arrow dir="upright" size={12} /></> : "Link soon"}</span>
      </span>
    </Tag>
  );
}

function Built() {
  const items = PROJECTS.filter((p) => TRIBHUJ_BUILT.includes(p.name));
  return (
    <section className="built" data-clip="Software">
      <div className="built__head">
        <h2 className="h2" data-split-reveal>
          <Split text="Software I built for it." />
        </h2>
        <div className="built__aside" data-reveal>
          <p className="lede">When the class needed a tool, I made one.</p>
          <ProjectsLink inline />
        </div>
      </div>
      <div className="built__grid">
        {items.map((p, i) => (
          <div key={p.name} data-cut className="built__cell">
            <TiltCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Tribhuj() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div ref={ref} className="page page--tribhuj">
      <TriHero />
      <StandingStart />
      <Playbook />
      <Numbers />
      <section className="tad" data-clip="Ad results">
        <AdCampaign />
      </section>
      <Events />
      <MediaWall />
      <Built />
      <section className="statement" data-clip="The lesson">
        <span className="mono statement__kicker" data-reveal>
          What it taught me
        </span>
        <ScrollFill text={TRIBHUJ_LESSON} />
        <div className="statement__cta" data-reveal>
          <Magnetic>
            <ExtLink href={TRIBHUJ.instagram} className="pill">
              Tribhuj on Instagram
            </ExtLink>
          </Magnetic>
        </div>
      </section>
      <NextWorld to="reel" kicker="Next world" line="Five years of making videos people actually watched." />
      <ProjectsLink />
    </div>
  );
}
