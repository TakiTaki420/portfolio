import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, lockScroll, scrollTo, useSite } from "../lib/motion.js";
import { LINKS, AS_OF, VIDEOS, YT_STATS, YT_WORKFLOW, YT_LESSON, THUMBNAILS } from "../content.js";
import { Arrow, Split, Magnetic, Counter, Poster, ScrollFill, ExtLink, useReveal } from "../components/ui.jsx";
import { ShaderBg, NextWorld, ProjectsLink, Lightbox } from "../components/chrome.jsx";

const thumb = (id) => (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");
const pad = (n) => String(n).padStart(2, "0");

/* Live REC timecode */
function useTimecode() {
  const [tc, setTc] = useState("00:00:00:00");
  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => {
      const s = (performance.now() - t0) / 1000;
      setTc(`00:${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 24))}`);
    }, 42);
    return () => clearInterval(id);
  }, []);
  return tc;
}

/* ---------------- HERO ---------------- */
function ReelHero() {
  const { booted, introDelay } = useSite();
  const ref = useRef(null);
  const tc = useTimecode();
  useLayoutEffect(() => {
    if (!booted || reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: introDelay });
      tl.from(".vf__corner", { scale: 1.6, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.05 })
        .from(".rhero__title .split__c", { yPercent: 120, filter: "blur(12px)", duration: 1.4, ease: "expo.out", stagger: 0.04 }, 0.1)
        .from("[data-hero]", { y: 30, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.5);
      gsap.to(".rhero__title", {
        scale: 0.7,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
    }, ref);
    return () => ctx.revert();
  }, [booted, introDelay]);
  return (
    <section className="rhero" data-clip="The Reel" ref={ref}>
      <ShaderBg c1="oklch(0.62 0.23 27)" c2="oklch(0.28 0.1 350)" />
      <div className="scanlines" aria-hidden="true" />
      <div className="vf" aria-hidden="true">
        <span className="vf__corner vf__corner--tl" />
        <span className="vf__corner vf__corner--tr" />
        <span className="vf__corner vf__corner--bl" />
        <span className="vf__corner vf__corner--br" />
      </div>
      <div className="rhero__hud mono" data-hero>
        <span>
          <i className="rec" /> REC
        </span>
        <span className="tabnum">{tc}</span>
      </div>
      <div className="rhero__center">
        <span className="mono rhero__kicker" data-hero>
          YouTube · Since age 15
        </span>
        <h1 className="rhero__title">
          <Split text="The Reel" />
        </h1>
        <p className="rhero__lede" data-hero>
          From Brawl Stars videos to documenting the businesses I build. Every idea, script, edit and thumbnail made by me.
        </p>
      </div>
      <div className="rhero__stats" data-hero>
        {YT_STATS.map((s) => (
          <div key={s.label}>
            <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals || 0} className="rhero__num" />
            <span className="mono">{s.label}</span>
          </div>
        ))}
        <span className="mono rhero__asof">Self-reported, as of {AS_OF.youtube}</span>
      </div>
    </section>
  );
}

