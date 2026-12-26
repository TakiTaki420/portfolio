import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Field, load } from "./field.js";
import { PAPER, MARKS } from "./paper.js";
import { VIDEOS, LINKS, TRIBHUJ } from "./content.js";
import Plain from "./Plain.jsx";

const THUMBS = import.meta.glob("./yt/*.jpg", { eager: true, query: "?url", import: "default" });
const thumb = (id) => THUMBS[`./yt/${id}.jpg`];
/* small copies for the bubbles, inlined so the canvas is always allowed to read them */
const SMALL = import.meta.glob("./yt/small/*.jpg", { eager: true, query: "?url", import: "default" });
const small = (id) => SMALL[`./yt/small/${id}.jpg`];
const FACE = { photo: small("face"), crop: [0, 0, 1, 1] };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const END = PAPER.length + 1; // 0 = cover, 1..n = questions, END = result
const L = (i) => "ABCDEFGHIJ"[i];
const links = [["Email", LINKS.email && `mailto:${LINKS.email}`], ["YouTube", LINKS.youtube], ["Instagram", LINKS.instagram], ["LinkedIn", LINKS.linkedin], ["Tribhuj", TRIBHUJ.instagram]];

export default function App() {
  const sheet = useRef(null), print = useRef(null), pencil = useRef(null), box = useRef(null), field = useRef(null), origin = useRef(null);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState(0);
  const [picks, setPicks] = useState({}); // question → chosen option, or -1 for "just show me"
  const [name, setName] = useState("");
  const [open, setOpen] = useState(-1);
  const [video, setVideo] = useState(null);
  const [text, setText] = useState(location.hash === "#text");
  const item = PAPER[page - 1], pick = picks[page], done = pick != null;
  const score = PAPER.reduce((n, p, i) => n + (p.right != null && picks[i + 1] === p.right ? 1 : 0), 0);
  const live = useRef({});
  live.current = { page, item, pick, done, name, score, picks };

  useEffect(() => {
    let dead = false;
    const need = [["700 60px 'STIX Two Text'", "Taki 17K+#"], ["500 20px 'STIX Two Text'", "ab"], ["700 60px 'Noto Serif Bengali'", "ত্রিভুজ৳"], ["400 30px 'Nanum Pen Script'", "ab"], ["600 16px 'Archivo Narrow'", "ab"]];
    Promise.race([Promise.all(need.map(([f, t]) => document.fonts.load(f, t))), new Promise((r) => setTimeout(r, 3500))]).catch(() => {}).then(() => !dead && setReady(true));
    load(FACE.photo).catch(() => {});
    return () => (dead = true);
  }, []);

  /* measure the words, keep the bubbles off them, and use the rest for the picture */
  const fit = useCallback(() => {
    const f = field.current, b = box.current?.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    if (!f || !b) return;
    if (f.w !== w || f.h !== h) f.resize(w, h);
    const narrow = w < 820, p = narrow ? 10 : 22;
    f.layout(
      narrow ? [[0, 0, w, 50], [0, b.top - p, w, h]] : [[0, 0, 92, h], [b.left - p, b.top - p, b.width + p * 2, b.height + p * 2]],
      narrow ? [0, 52, w, Math.max(60, b.top - p - 54)] : [b.right + p + 10, 14, w - b.right - p - 24, h - 28]
    );
  }, []);
  const paint = useCallback((quiet) => {
    const f = field.current, { page, item, pick, done, name, score } = live.current;
    if (!f) return;
    const o = origin.current || undefined;
    if (page === 0) return f.show({ text: name.trim() || "TAKI" }, [f.area[0], f.h / 2], true);
    if (page === END) return f.show({ text: `${score}/${MARKS}` });
    if (!done) return f.show({ text: String(page), light: 0.34 });
    if (item.videos) return f.show({ photo: small(item.videos[Math.max(0, pick)].id) }, o);
    const frames = item.show.map((s) => (s.face ? FACE : s));
    return quiet ? f.show(frames[frames.length - 1]) : f.play(frames, o);
  }, []);
  useLayoutEffect(() => {
    if (!ready) return;
    field.current ||= new Field(print.current, pencil.current, still);
    fit();
    paint();
  }, [ready, page, pick, fit, paint]);
  useEffect(() => {
    if (ready && page === 0) paint();
  }, [name]);
  useEffect(() => {
    if (!ready) return;
    let t;
    const again = () => (clearTimeout(t), (t = setTimeout(() => (fit(), paint(true)), 120)));
    window.addEventListener("resize", again);
    return () => (clearTimeout(t), window.removeEventListener("resize", again));
  }, [ready, fit, paint]);
  useLayoutEffect(() => {
    if (ready && open >= 0) fit(), innerWidth < 820 && paint(true);
  }, [open]);

  /* turning over: the old sheet is copied, then flipped up and off the pad */
  const turn = useCallback((to) => {
    const { page } = live.current;
    to = Math.max(0, Math.min(END, to));
    if (to === page) return;
    if (!still && field.current && to > page) {
      const el = sheet.current, c = el.cloneNode(true), src = el.querySelectorAll("canvas");
      c.querySelectorAll("canvas").forEach((k, i) => k.getContext("2d").drawImage(src[i], 0, 0));
      c.classList.add("is-flying");
      c.inert = true;
      c.setAttribute("aria-hidden", "true");
      c.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      document.querySelector(".flying")?.remove();
      const w = document.createElement("div");
      w.className = "flying";
      w.append(c);
      document.body.append(w);
      const up = [{ transform: "none", filter: "brightness(1)" }, { transform: "rotateX(38deg) rotateZ(-1.2deg)", filter: "brightness(.95)", offset: 0.45 }, { transform: "rotateX(98deg) rotateZ(-2deg)", filter: "brightness(.7)" }];
      const a = c.animate(up, { duration: 720, easing: "cubic-bezier(.5,0,.6,1)", fill: "forwards" });
      a.onfinish = () => w.remove();
    }
    field.current?.clear();
    origin.current = null;
    setOpen(-1);
    setPage(to);
  }, []);
  const answer = useCallback((i, el) => {
    const { page, item, done } = live.current;
    if (!item || (done && !item.videos)) return;
    const b = el?.getBoundingClientRect();
    origin.current = b ? [b.left + 16, b.top + b.height / 2] : null;
    setPicks((p) => ({ ...p, [page]: i }));
  }, []);
  const next = useCallback(() => {
    const { page, item, done } = live.current;
    item && !done ? answer(item.videos ? 0 : -1) : page < END && turn(page + 1);
  }, [answer, turn]);

  const busy = text || video != null;
  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") return setVideo(null), setText(false);
      if (busy || e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === "INPUT") return;
      const { item } = live.current, n = item && (item.options || item.videos).length, k = "abcdefghij".indexOf(e.key.toLowerCase());
      if (e.key.length === 1 && k >= 0 && k < n) return answer(k, document.querySelectorAll(".opt")[k]);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") turn(live.current.page - 1);
      else return;
      e.preventDefault();
    };
    let last = 0, sum = 0, at = 0;
    const wheel = (e) => {
      if (busy) return;
      const b = box.current;
      if (b && b.scrollHeight > b.clientHeight + 4 && b.contains(e.target)) return;
      const t = performance.now();
      if (t - at > 220) sum = 0;
      at = t;
      sum += e.deltaY;
      if (Math.abs(sum) < 60 || t - last < 1100) return;
      last = t;
      sum > 0 ? next() : turn(live.current.page - 1);
      sum = 0;
    };
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: true });
    return () => (window.removeEventListener("keydown", key), window.removeEventListener("wheel", wheel));
  }, [busy, next, turn, answer]);

  const pen = useRef(null);
  const draw = {
    onPointerDown: (e) => ((pen.current = [e.clientX, e.clientY]), e.currentTarget.setPointerCapture(e.pointerId), field.current?.scribble(...pen.current, ...pen.current)),
    onPointerMove: (e) => pen.current && (field.current.scribble(...pen.current, e.clientX, e.clientY), (pen.current = [e.clientX, e.clientY])),
    onPointerUp: () => (pen.current = null),
    onPointerCancel: () => (pen.current = null),
  };

  return (
    <>
      <div className="pad" inert={busy ? "" : undefined}>
        <div className="sheet" ref={sheet}>
          <canvas ref={print} className="cv" aria-hidden="true" />
          <canvas ref={pencil} className="cv cv--pencil" aria-hidden="true" {...draw} />
          {ready && (
            <main className="q" ref={box} key={page}>
              {page === 0 && (
                <form onSubmit={(e) => (e.preventDefault(), turn(1))}>
                  <h1>The Taki Admission Test</h1>
                  <p className="lead">Nine questions about Abid Rad Taki. He got into IBA with a test. Now it's your turn.</p>
                  <label className="field"><span>Candidate's name</span><input value={name} maxLength={12} onChange={(e) => setName(e.target.value)} autoComplete="off" spellCheck="false" /></label>
                  <p className="fine">Type it and watch the sheet. It isn't saved or sent anywhere.</p>
                  <div className="acts"><button className="btn">Start the test</button><button type="button" className="lnk" onClick={() => setText(true)}>Skip to the answers</button></div>
                  <p className="pen">You can draw on the bubbles too.</p>
                </form>
              )}
              {item && (
                <>
                  <h1 className={item.q.length > 60 ? "is-long" : ""}><span className="num">{page}.</span> {item.q}</h1>
                  {item.options && (
                    <div className={`opts ${item.digits ? "opts--digits" : ""}`}>
                      {item.options.map((o, i) => (
                        <button key={o} className={`opt ${pick === i ? "is-pick" : ""}`} onClick={(e) => answer(i, e.currentTarget)} aria-disabled={done} aria-pressed={pick === i}>
                          <span className="bub">{item.digits ? i + 1 : L(i)}<Shade on={pick === i} />{done && i === item.right && <Mark ok />}{done && pick === i && i !== item.right && <Mark />}</span>
                          <span className={item.digits ? "sr" : ""}>{o}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {item.videos && (
                    <div className="vids">
                      {item.videos.map((v, i) => (
                        <button key={v.id} className={`opt ${pick === i ? "is-pick" : ""}`} aria-label={v.title} aria-pressed={pick === i} onClick={(e) => answer(i, e.currentTarget)}>
                          <img src={thumb(v.id)} alt="" /><span className="bub">{L(i)}<Shade on={pick === i} /></span>
                        </button>
                      ))}
                    </div>
                  )}
                  {done && (
                    <div className="ans" aria-live="polite">
                      <p className="pen">{item.right == null || pick === item.right ? item.yes : item.no}</p>
                      <p>{item.body}</p>
                      {item.more && (
                        <>
                          <div className="more">{item.more.map(([t], i) => <button key={t} aria-pressed={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{t}</button>)}</div>
                          {open >= 0 && <p className="more__p">{item.more[open][1]} {item.more[open][2] && <a href={item.more[open][2]} target="_blank" rel="noreferrer">Open it</a>}</p>}
                        </>
                      )}
                    </div>
                  )}
                  <div className="acts">
                    {done && item.videos && <button className="btn btn--red" onClick={() => setVideo(pick)}>Watch it</button>}
                    {done ? <button className="btn" onClick={next}>{page === PAPER.length ? "Hand it in" : "Next question"}</button> : !item.videos && <button className="lnk" onClick={next}>Just show me the answer</button>}
                  </div>
                </>
              )}
              {page === END && (
                <>
                  <h1>{name.trim() ? `${name.trim()}, you got ${score} out of ${MARKS}.` : `You got ${score} out of ${MARKS}.`}</h1>
                  <p className="pen">{score === MARKS ? "Full marks. Have we met?" : score >= MARKS / 2 ? "You pass." : "No problem. Now you know me."}</p>
                  <p className="lead">Your turn to ask the questions. Tell me what you're working on: a collaboration, content, teaching or a business idea.</p>
                  <ul className="links">{links.map(([n, h], i) => <li key={n}><span className="bub">{L(i)}</span>{h ? <a href={h} target="_blank" rel="noreferrer">{n}</a> : <span>{n} <small>link coming</small></span>}</li>)}</ul>
                  <div className="acts"><button className="btn" onClick={() => (setPicks({}), turn(0))}>Take it again</button><button className="lnk" onClick={() => setText(true)}>Read all the answers</button></div>
                </>
              )}
            </main>
          )}
        </div>
        {/* the black timing marks on the edge of a real answer sheet, used as the menu */}
        {ready && (
          <nav className="marks" aria-label="Questions">
            {Array.from({ length: END + 1 }, (_, i) => {
              const n = i === 0 ? "Cover" : i === END ? "Contact" : `Question ${i}`;
              return <button key={i} aria-current={i === page ? "page" : undefined} aria-label={n} onClick={() => turn(i)}><i /><span>{i === 0 || i === END ? n : i}</span></button>;
            })}
          </nav>
        )}
      </div>
      {text && <Plain onClose={() => setText(false)} />}
      {video != null && <Video v={VIDEOS[video]} onClose={() => setVideo(null)} />}
    </>
  );
}

const Shade = ({ on }) => on && <svg className="shade" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M8 14 L20 5 L7 23 L30 7 L8 31 L35 13 L13 36 L36 21 L22 37 L35 29" /></svg>;
const Mark = ({ ok }) => (
  <svg className={`mark ${ok ? "" : "mark--x"}`} viewBox="0 0 80 80" aria-hidden="true">
    {ok ? <><path pathLength="1" d="M58 12C36 2 8 14 8 41c0 22 22 34 42 28 20-5 28-26 19-43C63 14 49 8 36 9" /><title>Correct</title></> : <path pathLength="1" d="M14 16C30 34 48 50 67 65M66 13C50 30 30 50 13 68" />}
  </svg>
);

function Video({ v, onClose }) {
  const b = useRef(null);
  useEffect(() => b.current.focus(), []);
  return (
    <div className="vid" role="dialog" aria-modal="true" aria-label={v.title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="vid__box">
        {/* VITE_PREVIEW is only set for the private preview, where YouTube can't be embedded */}
        {import.meta.env.VITE_PREVIEW ? (
          <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><img src={thumb(v.id)} alt="" /><span className="btn btn--red">Watch on YouTube</span></a>
        ) : (
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        )}
      </div>
      <p>{v.title}</p>
      <button ref={b} className="btn" onClick={onClose}>Back to the test</button>
    </div>
  );
}
