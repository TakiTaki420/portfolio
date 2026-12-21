import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { gsap, reduced, finePointer, lockScroll, useSite, scrollTo } from "../lib/motion.js";
import { PROFILE } from "../content.js";
import { Arrow, Magnetic, Split } from "./ui.jsx";
import { sound } from "../lib/sound.js";

export const WORLDS = {
  home: { label: "Home", title: "Taki", accent: "oklch(0.84 0.15 78)" },
  reel: { label: "The Reel", title: "The Reel", accent: "oklch(0.64 0.23 27)" },
  tribhuj: { label: "Tribhuj", title: "Tribhuj", accent: "oklch(0.76 0.15 160)" },
};

/* ============================================================
   CURSOR: dot + trailing ring that grows and labels targets
   ============================================================ */
export function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);
  useEffect(() => {
    if (!finePointer) return;
    document.documentElement.classList.add("has-cursor");
    gsap.set([dot.current, ring.current], { xPercent: -50, yPercent: -50 });
    const xd = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const yd = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const xr = gsap.quickTo(ring.current, "x", { duration: 0.5, ease: "power3" });
    const yr = gsap.quickTo(ring.current, "y", { duration: 0.5, ease: "power3" });
    const names = { play: "Play", view: "View", enter: "Enter", drag: "Scrub", soon: "Soon", open: "Open" };
    const move = (e) => {
      xd(e.clientX);
      yd(e.clientY);
      xr(e.clientX);
      yr(e.clientY);
    };
    const over = (e) => {
      const t = e.target.closest("[data-cursor], a, button");
      const kind = t ? t.dataset.cursor || "link" : "";
      ring.current.dataset.state = kind;
      label.current.textContent = names[kind] || "";
    };
    const down = () => ring.current.classList.add("is-down");
    const up = () => ring.current.classList.remove("is-down");
    const leave = () => gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.2 });
    const enter = () => gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.2 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    document.documentElement.addEventListener("pointerenter", enter);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.removeEventListener("pointerenter", enter);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  if (!finePointer) return null;
  return (
    <>
      <div className="cursor-ring" ref={ring} aria-hidden="true">
        <span ref={label} className="cursor-ring__label" />
      </div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  );
}

/* ============================================================
   PRELOADER: the portfolio "renders" like a video export,
   then switches off like an old monitor
   ============================================================ */