/* ---------------- THE DRUM: a 3D reel of videos turned by scroll ---------------- */
function Drum({ onOpen }) {
  const sec = useRef(null);
  const drum = useRef(null);
  const head = useRef(null);
  const tcRef = useRef(null);
  const st = useRef(null);
  const [active, setActive] = useState(0);
  const N = VIDEOS.length;
  const step = 360 / N;

  useLayoutEffect(() => {
    const cards = gsap.utils.toArray(".clip", drum.current);
    const state = { rot: 0 };
    let last = -1;
    let radius = 400;

    const layout = () => {
      const w = cards[0].offsetWidth;
      radius = Math.round(w / 2 / Math.tan(Math.PI / N) + w * 0.18);
      cards.forEach((c, i) => {
        c.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
      });
      drum.current.style.setProperty("--r", `${radius}px`);
    };
    const render = () => {
      drum.current.style.transform = `translateZ(${-radius}px) rotateX(-7deg) rotateY(${-state.rot}deg)`;
      cards.forEach((c, i) => {
        const d = ((((i * step - state.rot) % 360) + 540) % 360) - 180;
        const a = Math.abs(d) / 180;
        c.style.opacity = String(1 - a * 0.75);
        c.style.filter = `brightness(${1 - a * 0.75}) saturate(${1 - a * 0.6})`;
      });
      const idx = Math.max(0, Math.min(N - 1, Math.round(state.rot / step)));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
      const p = state.rot / (step * (N - 1));
      if (head.current) head.current.style.left = `${p * 100}%`;
      if (tcRef.current) {
        const s = p * N * 14;
        tcRef.current.textContent = `00:${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 24))}`;
      }
    };
    layout();
    render();
    const ro = new ResizeObserver(() => {
      layout();
      render();
    });
    ro.observe(cards[0]);

    st.current = ScrollTrigger.create({
      trigger: sec.current,
      start: "top top",
      end: () => "+=" + window.innerHeight * N * 0.55,
      pin: true,
      snap: reduced ? false : { snapTo: 1 / (N - 1), duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut", delay: 0.08 },
      onUpdate: (self) => {
        const target = self.progress * step * (N - 1);
        if (reduced) {
          state.rot = target;
          render();
        } else gsap.to(state, { rot: target, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: render });
      },
    });
    return () => {
      ro.disconnect();
      st.current?.kill();
      gsap.killTweensOf(state);
    };
  }, [N, step]);

  const goTo = (i) => {
    const s = st.current;
    if (!s) return;
    scrollTo(s.start + (s.end - s.start) * (i / (N - 1)), { duration: 1.2 });
  };
  const onClip = (i) => (i === active ? onOpen(i) : goTo(i));
  const onKey = (e) => {
    if (e.key === "ArrowRight") goTo(Math.min(N - 1, active + 1));
    if (e.key === "ArrowLeft") goTo(Math.max(0, active - 1));
  };

  return (
    <section className="reel" data-clip="Selected videos" ref={sec} aria-label="Video reel" onKeyDown={onKey}>
      <div className="reel__top">
        <h2 className="h2">
          <Split text="Selected videos" />
        </h2>
        <p className="mono reel__hint">Scroll to turn the reel · Click the front clip to play</p>
      </div>

      <div className="reel__stage">
        <div className="reel__drum" ref={drum}>
          {VIDEOS.map((v, i) => (
            <button
              key={i}
              className={`clip ${i === active ? "is-active" : ""}`}
              onClick={() => onClip(i)}
              data-cursor={i === active ? "play" : "view"}
              aria-label={i === active ? `Play video ${i + 1}${v.title ? `: ${v.title}` : ""}` : `Show clip ${i + 1}`}
              tabIndex={i === active ? 0 : -1}
            >
              <Poster image={thumb(v.id)} hue={18 + ((i * 23) % 40)} index={i + 1} label="Thumbnail to add" className="clip__poster" />
              <span className="clip__play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22">
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="reel__info">
        <div className="reel__now">
          <span className="mono">
            Clip {pad(active + 1)} / {pad(N)}
          </span>
          <span className="reel__title" key={active}>
            {VIDEOS[active].title || `Video ${pad(active + 1)}`}
          </span>
        </div>
        <span className="mono tabnum reel__tc" ref={tcRef}>
          00:00:00:00
        </span>
      </div>

      <div className="tl" role="tablist" aria-label="Clips">
        <div className="tl__track">
          {VIDEOS.map((v, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === active}
              className={`tl__clip ${i === active ? "is-active" : ""}`}
              onClick={() => goTo(i)}
              data-cursor="view"
              style={{ flexGrow: 1 + ((i * 7) % 5) / 5 }}
            >
              <span className="mono">C{pad(i + 1)}</span>
            </button>
          ))}
          <span className="tl__head" ref={head} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/* ---------------- PLAYER MODAL ---------------- */
function Player({ index, onClose }) {
  const ref = useRef(null);
  const v = index != null ? VIDEOS[index] : null;
  useEffect(() => {
    if (index == null) return;
    lockScroll(true);
    const el = ref.current;
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(el.querySelector(".player__box"), { scale: 0.92, y: 30 }, { scale: 1, y: 0, duration: 0.7, ease: "expo.out" });
    el.querySelector(".player__close").focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [index, onClose]);
  if (index == null) return null;
  return (
    <div className="player" ref={ref} role="dialog" aria-modal="true" aria-label={v.title || `Video ${index + 1}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="player__box">
        {v.id ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`}
            title={v.title || `Video ${index + 1}`}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="player__empty">
            <span className="mono">Clip {pad(index + 1)}</span>
            <p>This slot is waiting for a video. Add its YouTube ID in content.js and it will play right here.</p>
          </div>
        )}
      </div>
      <button className="player__close" onClick={onClose} data-cursor="link">
        Close <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}

/* ---------------- THUMBNAIL WALL: zooms out from one to all ---------------- */
function ThumbWall() {
  const ref = useRef(null);
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const CENTER = Math.min(THUMBNAILS.length - 1, THUMBNAILS.length > 8 ? 7 : 1);
  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 760px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ref.current, start: "top top", end: "+=170%", pin: true, scrub: 1 },
      });
      const grid = ref.current.querySelector(".twall__grid");
      const c = grid.children[CENTER];
      gsap.set(grid, { transformOrigin: () => `${c.offsetLeft + c.offsetWidth / 2}px ${c.offsetTop + c.offsetHeight / 2}px` });
      tl.fromTo(grid, { scale: 3.4 }, { scale: 1, ease: "power2.inOut", duration: 1 }, 0)
        .fromTo(".twall__item:not(.is-center)", { opacity: 0.1 }, { opacity: 1, ease: "power1.in", duration: 0.8 }, 0.1)
        .fromTo(".twall__copy", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);
    }, ref);
    mm.add("(max-width: 759px)", () => {
      gsap.utils.toArray(".twall__item", ref.current).forEach((t) =>
        gsap.from(t, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 94%", once: true } })
      );
    }, ref);
    return () => mm.revert();
  }, []);
  const srcOf = (t, i) => t.src || thumb(t.youtube) || thumb(VIDEOS[i]?.id);
  return (
    <section className="twall" data-clip="Thumbnails" ref={ref}>
      <div className="twall__copy">
        <span className="mono twall__kicker">Packaging</span>
        <h2 className="h2">Thumbnails I designed.</h2>
        <p className="lede">The thumbnail decides whether anyone clicks. I designed every one of these myself.</p>
      </div>
      <div className="twall__stage">
        <div className="twall__grid">
          {THUMBNAILS.map((t, i) => {
            const src = srcOf(t, i);
            return (
              <button
                key={i}
                className={`twall__item ${i === CENTER ? "is-center" : ""}`}
                onClick={() => setOpen({ type: "image", src, title: t.title || `Thumbnail ${i + 1}` })}
                data-cursor="view"
                aria-label={t.title || `Thumbnail ${i + 1}`}
              >
                <Poster image={src} hue={10 + ((i * 29) % 60)} index={i + 1} label="Thumbnail to add" title={t.title} />
              </button>
            );
          })}
        </div>
      </div>
      <Lightbox item={open} onClose={close} />
    </section>
  );
}

