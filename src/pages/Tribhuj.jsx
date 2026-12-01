import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, finePointer, useSite } from "../lib/motion.js";
import { TRIBHUJ, METHOD, PAPERS, FUNNEL, PROJECTS, TRIBHUJ_BUILT, TRIBHUJ_LESSON, AD_CAMPAIGN } from "../content.js";
import { Arrow, Split, Magnetic, Counter, Poster, ScrollFill, Status, ExtLink, useReveal } from "../components/ui.jsx";
import { ShaderBg, NextWorld, ProjectsLink } from "../components/chrome.jsx";

/* ---------------- a CSS 3D triangular prism ---------------- */
function Prism({ faces, className = "", innerRef }) {
  return (
    <div className={`prism ${className}`} aria-hidden={!faces[0]?.title}>
      <div className="prism__body" ref={innerRef}>
        {faces.map((f, i) => (
          <div className="prism__face" style={{ "--i": i }} key={i}>
            {f.content}
          </div>
        ))}
        <div className="prism__cap prism__cap--top" />
        <div className="prism__cap prism__cap--bottom" />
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
          .from(".thero .prism", { scale: 0.4, opacity: 0, rotateX: 60, duration: 2, ease: "expo.out" }, 0)
          .from("[data-hero]", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.5);
        gsap.to(body.current, { "--spin": 360, duration: 24, ease: "none", repeat: -1 });
        gsap.to(".thero .prism", {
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

  const faceArt = (word) => ({
    content: (
      <span className="prism__art">
        <span className="mono">IBA admission prep</span>
        <b>{word}</b>
      </span>
    ),
  });

  return (
    <section className="thero" ref={ref}>
      <ShaderBg c1="oklch(0.72 0.15 160)" c2="oklch(0.3 0.08 200)" />
      <div className="thero__grid" aria-hidden="true" />
      <Prism className="prism--hero" faces={[faceArt("Learn"), faceArt("Practise"), faceArt("Perform")]} innerRef={body} />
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

/* ---------------- METHOD: the prism turns with scroll ---------------- */
function Method() {
  const ref = useRef(null);
  const body = useRef(null);
  const [face, setFace] = useState(0);
  useLayoutEffect(() => {
    let last = -1;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top top",
      end: "+=" + METHOD.length * 80 + "%",
      pin: true,
      scrub: reduced ? false : 1,
      snap: reduced ? false : { snapTo: 1 / (METHOD.length - 1), duration: { min: 0.3, max: 0.8 }, ease: "power2.inOut" },
      onUpdate: (self) => {
        const p = self.progress;
        const rot = p * 120 * (METHOD.length - 1);
        if (reduced) body.current.style.setProperty("--spin", -rot);
        else gsap.to(body.current, { "--spin": -rot, duration: 0.8, ease: "power3.out", overwrite: true });
        const f = Math.round(p * (METHOD.length - 1));
        if (f !== last) {
          last = f;
          setFace(f);
        }
      },
    });
    return () => st.kill();
  }, []);
  return (
    <section className="method" ref={ref}>
      <div className="method__copy">
        <span className="mono method__kicker">Three sides of the programme</span>
        <div className="method__dots" aria-hidden="true">
          {METHOD.map((m, i) => (
            <span key={m.face} className={i === face ? "is-on" : ""}>
              {m.face}
            </span>
          ))}
        </div>
        <div className="method__stack">
          {METHOD.map((m, i) => (
            <div key={m.face} className={`method__panel ${i === face ? "is-on" : ""}`} aria-hidden={i !== face}>
              <h2 className="method__title">{m.title}</h2>
              <ul>
                {m.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <Prism
        className="prism--method"
        innerRef={body}
        faces={METHOD.map((m) => ({
          title: m.face,
          content: (
            <span className="prism__art prism__art--method">
              <b>{m.face}</b>
            </span>
          ),
        }))}
      />
    </section>
  );
}

/* ---------------- PAPERS: a stack that fans out ---------------- */
function Papers() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add(
      { wide: "(min-width: 760px)", narrow: "(max-width: 759px)" },
      (c) => {
        const papers = gsap.utils.toArray(".paper", ref.current);
        const n = papers.length;
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: 1 },
        });
        papers.forEach((p, i) => {
          const o = i - (n - 1) / 2;
          gsap.set(p, { x: 0, y: -i * 8, rotate: o * 4, zIndex: n - i });
          tl.to(
            p,
            c.conditions.wide
              ? { x: () => o * p.offsetWidth * 1.08, y: Math.abs(o) * 30, rotate: o * 5, ease: "power2.inOut" }
              : { x: () => o * p.offsetWidth * 0.28, y: Math.abs(o) * 20 - 10, rotate: o * 9, ease: "power2.inOut" },
            0
          );
        });
        tl.from(".papers__title .split__c", { yPercent: 110, stagger: 0.02, ease: "expo.out" }, 0);
      }
    );
    return () => mm.revert();
  }, []);
  return (
    <section className="papers" ref={ref}>
      <div className="papers__sticky">
        <div className="papers__head">
          <h2 className="h2 papers__title">
            <Split text="The material." />
          </h2>
          <p className="lede">Lessons, practice sets, vocab sheets and mock papers. I wrote all of it.</p>
        </div>
        <div className="papers__deck">
          {PAPERS.map((p, i) => (
            <article className="paper" key={p.subject}>
              {p.image ? (
                <img src={p.image} alt={`${p.subject} sample`} />
              ) : (
                <>
                  <header className="paper__head">
                    <span className="paper__brand">△ TRIBHUJ</span>
                    <span className="mono">IBA BBA · Mock</span>
                  </header>
                  <h3 className="paper__subject">{p.subject}</h3>
                  <div className="paper__lines" aria-hidden="true">
                    {Array.from({ length: 9 }, (_, k) => (
                      <i key={k} style={{ width: `${55 + ((k * 37 + i * 11) % 45)}%` }} />
                    ))}
                  </div>
                  <span className="paper__stamp mono">Sample to add</span>
                </>
              )}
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
    <section className="tnums">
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

/* ---------------- FUNNEL: how students found it ---------------- */
function Funnel() {
  const ref = useRef(null);
  const [on, setOn] = useState(reduced ? FUNNEL.length : 0);
  useLayoutEffect(() => {
    if (reduced) return;
    let last = -1;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 70%",
      end: "bottom 50%",
      scrub: true,
      onUpdate: (self) => {
        ref.current.style.setProperty("--p", self.progress.toFixed(3));
        const n = Math.floor(self.progress * (FUNNEL.length - 1) + 0.15) + 1;
        if (n !== last) {
          last = n;
          setOn(n);
        }
      },
    });
    return () => st.kill();
  }, []);
  return (
    <section className="funnel" ref={ref} style={{ "--p": reduced ? 1 : 0 }}>
      <div className="funnel__head">
        <h2 className="h2" data-split-reveal>
          <Split text="Filling the room." />
        </h2>
        <p className="lede" data-reveal>
          I built the brand and the funnel myself: the content, the offers, the copy, the lead forms and the Meta ad targeting.
        </p>
      </div>
      <ol className="funnel__steps">
        <span className="funnel__line" aria-hidden="true">
          <i />
        </span>
        {FUNNEL.map((f, i) => (
          <li key={f.step} className={`funnel__step ${i < on ? "is-on" : ""}`}>
            <span className="funnel__node" aria-hidden="true" />
            <h3>{f.step}</h3>
            <p>{f.body}</p>
          </li>
        ))}
      </ol>
      <div className="funnel__ad" data-reveal>
        <span className="mono">Meta ads for the IBA masterclasses</span>
        <p>
          <b>
            {AD_CAMPAIGN.currency}
            {AD_CAMPAIGN.spend}
            {AD_CAMPAIGN.unit}
          </b>{" "}
          spent,{" "}
          <b className="accent">
            {AD_CAMPAIGN.currency}
            {AD_CAMPAIGN.revenue}
            {AD_CAMPAIGN.unit}
          </b>{" "}
          back in enrolments.
        </p>
      </div>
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
    <section className="built">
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
          <div key={p.name} data-reveal data-delay={i * 0.1} className="built__cell">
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
      <Method />
      <Papers />
      <Numbers />
      <Funnel />
      <Built />
      <section className="statement">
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