const FRAMES = 1440;
export function Preloader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);
  const frame = useRef(null);
  const status = useRef(null);
  useEffect(() => {
    if (reduced) {
      onDone();
      return;
    }
    lockScroll(true);
    const obj = { v: 0 };
    const cells = root.current.querySelectorAll(".pre__cell");
    const tl = gsap.timeline({
      onComplete: () => {
        lockScroll(false);
        onDone();
      },
    });
    tl.from(".pre__name .split__c", { yPercent: 120, duration: 1, ease: "expo.out", stagger: 0.05 }, 0)
      .from(".pre__top, .pre__file, .pre__foot, .pre__strip", { opacity: 0, y: 12, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.1)
      .to(
        obj,
        {
          v: 100,
          duration: 2,
          ease: "power2.inOut",
          onUpdate: () => {
            const v = obj.v;
            num.current.textContent = Math.round(v);
            frame.current.textContent = String(Math.round((v / 100) * FRAMES)).padStart(4, "0");
            const lit = Math.round((v / 100) * cells.length);
            cells.forEach((c, i) => c.classList.toggle("is-on", i < lit));
          },
        },
        0.2
      )
      .to(".pre__bar i", { scaleX: 1, duration: 2, ease: "power2.inOut" }, 0.2)
      .add(() => {
        status.current.textContent = "Export complete";
        root.current.classList.add("is-done");
      }, 2.25)
      .to(".pre__flash", { opacity: 1, duration: 0.05 }, 2.55)
      .to(".pre__flash", { opacity: 0, duration: 0.3 }, 2.62)
      .to(root.current, { scaleY: 0.004, duration: 0.28, ease: "power4.in" }, 2.62)
      .to(root.current, { scaleX: 0, opacity: 0, duration: 0.22, ease: "power3.in" }, 2.92)
      .set(root.current, { display: "none" });
    return () => tl.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (reduced) return null;
  return (
    <div className="pre" ref={root} aria-hidden="true">
      <div className="pre__top mono">
        <span>
          <i className="rec" /> Export
        </span>
        <span>H.264 · 1080p · 24 fps</span>
      </div>
      <div className="pre__center">
        <span className="pre__file mono">TAKI_PORTFOLIO_FINAL_v7.mp4</span>
        <div className="pre__name">
          {[..."TAKI"].map((c, i) => (
            <span className="split__w" key={i}>
              <span className="split__c">{c}</span>
            </span>
          ))}
          <span className="split__w">
            <span className="split__c pre__dot">.</span>
          </span>
        </div>
        <div className="pre__strip">
          {Array.from({ length: 24 }, (_, i) => (
            <i className="pre__cell" key={i} />
          ))}
        </div>
      </div>
      <div className="pre__foot mono">
        <span ref={status}>Rendering</span>
        <span>
          Frame <b ref={frame}>0000</b> / {FRAMES}
        </span>
        <div className="pre__bar">
          <i />
        </div>
        <span className="pre__count">
          <span ref={num}>0</span>%
        </span>
      </div>
      <div className="pre__flash" />
    </div>
  );
}

/* ============================================================
   PAGE TRANSITION: whip-pan in, clapperboard snaps shut on a
   flash frame, whip-pan out onto the next scene
   ============================================================ */
const SCENES = { home: "01", reel: "02", tribhuj: "03" };
export const Transition = forwardRef(function Transition(_, ref) {
  const root = useRef(null);
  const panel = useRef(null);
  const take = useRef(0);
  const [slate, setSlate] = useState({ title: "", scene: "01", take: "01" });
  useImperativeHandle(ref, () => ({
    run(world, swap) {
      return new Promise((resolve) => {
        const w = WORLDS[world];
        take.current += 1;
        setSlate({ title: w.title, scene: SCENES[world], take: String(take.current).padStart(2, "0") });
        root.current.style.setProperty("--t-accent", w.accent);
        if (reduced) {
          swap();
          resolve();
          return;
        }
        lockScroll(true);
        sound.whoosh(0.5);
        const tl = gsap.timeline({
          onComplete: () => {
            lockScroll(false);
            gsap.set(root.current, { visibility: "hidden" });
            resolve();
          },
        });
        tl.set(root.current, { visibility: "visible" })
          .fromTo(panel.current, { xPercent: 105, skewX: -14, filter: "blur(18px)" }, { xPercent: 0, skewX: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0)
          .fromTo(".slate", { y: 60, rotate: -4, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, duration: 0.5, ease: "expo.out" }, 0.18)
          .fromTo(".slate__stick--top", { rotate: -32 }, { rotate: 0, duration: 0.17, ease: "power4.in" }, 0.62)
          .add(() => sound.clap(), 0.78)
          .fromTo(".tr__flash", { opacity: 0.9 }, { opacity: 0, duration: 0.28, ease: "power2.out" }, 0.79)
          .fromTo(".slate", { x: -6 }, { x: 0, duration: 0.3, ease: "elastic.out(1, 0.3)" }, 0.79)
          .add(() => swap(), 0.95)
          .add(() => sound.whoosh(0.45), 1.12)
          .to(panel.current, { xPercent: -105, skewX: 14, filter: "blur(18px)", duration: 0.55, ease: "expo.in" }, 1.15);
      });
    },
  }));
  return (
    <div className="tr" ref={root} aria-hidden="true">
      <div className="tr__panel" ref={panel}>
        <div className="slate">
          <div className="slate__sticks">
            <div className="slate__stick slate__stick--top" />
            <div className="slate__stick slate__stick--bottom" />
          </div>
          <div className="slate__body">
            <div className="slate__row">
              <span>Prod.</span>
              <b>Taki</b>
            </div>
            <div className="slate__title">{slate.title}</div>
            <div className="slate__grid">
              <div>
                <span>Scene</span>
                <b>{slate.scene}</b>
              </div>
              <div>
                <span>Take</span>
                <b>{slate.take}</b>
              </div>
              <div>
                <span>Roll</span>
                <b>A{slate.scene}</b>
              </div>
            </div>
            <div className="slate__row slate__row--foot">
              <span>Dir. Abid Rad Taki</span>
              <span>Dhaka</span>
            </div>
          </div>
        </div>
      </div>
      <div className="tr__flash" />
    </div>
  );
});

/* ============================================================
   WEBGL BACKGROUND: domain-warped noise that follows the pointer
   ============================================================ */
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform vec3 c1; uniform vec3 c2; uniform float fade;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r; float ar=r.x/r.y;
 vec2 p=uv*vec2(ar,1.)*1.8;
 vec2 d=(uv-m)*vec2(ar,1.); float md=exp(-dot(d,d)*5.);
 vec2 q=vec2(fbm(p+t*.04),fbm(p+vec2(5.2,1.3)-t*.035));
 vec2 rr=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.05+md*.8),fbm(p+3.*q+vec2(8.3,2.8)-t*.04));
 float f=fbm(p+3.5*rr);
 vec3 col=vec3(.03,.03,.04);
 col=mix(col,c2,clamp(f*f*1.6,0.,1.)*.55);
 col=mix(col,c1,clamp(pow(length(rr)*.9,3.)*.75+md*.18,0.,1.));
 float v=1.-smoothstep(.2,1.05,length((uv-vec2(.5,.45))*vec2(ar*.75,1.)));
 col*=.35+.65*v;
 col*=fade;
 gl_FragColor=vec4(col,1.);
}`;
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

function hexOrOklchToRgb(cssColor) {
  const c = document.createElement("canvas").getContext("2d");
  c.fillStyle = cssColor;
  c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

export function ShaderBg({ c1 = "oklch(0.84 0.15 78)", c2 = "oklch(0.35 0.12 300)", className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const uR = U("r"), uT = U("t"), uM = U("m"), uC1 = U("c1"), uC2 = U("c2"), uF = U("fade");
    gl.uniform3fv(uC1, hexOrOklchToRgb(c1));
    gl.uniform3fv(uC2, hexOrOklchToRgb(c2));

    const mouse = { x: 0.7, y: 0.6, tx: 0.7, ty: 0.6 };
    const scale = 0.5;
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * scale));
      canvas.height = Math.max(1, Math.floor(h * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uR, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", onMove);

    let visible = true, raf = 0, start = performance.now(), fade = 0;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);
    function frame(now) {
      raf = 0;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      fade = Math.min(1, fade + 0.02);
      gl.uniform1f(uT, reduced ? 10 : (now - start) / 1000);
      gl.uniform2f(uM, mouse.x, mouse.y);
      gl.uniform1f(uF, reduced ? 1 : fade);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [c1, c2]);
  return <canvas ref={ref} className={`shader ${className}`} aria-hidden="true" />;
}

/* ============================================================
   NAV + full-screen menu
   ============================================================ */
/* letters shuffle, then settle left to right (hover on nav links) */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/";
function scramble(el) {
  if (reduced || el.dataset.scrambling) return;
  const text = el.dataset.text || el.textContent;
  el.dataset.text = text;
  el.dataset.scrambling = "1";
  el.style.width = `${el.getBoundingClientRect().width}px`;
  let frame = 0;
  const total = text.length * 2 + 6;
  const id = setInterval(() => {
    frame++;
    el.textContent = [...text]
      .map((c, i) => (c === " " || frame > i * 2 + 6 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
      .join("");
    if (frame >= total) {
      clearInterval(id);
      el.textContent = text;
      el.style.width = "";
      delete el.dataset.scrambling;
    }
  }, 28);
}

export function Nav() {
  const { go, route } = useSite();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const closeBtn = useRef(null);
  const tl = useRef(null);

  useEffect(() => {
    tl.current = gsap
      .timeline({ paused: true })
      .set(menu.current, { visibility: "visible" })
      .fromTo(menu.current, { clipPath: "circle(0% at calc(100% - 44px) 34px)" }, { clipPath: "circle(150% at calc(100% - 44px) 34px)", duration: 0.9, ease: "expo.inOut" })
      .from(".menu__link .split__c", { yPercent: 120, duration: 0.8, ease: "expo.out", stagger: 0.012 }, 0.35)
      .from(".menu__foot", { opacity: 0, y: 20, duration: 0.6, ease: "expo.out" }, 0.6);
  }, []);
  useEffect(() => {
    if (!tl.current) return;
    if (open) {
      lockScroll(true);
      tl.current.timeScale(1).play();
      setTimeout(() => closeBtn.current?.focus(), 300);
    } else {
      tl.current.timeScale(1.6).reverse();
      lockScroll(false);
    }
  }, [open]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const nav = (to, section) => (e) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => go(to, section), open ? 450 : 0);
  };

  const items = [
    { to: "home", label: "Home" },
    { to: "reel", label: "The Reel" },
    { to: "tribhuj", label: "Tribhuj" },
    { to: "home", section: "projects", label: "Projects" },
    { to: "home", section: "contact", label: "Contact" },
  ];

  return (
    <>
      <header className="nav">
        <a href="#" className="nav__logo" onClick={nav("home")} aria-label="Taki, home">
          taki<span>.</span>
        </a>
        <nav className="nav__links" aria-label="Main">
          {items.slice(1, 4).map((it) => (
            <a
              key={it.label}
              href={`#${it.to === "home" ? "" : it.to}`}
              onClick={nav(it.to, it.section)}
              className={route === it.to && !it.section ? "is-current" : ""}
              onPointerEnter={(e) => scramble(e.currentTarget.querySelector(".scr"))}
            >
              <span className="scr">{it.label}</span>
            </a>
          ))}
        </nav>
        <Magnetic strength={0.25}>
          <button className={`nav__burger ${open ? "is-open" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"}>
            <span />
            <span />
          </button>
        </Magnetic>
      </header>

      <div className="menu" id="menu" ref={menu} aria-hidden={!open} inert={!open ? "" : undefined} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="menu__top">
          <span className="menu__logo">
            taki<span>.</span>
          </span>
          <button className="menu__close" onClick={() => setOpen(false)} ref={closeBtn}>
            Close
            <span className="menu__x" aria-hidden="true" />
          </button>
        </div>
        <nav className="menu__list" aria-label="Menu">
          {items.map((it, i) => (
            <a key={it.label} href={`#${it.to === "home" ? "" : it.to}`} onClick={nav(it.to, it.section)} className="menu__link">
              <Split text={it.label} />
            </a>
          ))}
        </nav>
        <div className="menu__foot mono">
          <span>{PROFILE.name}</span>
          <span>{PROFILE.location}</span>
        </div>
      </div>
    </>
  );
}