/* ---------------- NLE: workflow as an editing timeline ---------------- */
function Workflow() {
  const ref = useRef(null);
  const head = useRef(null);
  const [step, setStep] = useState(0);
  const bars = useRef(Array.from({ length: 120 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 0.75));
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 0px)", () => {
      let last = -1;
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top top",
        end: "+=220%",
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          if (head.current) head.current.style.left = `${p * 100}%`;
          const s = Math.min(YT_WORKFLOW.length - 1, Math.floor(p * YT_WORKFLOW.length));
          if (s !== last) {
            last = s;
            setStep(s);
          }
        },
      });
    }, ref);
    return () => mm.revert();
  }, []);
  return (
    <section className="nle" data-clip="Workflow" ref={ref}>
      <div className="nle__copy">
        <span className="mono nle__kicker">How a video gets made</span>
        <div className="nle__steps">
          {YT_WORKFLOW.map((w, i) => (
            <div className={`nle__step ${i === step ? "is-on" : ""}`} key={w.track} aria-hidden={i !== step}>
              <h3 className="nle__title">{w.title}</h3>
              <p>{w.body}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="nle__editor" aria-hidden="true" data-cut>
        <div className="nle__ruler">
          {Array.from({ length: 25 }, (_, i) => (
            <span key={i} className="mono">
              {i % 4 === 0 ? `00:${pad(i)}` : ""}
            </span>
          ))}
        </div>
        <div className="nle__tracks">
          <div className="nle__track">
            <span className="nle__label mono">V2</span>
            <div className="nle__lane">
              {YT_WORKFLOW.map((w, i) => (
                <span key={i} className={`nle__fx ${i <= step ? "is-on" : ""}`} style={{ left: `${i * 25 + 8}%`, width: "9%" }} />
              ))}
            </div>
          </div>
          <div className="nle__track">
            <span className="nle__label mono">V1</span>
            <div className="nle__lane">
              {YT_WORKFLOW.map((w, i) => (
                <span key={w.track} className={`nle__clip ${i === step ? "is-on" : ""} ${i < step ? "is-done" : ""}`} style={{ left: `${i * 25}%` }}>
                  <span className="mono">{w.track}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="nle__track">
            <span className="nle__label mono">A1</span>
            <div className="nle__lane nle__wave">
              {bars.current.map((h, i) => (
                <i key={i} style={{ height: `${h * 100}%` }} />
              ))}
            </div>
          </div>
          <span className="nle__head" ref={head} />
        </div>
      </div>
    </section>
  );
}

export default function Reel() {
  const ref = useRef(null);
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  useReveal(ref);
  return (
    <div ref={ref} className="page page--reel">
      <ReelHero />
      <Drum onOpen={setOpen} />
      <ThumbWall />
      <Workflow />
      <section className="statement" data-clip="The lesson">
        <span className="mono statement__kicker" data-reveal>
          What it taught me
        </span>
        <ScrollFill text={YT_LESSON} />
        <div className="statement__cta" data-reveal>
          <Magnetic>
            <ExtLink href={LINKS.youtube} className="pill">
              Visit the channel
            </ExtLink>
          </Magnetic>
        </div>
      </section>
      <NextWorld to="tribhuj" kicker="Next world" line="The admission-prep programme I built after cracking IBA." />
      <ProjectsLink />
      <Player index={open} onClose={close} />
    </div>
  );
}
