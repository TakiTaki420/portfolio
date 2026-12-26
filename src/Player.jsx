import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { FILM } from "./films.jsx";
import { FILMS, itemById, Thumb } from "./thumbs.jsx";
import { LINKS, TRIBHUJ } from "./content.js";
import { Lines } from "./ui.jsx";

const COVER = 1.1; // seconds the thumbnail stays up before the film cuts in
export const BAR = 60;
const full = () => ({ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight - BAR });
const box = (r) => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/* A thumbnail that grows out of the wall, or shrinks back into it */
export function zoom(el, from, to, o = {}) {
  return gsap.fromTo(el, box(from), { ...box(to), duration: 0.85, ease: "expo.inOut", ...o });
}

function nextOf(id) {
  const k = Object.keys(FILMS), i = k.indexOf(id);
  return [k[(i + 1) % k.length], k[(i + 2) % k.length]];
}

export const Player = forwardRef(function Player({ id, from, still, onClose, onGo }, ref) {
  const item = itemById(id);
  const film = FILM[id];
  const stage = useRef(null), cover = useRef(null), canvas = useRef(null), fills = useRef([]);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [chap, setChap] = useState(0);
  const p = useRef({ t: 0, cur: 0, playing: false, end: 1 });
  const starts = useRef([]);
  const busy = useRef(false);

  const setPlay = (v) => {
    p.current.playing = v;
    setPlaying(v);
  };
  const seek = (t) => (p.current.t = Math.max(0, Math.min(p.current.end, t)));

  useImperativeHandle(ref, () => ({
    leave(rect, done) {
      if (busy.current) return;
      busy.current = true;
      setPlay(false);
      gsap.set(cover.current, { display: "block" });
      if (still) return done();
      const f = full();
      zoom(stage.current, f, rect, { duration: 0.7, onComplete: done });
    },
  }));

  /* grow out of the wall */
  useLayoutEffect(() => {
    const el = stage.current;
    const done = () => {
      gsap.set(el, { clearProps: "left,top,width,height" });
      setOpen(true);
    };
    if (still || !from) return done();
    const tw = zoom(el, from, full(), { onComplete: done });
    return () => tw.kill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* build the film */
  useLayoutEffect(() => {
    if (!open) return;
    if (!film) {
      const t = setTimeout(() => cover.current && gsap.set(cover.current, { display: "none" }), still ? 0 : id === "contact" ? 500 : 0);
      return () => clearTimeout(t);
    }
    const S = p.current, root = stage.current;
    let extra, tl, off = false;
    const ctx = gsap.context(() => {
      const scenes = [...root.querySelectorAll(".sc")];
      const len = [...film.scenes.map((s) => s[1]), 0.6];
      let t = still ? 0 : COVER;
      const st = len.map((l) => {
        const a = t;
        t += l;
        return a;
      });
      starts.current = [...st, t];
      S.end = t;
      tl = gsap.timeline({ paused: true });
      scenes.forEach((sc, i) => {
        tl.set(sc, { visibility: "visible" }, st[i]);
        if (i < scenes.length - 1) tl.set(sc, { visibility: "hidden" }, st[i + 1]);
      });
      if (!still) tl.set(cover.current, { display: "none" }, st[0]);
      else gsap.set(cover.current, { display: "none" });
      extra = film.build(tl, (n) => st[n], root, canvas.current);
      if (canvas.current) tl.set(canvas.current, { visibility: "visible" }, st[0]).set(canvas.current, { visibility: "hidden" }, st[st.length - 1]);
    }, root);
    const paint = () => {
      tl.time(S.cur);
      extra?.draw?.();
      const st = starts.current;
      let c = 0;
      for (let i = 0; i < st.length - 1; i++) {
        if (S.cur >= st[i] - 0.001) c = i;
        const f = fills.current[i];
        if (f) f.style.transform = `scaleX(${Math.max(0, Math.min(1, (S.cur - (i ? st[i] : 0)) / (st[i + 1] - (i ? st[i] : 0))))})`;
      }
      setChap(c);
    };
    const tick = (time, dt) => {
      if (off || busy.current) return;
      if (S.playing) {
        S.t += Math.min(0.1, dt / 1000);
        if (S.t >= S.end) (S.t = S.end), setPlay(false);
      }
      const d = S.t - S.cur;
      if (Math.abs(d) < 0.0005) return;
      S.cur = still || S.playing && Math.abs(d) < 0.12 ? S.t : S.cur + d * Math.min(1, dt / 90);
      paint();
    };
    S.t = S.cur = still ? starts.current[0] + 0.001 : 0;
    // with motion off, every scene rests on its finished frame
    if (still) S.t = S.cur = starts.current[1] - 0.05;
    paint();
    gsap.ticker.add(tick);
    if (!still) setPlay(true);
    const ro = new ResizeObserver(() => {
      extra?.resize?.();
      extra?.draw?.();
    });
    ro.observe(root);
    return () => {
      off = true;
      gsap.ticker.remove(tick);
      ro.disconnect();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const jump = (i) => {
    const st = starts.current;
    seek(still && i < film.scenes.length ? st[i + 1] - 0.05 : st[i] + (still ? 0.3 : 0.001));
    if (!still) setPlay(true); // a chapter always plays from its start
  };
  const chapRef = useRef(0);
  chapRef.current = chap;

  /* wheel, swipe and keys all move the playhead */
  useEffect(() => {
    if (!open || !film) return;
    const el = stage.current;
    let lock = 0;
    const wheel = (e) => {
      e.preventDefault();
      setPlay(false);
      if (still) {
        if (Date.now() - lock < 500 || Math.abs(e.deltaY) < 8) return;
        lock = Date.now();
        return jump(Math.max(0, Math.min(film.scenes.length, chapRef.current + Math.sign(e.deltaY))));
      }
      seek(p.current.t + e.deltaY * 0.004);
    };
    let y = null;
    const down = (e) => e.pointerType !== "mouse" && (y = e.clientY);
    const move = (e) => {
      if (y == null) return;
      const d = y - e.clientY;
      if (Math.abs(d) < 3) return;
      setPlay(false);
      seek(p.current.t + d * 0.016);
      y = e.clientY;
    };
    const up = () => (y = null);
    const key = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") jump(Math.min(film.scenes.length, chapRef.current + 1));
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") jump(Math.max(0, chapRef.current - 1));
      else if (e.key === " " && !/BUTTON|A/.test(document.activeElement?.tagName)) toggle();
      else return;
      e.preventDefault();
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("keydown", key);
    return () => {
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const toggle = () => {
    if (p.current.t >= p.current.end - 0.01) (p.current.t = 0), (p.current.cur = 0.01);
    setPlay(!p.current.playing);
  };
  const closeBtn = useRef(null);
  useEffect(() => {
    open && closeBtn.current?.focus({ preventScroll: true });
  }, [open]);

  const names = film ? [...film.scenes.map((s) => s[0]), "Up next"] : [];
  const nxt = nextOf(id);
  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="stage box" ref={stage} style={{ background: film?.bg || "#000", color: film?.fg || "#fff" }}>
        {open && film?.canvas && <canvas ref={canvas} className="stage__cv" aria-hidden="true" />}
        {open && film && (
          <>
            {film.scenes.map((s, i) => (
              <div className="sc" key={i} data-s={i}>
                {s[2]}
              </div>
            ))}
            <div className="sc s-next">
              {nxt.map((n) => (
                <button key={n} onClick={() => onGo(n)}>
                  <span className="s-next__t box">
                    <Thumb item={itemById(n)} />
                  </span>
                  <span>{FILMS[n]}</span>
                </button>
              ))}
            </div>
          </>
        )}
        {open && item.video && <Video item={item} />}
        {open && id === "contact" && <Contact />}
        <div className="cover" ref={cover}>
          <Thumb item={item} />
        </div>
      </div>
      <div className="bar">
        {film ? (
          <>
            <button className="bar__play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M5 4h5v16H5zM14 4h5v16h-5z" /> : <path d="M6 3l15 9-15 9z" />}</svg>
            </button>
            <div className="bar__segs">
              {names.map((n, i) => (
                <button key={i} style={{ flexGrow: film.scenes[i]?.[1] ?? 1.5 }} onClick={() => jump(i)} aria-label={`Go to ${n}`} title={n}>
                  <i ref={(el) => (fills.current[i] = el)} />
                </button>
              ))}
            </div>
            <span className="bar__name">{names[chap]}</span>
          </>
        ) : (
          <span className="bar__title">{item.title}</span>
        )}
        <button className="bar__btn" ref={closeBtn} onClick={onClose}>
          Back to the wall
        </button>
      </div>
    </div>
  );
});

function Video({ item }) {
  // VITE_PREVIEW is only set for the private preview, where YouTube can't be embedded
  if (import.meta.env.VITE_PREVIEW)
    return (
      <a className="vid" href={`https://www.youtube.com/watch?v=${item.video}`} target="_blank" rel="noreferrer">
        <img src={`./images/yt/${item.video}.jpg`} alt="" />
        <span>Watch on YouTube</span>
      </a>
    );
  return <iframe className="vid" src={`https://www.youtube-nocookie.com/embed/${item.video}?autoplay=1`} title={item.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
}

function Contact() {
  const all = [
    ["Email", LINKS.email && `mailto:${LINKS.email}`],
    ["YouTube", LINKS.youtube],
    ["Instagram", LINKS.instagram],
    ["LinkedIn", LINKS.linkedin],
    ["Tribhuj", TRIBHUJ.instagram],
  ];
  return (
    <div className="s-contact">
      <Lines lines={["YOU CLICKED."]} tall={["YOU", "CLICKED."]} h={0.46} w={0.95} wdth={80} />
      <p className="say">See? That's half of what I do. Now tell me what you're working on: a collaboration, content, teaching or a business idea.</p>
      <ul>
        {all.map(([n, h]) => (
          <li key={n}>{h ? <a href={h} target="_blank" rel="noreferrer">{n}</a> : <span>{n} <small>link coming</small></span>}</li>
        ))}
      </ul>
    </div>
  );
}
