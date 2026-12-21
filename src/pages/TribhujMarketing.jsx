import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced } from "../lib/motion.js";
import { COMPETITION, FUNNEL, TRIBHUJ_MEDIA } from "../content.js";
import { Split, Poster } from "../components/ui.jsx";
import { Lightbox } from "../components/chrome.jsx";

/* ============================================================
   STANDING START
   Grey clusters are the established senior batches. Scroll, and
   300 dots gather into the Tribhuj triangle one by one.
   ============================================================ */
const TOTAL = 300;

function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

export function StandingStart() {
  const ref = useRef(null);
  const canvas = useRef(null);
  const count = useRef(null);
  const labels = useRef(null);

  useLayoutEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext("2d");
    const r = rand(7);
    const dots = Array.from({ length: TOTAL }, (_, i) => ({
      sx: r(), sy: r(), // scattered start (fractions)
      a: r(), b: r(), // barycentric seed inside the triangle
      t: (i / TOTAL) * 0.82 + r() * 0.06, // when it starts moving
      s: 1.4 + r() * 1.4,
    }));
    const seniors = [0, 1, 2].map((k) => Array.from({ length: 120 + k * 30 }, () => ({ ang: r() * Math.PI * 2, rad: Math.sqrt(r()), s: 1.2 + r() * 1.4 })));
    let W = 0, H = 0, dpr = 1, layout = null, progress = reduced ? 1 : 0;

    const computeLayout = () => {
      const wide = W > H * 1.05;
      const sen = wide
        ? [ [0.13, 0.7, 0.085], [0.3, 0.6, 0.1], [0.38, 0.84, 0.07] ]
        : [ [0.13, 0.44, 0.07], [0.87, 0.48, 0.075], [0.86, 0.88, 0.06] ];
      const tri = wide ? { x: 0.7, y: 0.56, size: 0.36 } : { x: 0.5, y: 0.66, size: 0.62 };
      return { wide, sen, tri };
    };
    const triPoint = (d) => {
      const { tri } = layout;
      const S = tri.size * Math.min(W, H * 1.2);
      const h = S * 0.866;
      const A = [tri.x * W, tri.y * H - (h * 2) / 3];
      const B = [tri.x * W + S / 2, tri.y * H + h / 3];
      const C = [tri.x * W - S / 2, tri.y * H + h / 3];
      let u = d.a, v = d.b;
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      return [A[0] + u * (B[0] - A[0]) + v * (C[0] - A[0]), A[1] + u * (B[1] - A[1]) + v * (C[1] - A[1]), A, B, C];
    };
    const css = getComputedStyle(document.documentElement);
    const col = (v) => css.getPropertyValue(v).trim();
    const emerald = col("--emerald") || "oklch(0.76 0.15 160)";

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const m = Math.min(W, H);
      // seniors
      layout.sen.forEach(([cx, cy, rr], k) => {
        ctx.fillStyle = "rgba(235,232,225,0.28)";
        seniors[k].forEach((d) => {
          const x = cx * W + Math.cos(d.ang) * d.rad * rr * m;
          const y = cy * H + Math.sin(d.ang) * d.rad * rr * m;
          ctx.beginPath();
          ctx.arc(x, y, d.s, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      // triangle outline
      const [, , A, B, C] = triPoint(dots[0]);
      ctx.strokeStyle = emerald;
      ctx.globalAlpha = 0.25 + progress * 0.6;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.lineTo(C[0], C[1]);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
      // tribhuj dots
      let arrived = 0;
      dots.forEach((d) => {
        const q = Math.min(1, Math.max(0, (progress - d.t) / 0.12));
        const e = 1 - Math.pow(1 - q, 3);
        const [tx, ty] = triPoint(d);
        const x = d.sx * W + (tx - d.sx * W) * e;
        const y = d.sy * H + (ty - d.sy * H) * e;
        if (q >= 1) arrived++;
        ctx.fillStyle = q >= 1 ? emerald : `rgba(235,232,225,${0.08 + e * 0.5})`;
        ctx.beginPath();
        ctx.arc(x, y, d.s * (q >= 1 ? 1.15 : 0.9), 0, Math.PI * 2);
        ctx.fill();
      });
      if (count.current) count.current.textContent = progress > 0.985 ? "300+" : String(arrived);
    };

    const placeLabels = () => {
      const el = labels.current;
      if (!el) return;
      const tl = el.querySelector(".ss__label--tribhuj");
      const [, , A] = triPoint(dots[0]);
      tl.style.left = `${(A[0] / W) * 100}%`;
      tl.style.top = `${(A[1] / H) * 100 - 6}%`;
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      layout = computeLayout();
      placeLabels();
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let st;
    if (!reduced) {
      const state = { p: 0 };
      st = ScrollTrigger.create({
        trigger: ref.current,
        start: "top top",
        end: "+=220%",
        pin: true,
        onUpdate: (self) =>
          gsap.to(state, {
            p: self.progress,
            duration: 0.6,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => {
              progress = state.p;
              draw();
            },
          }),
      });
    }
    return () => {
      ro.disconnect();
      st?.kill();
    };
  }, []);

  return (
    <section className="ss" data-clip="Competition" ref={ref}>
      <canvas ref={canvas} className="ss__canvas" aria-hidden="true" />
      <div className="ss__labels" ref={labels} aria-hidden="true">
        <span className="mono ss__label ss__label--tribhuj">{COMPETITION.tribhujLabel}</span>
      </div>
      <div className="ss__copy">
        <span className="mono ss__kicker">The competition</span>
        <h2 className="h2">{COMPETITION.title}</h2>
        <p className="lede">{COMPETITION.intro}</p>
        <div className="ss__legend mono">
          <span>
            <i className="ss__key ss__key--seniors" /> {COMPETITION.seniorsLabel}
          </span>
          <span>
            <i className="ss__key ss__key--tribhuj" /> Students who joined Tribhuj
          </span>
        </div>
      </div>
      <div className="ss__count">
        <span className="counter ss__num" ref={count}>
          {reduced ? "300+" : "0"}
        </span>
        <span>students mentored</span>
      </div>
    </section>
  );
}

/* ============================================================
   THE FUNNEL: pinned, each stage lights up as you scroll
   ============================================================ */
export function Playbook() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const N = FUNNEL.length;
  useLayoutEffect(() => {
    if (reduced) return;
    let last = -1;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top top",
      end: "+=" + N * 70 + "%",
      pin: true,
      snap: { snapTo: Array.from({ length: N }, (_, i) => (i + 0.5) / N), directional: false, duration: { min: 0.2, max: 0.6 }, delay: 0.15, ease: "power2.inOut" },
      onUpdate: (self) => {
        const s = Math.min(N - 1, Math.floor(self.progress * N));
        ref.current.style.setProperty("--fp", self.progress.toFixed(3));
        if (s !== last) {
          last = s;
          setStep(s);
        }
      },
    });
    return () => st.kill();
  }, [N]);

  const H = 104, top = 380, shrink = 56;
  return (
    <>
    <section className="pb" data-clip="Funnel" ref={ref}>
      <div className="pb__head">
        <span className="mono pb__kicker">The funnel I built</span>
        <h2 className="h2">How Tribhuj got noticed.</h2>
      </div>
      <div className="pb__body">
        <div className="pb__visual" aria-hidden="true">
          <svg viewBox={`0 0 400 ${H * N + 40}`} className="pb__svg">
            {FUNNEL.map((f, i) => {
              const w1 = top - i * shrink, w2 = top - (i + 1) * shrink;
              const y = i * H, c = 200, g = 6;
              const pts = `${c - w1 / 2},${y} ${c + w1 / 2},${y} ${c + w2 / 2},${y + H - g} ${c - w2 / 2},${y + H - g}`;
              return (
                <g key={f.stage} className={`pb__layer ${i <= step ? "is-on" : ""} ${i === step ? "is-active" : ""}`}>
                  <polygon points={pts} />
                  <text x={c} y={y + H / 2 + 5} textAnchor="middle">
                    {f.stage}
                  </text>
                </g>
              );
            })}
            <circle cx="200" cy={H * N + 20} r="9" className="pb__drop" />
          </svg>
          <div className="pb__rain">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${(i * 0.37) % 3}s` }} />
            ))}
          </div>
        </div>
        <div className="pb__text">
          <div className="pb__panels">
            {FUNNEL.map((f, i) => (
              <article key={f.stage} className={`pb__panel ${i === step ? "is-on" : ""}`} aria-hidden={i !== step}>
                <span className="mono pb__stage">
                  Stage {i + 1} of {N} · {f.stage}
                </span>
                <h3 className="pb__title">{f.title}</h3>
                <p>{f.body}</p>
                <span className="pb__stat">{f.stat}</span>
              </article>
            ))}
          </div>
          <div className="pb__dots" aria-hidden="true">
            {FUNNEL.map((f, i) => (
              <span key={f.stage} className={i <= step ? "is-on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
    <section className="pb__edgewrap">
      <p className="pb__edge" data-reveal>
        <span className="mono">My edge</span>
        {COMPETITION.edge}
      </p>
    </section>
    </>
  );
}

/* ============================================================
   MEDIA WALL: Tribhuj videos and designs, parallax columns
   ============================================================ */
export function MediaWall() {
  const ref = useRef(null);
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const cols = [[], [], []];
  TRIBHUJ_MEDIA.forEach((m, i) => cols[i % 3].push({ ...m, i }));

  useLayoutEffect(() => {
    if (reduced) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 760px)", () => {
      gsap.utils.toArray(".mwall__col", ref.current).forEach((c, i) => {
        gsap.fromTo(c, { y: [60, -40, 120][i] }, { y: [-60, 40, -120][i], ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, ref);
    mm.add("(min-width: 0px)", () => {
      gsap.utils.toArray(".mtile", ref.current).forEach((t) => {
        gsap.from(t, { clipPath: "inset(100% 0 0 0 round 14px)", duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 92%", once: true } });
      });
    }, ref);
    return () => mm.revert();
  }, []);

  const thumbOf = (m) => (m.type === "video" && m.youtube ? `https://i.ytimg.com/vi/${m.youtube}/hqdefault.jpg` : m.type === "design" ? m.src : "");

  return (
    <section className="mwall" data-clip="Videos & design" ref={ref}>
      <div className="mwall__head">
        <span className="mono mwall__kicker">Made for Tribhuj</span>
        <h2 className="h2" data-split-reveal>
          <Split text="Videos and design work." />
        </h2>
        <p className="lede" data-reveal>
          Promos, posters, social posts and ad creatives. The content that filled the funnel, made by me.
        </p>
      </div>
      <div className="mwall__grid">
        {cols.map((col, ci) => (
          <div className="mwall__col" key={ci}>
            {col.map((m) => (
              <button key={m.i} className="mtile" style={{ "--ratio": m.ratio }} onClick={() => setOpen({ ...m, type: m.type === "design" ? "image" : "video" })} data-cursor={m.type === "video" ? "play" : "view"}>
                <span className="mtile__media">
                  {m.type === "video" && m.src && !m.youtube ? (
                    <video src={m.src} muted loop playsInline autoPlay preload="metadata" />
                  ) : (
                    <Poster image={thumbOf(m)} hue={150 + ((m.i * 23) % 50)} title={m.title} label={m.type === "video" ? "Video to add" : "Design to add"} />
                  )}
                  {m.type === "video" && (
                    <span className="mtile__play" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="18" height="18">
                        <path d="M8 5v14l11-7z" fill="currentColor" />
                      </svg>
                    </span>
                  )}
                </span>
                <span className="mtile__cap">
                  <span className="mono">{m.type}</span>
                  <span>{m.title}</span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <Lightbox item={open} onClose={close} />
    </section>
  );
}
