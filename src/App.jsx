import { useCallback, useEffect, useRef, useState } from "react";
import { Ride, LAST } from "./world/ride.js";
import { thumb } from "./world/build.js";
import { STOPS } from "./stops.js";
import { VIDEOS } from "./content.js";
import { bell } from "./bell.js";
import Plain from "./Plain.jsx";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  const cv = useRef(null), ride = useRef(null);
  const [state, setState] = useState("loading"); // loading | ready | failed
  const [stop, setStop] = useState(0);
  const [item, setItem] = useState(-1);
  const [video, setVideo] = useState(null);
  const [text, setText] = useState(location.hash === "#text");
  const [hover, setHover] = useState(false);
  const busy = video != null || text;

  useEffect(() => {
    let dead = false;
    const need = [["400 60px Shrikhand", "Taki"], ["800 60px 'Baloo Da 2'", "Tribhuj ত্রিভুজ ৳"], ["600 60px 'Baloo Da 2'", "ab"], ["500 17px 'Hind Siliguri'", "ab"], ["700 17px 'Hind Siliguri'", "ab"]];
    Promise.race([Promise.all(need.map(([f, t]) => document.fonts.load(f, t))), new Promise((r) => setTimeout(r, 4000))])
      .catch(() => {})
      .then(() => {
        if (dead) return;
        try {
          ride.current = new Ride(cv.current, {
            still,
            onStop: (i) => (setStop(i), setItem(-1)),
            onHover: (p) => setHover(!!p),
          });
          if (import.meta.env.DEV || location.hostname === "localhost") window.ride = ride.current;
          setState("ready");
        } catch (e) {
          console.error(e);
          setState("failed");
          setText(true);
        }
      });
    return () => {
      dead = true;
      ride.current?.destroy();
    };
  }, []);
  useEffect(() => {
    if (ride.current) ride.current.paused = busy;
  }, [busy, state]);

  const act = useCallback((p) => {
    if (!p) return;
    if (p.bell) return bell();
    if (p.video != null) return setVideo(p.video);
    if (p.item != null) setItem(p.item);
  }, []);

  /* scroll, swipe and keys drive the rickshaw */
  useEffect(() => {
    if (busy || state !== "ready") return;
    const r = ride.current, el = cv.current;
    const wheel = (e) => {
      e.preventDefault();
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      r.move(Math.max(-0.3, Math.min(0.3, d * (e.deltaMode ? 0.05 : 0.0016))));
    };
    let g = null;
    const down = (e) => (g = { x: e.clientX, y: e.clientY, ly: e.clientY, moved: false });
    const move = (e) => {
      r.point(e.clientX, e.clientY, e.pointerType === "mouse" && !g);
      if (!g) return;
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.moved = true;
      if (g.moved) r.move((g.ly - e.clientY) * 0.0042);
      g.ly = e.clientY;
    };
    const up = (e) => {
      if (g && !g.moved) act(r.hit(e.clientX, e.clientY));
      g = null;
    };
    const key = (e) => {
      if (e.target.closest?.("a,button") && (e.key === " " || e.key === "Enter")) return;
      if (["ArrowDown", "ArrowRight", " ", "PageDown"].includes(e.key)) r.go(Math.round(r.t) + 1);
      else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) r.go(Math.round(r.t) - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", () => (g = null));
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key);
    };
  }, [busy, state, act]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && (setVideo(null), state === "ready" && setText(false));
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [state]);

  const c = STOPS[stop], it = c.items?.[item];
  return (
    <>
      <canvas ref={cv} className={`world ${hover ? "is-hover" : ""}`} aria-hidden="true" />
      {state === "loading" && <div className="load"><span>Taki</span></div>}
      {state === "ready" && !text && (
        <main>
          <h1 className="sr">Abid Rad Taki</h1>
          <section className="card" key={stop} aria-live="polite">
            <h2>{it ? it.title || it.label : c.title}</h2>
            <p>{it ? it.body : c.body} {it?.href && <a href={it.href} target="_blank" rel="noreferrer">Open it</a>}</p>
            {c.items && (
              <div className="card__row">
                {c.items.map((x, i) => <button key={x.label} aria-pressed={i === item} onClick={() => setItem(i === item ? -1 : i)}>{x.label}</button>)}
              </div>
            )}
            {c.videos && (
              <div className="card__vids">
                {c.videos.map((v, i) => <button key={v.id} onClick={() => setVideo(i)} aria-label={`Watch ${v.title}`}><img src={thumb(v.id)} alt="" /></button>)}
              </div>
            )}
            {c.links && (
              <ul className="card__links">
                {c.links.map(([n, h]) => <li key={n}>{h ? <a href={h} target="_blank" rel="noreferrer">{n}</a> : <span>{n} <small>link coming</small></span>}</li>)}
              </ul>
            )}
            {stop === 0 && <button className="go" onClick={() => (bell(), ride.current.go(1))}>Get on</button>}
          </section>
          <nav className="route" aria-label="Stops">
            <ol>
              {STOPS.map((s, i) => (
                <li key={s.name} className={i === stop ? "is-on" : i < stop ? "is-past" : ""}>
                  <button onClick={() => ride.current.go(i)} aria-current={i === stop ? "step" : undefined}><i /><span>{s.name}</span></button>
                </li>
              ))}
            </ol>
            <button className="route__btn" onClick={() => (stop < LAST ? ride.current.go(stop + 1) : ride.current.go(0))}>{stop < LAST ? "Next stop" : "Ride again"}</button>
          </nav>
          <div className="top">
            <button onClick={bell}>Ring the bell</button>
            <button onClick={() => setText(true)}>Read it instead</button>
          </div>
        </main>
      )}
      {text && <Plain onClose={state === "ready" ? () => setText(false) : null} />}
      {video != null && <Video v={VIDEOS[video]} onClose={() => setVideo(null)} />}
    </>
  );
}

function Video({ v, onClose }) {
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
      <button ref={b} onClick={onClose}>Back to the street</button>
    </div>
  );
}
