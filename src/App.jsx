import { useCallback, useEffect, useRef, useState } from "react";
import { STOPS, ROOMS } from "./stops.js";
import { VIDEOS } from "./content.js";
import { thumb } from "./thumbs.js";
import { bell } from "./bell.js";
import Plain from "./Plain.jsx";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LAST = STOPS.length - 1;

export default function App() {
  const cv = useRef(null), ride = useRef(null), fade = useRef(null), marks = useRef(null);
  const [state, setState] = useState("loading"); // loading | ready | failed
  const [pct, setPct] = useState(0);
  const [stop, setStop] = useState(0);
  const [room, setRoom] = useState(null);
  const [dark, setDark] = useState(false);
  const [item, setItem] = useState(-1);
  const [opening, setOpening] = useState(false);
  const [video, setVideo] = useState(null);
  const [text, setText] = useState(location.hash === "#text");
  const busy = video != null || text;

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const { Ride } = await import("./world/ride.js");
        if (dead) return;
        const r = (ride.current = new Ride(cv.current, {
          still,
          onStop: (i) => setStop(i),
          onRoom: (k) => (setRoom(k), setItem(-1), setOpening(false)),
          onFade: (v) => fade.current && (fade.current.style.opacity = v),
        }));
        // little lamps over the things you can open
        r.cb.onFrame = () => {
          const el = marks.current;
          if (!el) return;
          const m = Object.fromEntries(r.marks());
          for (const b of el.children) {
            const p = m[b.dataset.k];
            const on = p && p[0] > 12 && p[0] < r.w - 12 && p[1] > 12 && p[1] < r.h - 12;
            b.style.visibility = on ? "visible" : "hidden";
            if (on) b.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
          }
        };
        if (import.meta.env.DEV || location.hostname === "localhost") window.ride = r;
        await r.load((p) => !dead && setPct(p));
        if (!dead) setState("ready");
      } catch (e) {
        if (dead) return;
        console.error(e);
        setState("failed");
        setText(true);
      }
    })();
    return () => {
      dead = true;
      ride.current?.destroy();
    };
  }, []);
  useEffect(() => {
    if (ride.current) ride.current.paused = busy;
  }, [busy, state]);

  const c = STOPS[stop];
  const enter = useCallback(() => {
    if (!c.room || opening) return;
    setOpening(true);
    setDark(!!c.dark);
    ride.current.enter(c.room, !!c.dark).catch((e) => (console.error(e), setOpening(false)));
  }, [c, opening]);
  const leave = useCallback(() => ride.current.leave(), []);
  const inside = room && ROOMS[room === "studio" && dark ? "dark" : room];
  const pick = useCallback((i) => {
    setItem(i);
    ride.current.focus(i < 0 ? "in" : inside.spots[i].key);
  }, [inside]);
  const lights = () => {
    const r = ride.current;
    r.rooms.studio.dark = false;
    r.t = r.u = 4; // when you step out again, the street has its lights back too
    setDark(false);
    pick(-1);
  };

  /* scroll, swipe and keys drive the rickshaw; inside, dragging looks around */
  useEffect(() => {
    if (busy || state !== "ready") return;
    const r = ride.current, el = cv.current, n = inside?.spots.length ?? 0;
    const step = (d) => pick(((item + 1 + d + n + 1) % (n + 1)) - 1);
    const wheel = (e) => {
      if (e.target.closest?.(".card")?.scrollHeight > e.target.closest?.(".card")?.clientHeight + 2) return;
      e.preventDefault();
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (r.room) r.drag(-d * 0.35, 0);
      else r.move(Math.max(-0.22, Math.min(0.22, d * (e.deltaMode ? 0.04 : 0.0012))));
    };
    let g = null;
    const down = (e) => (g = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false });
    const move = (e) => {
      if (e.pointerType === "mouse") {
        r.point(e.clientX, e.clientY);
        if (!g) el.style.cursor = r.room ? "grab" : r.bellAt(e.clientX, e.clientY) ? "pointer" : "";
      }
      if (!g) return;
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.moved = true;
      if (g.moved) r.room ? r.drag(e.clientX - g.lx, e.clientY - g.ly) : r.move((g.ly - e.clientY) * 0.0042);
      g.lx = e.clientX;
      g.ly = e.clientY;
    };
    const up = (e) => {
      if (g && !g.moved && r.bellAt(e.clientX, e.clientY)) bell();
      g = null;
    };
    const drop = () => (g = null);
    const key = (e) => {
      if (e.key === "Escape" && r.room) return leave();
      if (e.target.closest?.("a,button") && (e.key === " " || e.key === "Enter")) return;
      const fwd = ["ArrowDown", "ArrowRight", " ", "PageDown"].includes(e.key), back = ["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key);
      if (e.key === "Enter" && !r.room) enter();
      else if (fwd || back) r.room ? step(fwd ? 1 : -1) : r.go(Math.round(r.t) + (fwd ? 1 : -1));
      else return;
      e.preventDefault();
    };
    window.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", drop);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", drop);
      window.removeEventListener("keydown", key);
    };
  }, [busy, state, enter, leave, pick, item, inside]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && (video != null || text) && (e.stopImmediatePropagation(), setVideo(null), state === "ready" && setText(false));
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [state, video, text]);

  const it = inside?.spots[item], show = it ?? inside ?? c;
  return (
    <>
      <canvas ref={cv} className="world" aria-hidden="true" />
      <div className="marks" ref={marks} hidden={state !== "ready" || text}>
        {inside ? (
          <>
            {inside.spots.map((s, i) => <button key={room + s.key} data-k={s.key} onClick={() => pick(i)}><i /><span>{s.label}</span></button>)}
            {inside.videos?.map((v, i) => <button key={v.id} data-k={`v${i}`} onClick={() => setVideo(i)}><i /><span>Watch</span></button>)}
          </>
        ) : (
          c.room && <button key="door" data-k="door" className="is-door" onClick={enter} tabIndex={-1} aria-hidden="true"><i /><span>{c.door}</span></button>
        )}
      </div>
      <div className="fade" ref={fade} />
      {state === "loading" && !text && <div className="load"><span>Taki</span><i style={{ transform: `scaleX(${0.04 + pct * 0.96})` }} /></div>}
      {state === "ready" && !text && (
        <main>
          <h1 className="sr">Abid Rad Taki</h1>
          <section className="card" key={room ? room + dark : stop} aria-live="polite">
            <h2>{show.title}</h2>
            {show.body && <p>{show.body} {show.href && <a href={show.href} target="_blank" rel="noreferrer">Open it</a>}</p>}
            {show.list && <ul className="card__list">{show.list.map((x) => <li key={x}>{x}</li>)}</ul>}
            {inside && (
              <div className="card__row">
                {inside.spots.map((s, i) => <button key={s.key} aria-pressed={i === item} onClick={() => pick(i === item ? -1 : i)}>{s.label}</button>)}
              </div>
            )}
            {inside?.videos && (
              <div className="card__vids">
                {inside.videos.map((v, i) => <button key={v.id} onClick={() => setVideo(i)} onPointerEnter={(e) => e.pointerType === "mouse" && ride.current.focus(`v${i}`)} onFocus={() => ride.current.focus(`v${i}`)} aria-label={`Watch ${v.title}`}><img src={thumb(v.id)} alt="" /></button>)}
              </div>
            )}
            {inside?.links && (
              <ul className="card__links">
                {inside.links.map(([n, h]) => <li key={n}>{h ? <a href={h} target="_blank" rel="noreferrer">{n}</a> : <span>{n} <small>link coming</small></span>}</li>)}
              </ul>
            )}
            {inside?.light && <button className="go" onClick={lights}>{inside.light}</button>}
            {inside ? <button className={inside.light ? "back" : "go"} onClick={leave}>Back to the street</button>
              : c.room ? <button className="go" onClick={enter} aria-busy={opening}>{opening ? "Opening the door" : c.door}</button>
              : <button className="go" onClick={() => (bell(), ride.current.go(1))}>Get on</button>}
          </section>
          <nav className="route" aria-label="Stops">
            <ol>
              {STOPS.map((s, i) => (
                <li key={s.name} className={i === stop ? "is-on" : i < stop ? "is-past" : ""}>
                  <button onClick={() => ride.current.go(i)} aria-current={i === stop ? "step" : undefined}><i /><span>{s.name}</span></button>
                </li>
              ))}
            </ol>
            <button className="route__btn" onClick={() => ride.current.go(stop < LAST ? stop + 1 : 0)}>{stop < LAST ? "Next stop" : "Ride again"}</button>
          </nav>
          <div className="top">
            <button onClick={bell}>Ring the bell</button>
            <button onClick={() => setText(true)}>Read it instead</button>
          </div>
        </main>
      )}
      {text && <Plain onClose={state === "failed" ? null : () => setText(false)} />}
      {video != null && <Video v={VIDEOS[video]} onClose={() => setVideo(null)} back={room ? "Back to the cinema" : "Back to the street"} />}
    </>
  );
}

function Video({ v, onClose, back }) {
  const b = useRef(null);
  useEffect(() => b.current.focus(), []);
  return (
    <div className="vid" role="dialog" aria-modal="true" aria-label={v.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="vid__box">
        {/* VITE_PREVIEW is only set for the private preview, where YouTube can't be embedded */}
        {import.meta.env.VITE_PREVIEW ? (
          <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><img src={thumb(v.id)} alt="" /><span>Watch on YouTube</span></a>
        ) : (
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        )}
      </div>
      <p>{v.title}</p>
      <button ref={b} onClick={onClose}>{back}</button>
    </div>
  );
}
