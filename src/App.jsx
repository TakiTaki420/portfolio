import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Wall } from "./Wall.jsx";
import { Player, zoom, BAR } from "./Player.jsx";
import Plain from "./Plain.jsx";
import { itemById, Thumb } from "./thumbs.jsx";
import { FontsReady } from "./ui.jsx";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const OLD = { reel: "youtube", projects: "apps" }; // links from the previous site
const parse = () => {
  let h = window.location.hash.slice(1);
  h = OLD[h] || h;
  return h === "text" || itemById(h) ? h : null;
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(parse); // null = the wall
  const [intro, setIntro] = useState(!still && !parse());
  const [focus, setFocus] = useState(null);
  const [moving, setMoving] = useState(false);
  const wall = useRef(null), player = useRef(null), cover = useRef(null), from = useRef(null);
  const cur = useRef(view);
  cur.current = view;

  useEffect(() => {
    const t = new Promise((r) => setTimeout(r, 3000));
    const f = Promise.all(["900 40px Archivo", "500 16px Archivo", "400 40px 'Nanum Pen Script'"].map((x) => document.fonts.load(x)));
    Promise.race([f, t]).catch(() => {}).then(() => setReady(true));
  }, []);

  /* opening shot: one thumbnail fills the screen, then pulls back into the wall */
  useEffect(() => {
    if (!ready || !intro) return;
    wall.current.center("taki", true);
    const el = cover.current;
    const f = { left: 0, top: 0, width: innerWidth, height: innerHeight - BAR };
    gsap.fromTo(".intro .ch", { yPercent: 120 }, { yPercent: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" });
    const tw = zoom(el, f, wall.current.rect("taki"), { delay: 1.5, duration: 1.3, onComplete: () => setIntro(false) });
    const skip = () => tw.time() < 1.5 && tw.time(1.5);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("wheel", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("wheel", skip);
      tw.kill();
    };
  }, [ready, intro]);

  const setHash = (h) => {
    if (window.location.hash.slice(1) !== h) window.location.hash = h;
  };
  const show = useCallback((id, rect) => {
    from.current = rect || null;
    setView(id);
    setHash(id);
  }, []);
  const close = useCallback(() => {
    const id = cur.current;
    if (!id) return;
    if (id === "text" || !player.current) {
      setView(null);
      return setHash("wall");
    }
    wall.current.center(id, true);
    setMoving(true);
    player.current.leave(wall.current.rect(id), () => {
      setView(null);
      setMoving(false);
      setHash("wall");
    });
  }, []);

  useEffect(() => {
    const on = () => {
      const id = parse();
      if (id === cur.current) return;
      id ? show(id) : close();
    };
    const key = (e) => e.key === "Escape" && close();
    window.addEventListener("hashchange", on);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", on);
      window.removeEventListener("keydown", key);
    };
  }, [show, close]);

  if (!ready) return <div className="boot" />;
  const isItem = view && view !== "text";
  return (
    <FontsReady.Provider value={ready}>
      <main className="home" inert={isItem ? "" : undefined}>
        <h1 className="sr">Abid Rad Taki: my life in thumbnails</h1>
        <Wall ref={wall} paused={!!view || intro || moving} still={still} onOpen={show} onFocusItem={setFocus} />
        <div className="bar">
          <span className="bar__me">Taki</span>
          <span className="bar__title" key={focus?.id}>{view === "text" ? "Everything, as text" : focus?.title}</span>
          <span className="bar__hint">Drag around. Click what you'd click.</span>
          <button className="bar__btn" onClick={() => (view === "text" ? close() : show("text"))}>
            {view === "text" ? "Back to the wall" : "Read it instead"}
          </button>
        </div>
      </main>
      {view === "text" && <Plain onClose={close} />}
      {intro && (
        <div className="intro box" ref={cover} aria-hidden="true">
          <Thumb item={itemById("taki")} />
        </div>
      )}
      {isItem && <Player key={view} ref={player} id={view} from={from.current} still={still} onClose={close} onGo={(n) => show(n)} />}
    </FontsReady.Provider>
  );
}
