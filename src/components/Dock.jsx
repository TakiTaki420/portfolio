/* ============================================================
   THE TIMELINE DOCK
   Every page is a sequence; every section marked data-clip is a
   clip. Scroll moves the playhead. Drag the track to scrub.
   It also drives the site-wide "scrub" effects through CSS vars.
   ============================================================ */
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useSite, scrollTo, reduced } from "../lib/motion.js";
import * as motion from "../lib/motion.js";
import { sound } from "../lib/sound.js";

const SEQS = [
  { to: "home", label: "Home" },
  { to: "reel", label: "The Reel" },
  { to: "tribhuj", label: "Tribhuj" },
];
const pad = (n) => String(n).padStart(2, "0");
const BARS = 72;

export function tcFromScroll(y) {
  // one screen of scrolling = one second of footage at 24 fps
  const s = y / Math.max(1, window.innerHeight);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s / 60) % 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 24))}`;
}

export default function Dock() {
  const { route, go, booted } = useSite();
  const [clips, setClips] = useState([]);
  const [active, setActive] = useState(0);
  const [soundOn, setSoundOn] = useState(sound.on);
  const [fast, setFast] = useState(false);
  const track = useRef(null);
  const head = useRef(null);
  const tc = useRef(null);
  const wave = useRef(null);
  const max = useRef(1);
  const clipsRef = useRef([]);
  const drag = useRef(null);

  useEffect(() => sound.subscribe(setSoundOn), []);

  /* measure clips from the page */
  const measure = useCallback(() => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    max.current = maxScroll;
    const els = [...document.querySelectorAll("main [data-clip]")];
    const starts = els.map((el) => {
      const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
      return {
        name: el.dataset.clip,
        start: Math.min(maxScroll, Math.max(0, box.getBoundingClientRect().top + window.scrollY)),
      };
    });
    starts.sort((a, b) => a.start - b.start);
    const list = starts.map((c, i) => {
      const end = i < starts.length - 1 ? starts[i + 1].start : maxScroll;
      return { ...c, end, w: Math.max(0, end - c.start) / maxScroll };
    }).filter((c) => c.w > 0.002);
    clipsRef.current = list;
    setClips(list);
  }, []);

  useEffect(() => {
    const ids = [setTimeout(measure, 200), setTimeout(measure, 1200), setTimeout(measure, 3000)];
    const onRefresh = () => measure();
    ScrollTrigger.addEventListener("refresh", onRefresh);
    window.addEventListener("resize", onRefresh);
    return () => {
      ids.forEach(clearTimeout);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      window.removeEventListener("resize", onRefresh);
    };
  }, [route, measure]);

  /* per-frame: playhead, timecode, waveform, scrub vars */
  useEffect(() => {
    const root = document.documentElement;
    const bars = wave.current ? [...wave.current.children] : [];
    let lastActive = -1, lastV = -1, lastFast = false, t = 0;
    const seeds = bars.map((_, i) => 0.3 + Math.abs(Math.sin(i * 1.73) * Math.cos(i * 0.41)) * 0.7);
    const tick = (time, dt) => {
      t += dt / 1000;
      const y = window.scrollY;
      const p = Math.min(1, Math.max(0, y / max.current));
      if (head.current) head.current.style.transform = `translateX(${p * (track.current?.clientWidth || 0)}px)`;
      if (tc.current) tc.current.textContent = tcFromScroll(y);
      const list = clipsRef.current;
      let a = 0;
      for (let i = 0; i < list.length; i++) if (y >= list[i].start - 2) a = i;
      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
      const vel = Math.min(1, Math.abs(motion.lenis?.velocity || 0) / 38);
      const v = reduced ? 0 : Math.round(vel * 100) / 100;
      if (v !== lastV) {
        lastV = v;
        root.style.setProperty("--v", v);
      }
      const isFast = v > 0.45;
      if (isFast !== lastFast) {
        lastFast = isFast;
        setFast(isFast);
      }
      for (let i = 0; i < bars.length; i++) {
        const h = seeds[i] * (0.25 + 0.75 * Math.abs(Math.sin(t * (2 + v * 9) + i * 0.6))) * (0.35 + v * 0.65);
        bars[i].style.transform = `scaleY(${h.toFixed(3)})`;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      root.style.setProperty("--v", 0);
    };
  }, []);

  /* scrubbing */
  const posToScroll = (clientX) => {
    const r = track.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * max.current;
  };
  const onDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    track.current.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, moved: false };
    document.documentElement.classList.add("is-scrubbing");
  };
  const onMove = (e) => {
    if (!drag.current) return;
    if (Math.abs(e.clientX - drag.current.x) > 4) drag.current.moved = true;
    if (drag.current.moved) scrollTo(posToScroll(e.clientX), { immediate: true, force: true });
  };
  const onUp = (e) => {
    if (!drag.current) return;
    const { moved } = drag.current;
    drag.current = null;
    document.documentElement.classList.remove("is-scrubbing");
    if (!moved) {
      const y = posToScroll(e.clientX);
      const c = clipsRef.current.find((c) => y >= c.start && y < c.end + 1);
      sound.tick(1400);
      scrollTo(c ? c.start : y, { duration: 1.3 });
    }
  };

  const current = clips[active];
  return (
    <div className={`dock ${booted ? "is-in" : ""} ${fast ? "is-fast" : ""}`} role="region" aria-label="Page timeline">
      <div className="dock__bar">
        <nav className="dock__seqs" aria-label="Pages">
          {SEQS.map((s, i) => (
            <button
              key={s.to}
              className={`dock__seq ${route === s.to ? "is-on" : ""}`}
              onClick={() => go(s.to)}
              onPointerEnter={() => sound.tick(2600)}
              aria-current={route === s.to ? "page" : undefined}
            >
              <span className="dock__seqno">{pad(i + 1)}</span> {s.label}
            </button>
          ))}
        </nav>
        <div className="dock__now" aria-live="polite">
          <span className="dock__rec" aria-hidden="true" />
          <span className="dock__clipname" key={current?.name}>
            {current ? current.name : ""}
          </span>
          <span className="dock__scrub" aria-hidden="true">
            ▶▶ Scrubbing
          </span>
        </div>
        <div className="dock__right">
          <span className="dock__tc" ref={tc}>
            00:00:00:00
          </span>
          <button className={`dock__sound ${soundOn ? "is-on" : ""}`} onClick={() => sound.toggle()} aria-pressed={soundOn} aria-label={soundOn ? "Turn sound off" : "Turn sound on"}>
            <span className="dock__eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="dock__soundlabel">{soundOn ? "On" : "Off"}</span>
          </button>
        </div>
      </div>
      <div
        className="dock__track"
        ref={track}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="drag"
        role="slider"
        aria-label="Scrub through the page"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        tabIndex={0}
        onKeyDown={(e) => {
          const list = clipsRef.current;
          if (e.key === "ArrowRight" && list[active + 1]) scrollTo(list[active + 1].start);
          if (e.key === "ArrowLeft" && list[active - 1]) scrollTo(list[active - 1].start);
        }}
      >
        <div className="dock__clips">
          {clips.map((c, i) => (
            <span key={c.name + i} className={`dock__clip ${i === active ? "is-on" : ""} ${i < active ? "is-past" : ""}`} style={{ flexGrow: c.w }} title={c.name}>
              <span className="dock__cliplabel">{c.name}</span>
            </span>
          ))}
        </div>
        <div className="dock__wave" ref={wave} aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <span className="dock__head" ref={head} aria-hidden="true" />
      </div>
    </div>
  );
}