/* ============================================================
   FOOTER with live Dhaka clock
   ============================================================ */
export function Footer() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date())
      );
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer className="footer">
      <div className="footer__row mono">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <span>
          Dhaka <span className="footer__time">{time}</span>
        </span>
        <button className="footer__top" onClick={() => scrollTo(0, { duration: 2 })}>
          Back to top <Arrow dir="up" size={14} />
        </button>
      </div>
    </footer>
  );
}

/* ============================================================
   PROJECTS LINK: from any page back to the projects list
   ============================================================ */
export function ProjectsLink({ inline = false }) {
  const { go } = useSite();
  const onClick = (e) => {
    e.preventDefault();
    go("home", "projects");
  };
  if (inline)
    return (
      <a href="#projects" className="pill" onClick={onClick} data-cursor="enter">
        See all projects <Arrow />
      </a>
    );
  return (
    <a href="#projects" className="also" onClick={onClick} data-cursor="enter">
      <span className="mono also__kicker">Or</span>
      <span className="also__title">See everything I've built</span>
      <span className="also__go">
        Projects <Arrow size={20} />
      </span>
    </a>
  );
}

/* ============================================================
   NEXT WORLD: giant link at the end of a page
   ============================================================ */
export function NextWorld({ to, kicker, line }) {
  const { go } = useSite();
  const w = WORLDS[to];
  return (
    <a
      href={`#${to === "home" ? "" : to}`}
      className={`next next--${to}`}
      data-cursor="enter"
      data-clip="Next scene"
      onClick={(e) => {
        e.preventDefault();
        go(to);
      }}
    >
      <span className="mono next__kicker">{kicker}</span>
      <span className="next__title">
        {w.title}
        <Arrow size={56} />
      </span>
      <span className="next__line">{line}</span>
    </a>
  );
}

/* ============================================================
   LIGHTBOX: full-screen view for an image or a video
   item: { type: "image" | "video", src, youtube, title, ratio }
   ============================================================ */
export function Lightbox({ item, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!item) return;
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
  }, [item, onClose]);
  if (!item) return null;
  const empty = !item.src && !item.youtube;
  const isVideo = item.type === "video";
  return (
    <div className="player" ref={ref} role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`player__box ${!isVideo && !empty ? "player__box--img" : ""}`} style={isVideo && item.ratio ? { aspectRatio: item.ratio, width: item.ratio === "9 / 16" ? "min(420px, 100%)" : undefined } : undefined}>
        {empty ? (
          <div className="player__empty">
            <span className="mono">{item.title}</span>
            <p>This slot is waiting for your file. Add it in content.js and it will open right here.</p>
          </div>
        ) : isVideo && item.youtube ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1`} title={item.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : isVideo ? (
          <video src={item.src} controls autoPlay playsInline />
        ) : (
          <img src={item.src} alt={item.title} />
        )}
      </div>
      <button className="player__close" onClick={onClose}>
        Close <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
