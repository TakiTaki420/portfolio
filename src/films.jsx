import { ABOUT, AS_OF, VIDEOS, YT_WORKFLOW, FUNNEL, EVENTS, TRIBHUJ, PROJECTS, AD_CAMPAIGN, COMPETITION } from "./content.js";
import { Fit, Lines } from "./ui.jsx";
import { dotFilm, sheetFilm, textMask, seeded } from "./dots.js";

/* ============================================================
   THE FILMS
   scenes: [chapter name, seconds, what's on screen]
   Scenes are hard cuts. build() adds the movement inside them;
   `at(n)` is the time scene n starts. It may return a function
   that draws the canvas for the current playhead.
   ============================================================ */

const pop = (tl, sel, t, o = {}) => tl.fromTo(sel, { scale: 1.35 }, { scale: 1, duration: 0.45, ease: "expo.out", ...o }, t);
const chars = (tl, sel, t, o = {}) => tl.fromTo(`${sel} .ch`, { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: "expo.out", stagger: 0.035, ...o }, t);
const cap = (tl, sel, t) => tl.fromTo(sel, { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "expo.out" }, t);

/* ---------------- WHO IS TAKI ---------------- */
const taki = {
  bg: "#ff3a20", fg: "#fff",
  scenes: [...["Start", "IBA", "Building"].map((n, i) => [n, 7.5, (
    <div className={`s-letter s-letter--${i}`} key={i}>
      <span className="s-letter__big">{"TAK"[i]}</span>
      <p className="say">{ABOUT[i]}</p>
    </div>
  )]),
  ["Right now", 7, (
    <div className="s-letter s-letter--3">
      <span className="s-letter__big">I</span>
      <div>
        <p className="say say--s">Right now I'm</p>
        <ul className="say now">
          <li>working on multiple businesses</li>
          <li>documenting it all on YouTube</li>
          <li>planning the next Tribhuj batch for 2027</li>
          <li>studying for my BBA at IBA</li>
        </ul>
      </div>
    </div>
  )]],
  build(tl, at) {
    [0, 1, 2, 3].forEach((i) => {
      const s = `.s-letter--${i}`;
      tl.fromTo(`${s} .s-letter__big`, { fontStretch: "62%", scaleY: 1.5 }, { fontStretch: "125%", scaleY: 1, duration: 0.8, ease: "elastic.out(1,.6)" }, at(i))
        .to(`${s} .s-letter__big`, { rotate: i % 2 ? 5 : -5, duration: 6, ease: "none" }, at(i) + 0.8);
      cap(tl, `${s} .say`, at(i) + 0.25);
    });
    tl.fromTo(".now li", { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.55, ease: "expo.out" }, at(3) + 0.8);
  },
};

/* ---------------- YOUTUBE ---------------- */
const SPOTS = [[2, 4, -7], [36, -3, 4], [70, 5, 8], [-4, 38, 6], [74, 40, -6], [6, 71, 5], [60, 72, -4]];
const youtube = {
  bg: "#ffd60a", fg: "#0c0b06",
  scenes: [
    ["Age 15", 5, (
      <div className="s-num a15">
        <Lines lines={["15"]} h={0.68} wdth={125} />
        <p className="say">I was 15 when I started a Brawl Stars channel, inspired by creators like PewDiePie.</p>
      </div>
    )],
    ["Monetised", 4, (
      <div className="s-num mon inv-red">
        <Lines lines={["2.5", "MONTHS"]} h={0.72} wdth={110} />
        <p className="say">That's how long it took to get monetised.</p>
      </div>
    )],
    ["17K", 5, (
      <div className="s-num k17">
        <span className="count" data-to="17">0K</span>
        <p className="say">17,000 subscribers in the first seven months.</p>
      </div>
    )],
    ["The break", 4.5, (
      <div className="s-break">
        <p>Then I stopped. For a year.</p>
      </div>
    )],
    ["51K", 4.5, (
      <div className="s-num k51 inv-red">
        <Lines lines={["51K"]} h={0.72} wdth={125} />
        <p className="say">I came back, and the channel grew to its peak: 51K subscribers.</p>
      </div>
    )],
    ["16M+", 5.5, (
      <div className="s-views">
        {VIDEOS.map((v, i) => (
          <img key={v.id} src={`./images/yt/${v.id}.jpg`} alt="" style={{ left: `${SPOTS[i][0]}%`, top: `${SPOTS[i][1]}%`, rotate: `${SPOTS[i][2]}deg` }} />
        ))}
        <div className="s-views__n">
          <Fit text="16M+" w={0.62} h={0.36} wdth={100} />
          <span>views, as of {AS_OF.youtube}</span>
        </div>
      </div>
    )],
    ...YT_WORKFLOW.map((w, i) => [w.title, 4.2, (
      <div className={`s-num how how${i} ${i % 2 ? "inv" : ""}`} key={i}>
        <Lines
          lines={[["FIND THE", "ANGLE"], ["WRITE", "THE HOOK"], ["CUT FOR", "PACE"], ["TITLE +", "THUMBNAIL"]][i]}
          tall={[["FIND", "THE", "ANGLE"], ["WRITE", "THE", "HOOK"], ["CUT", "FOR", "PACE"], ["TITLE", "+ THUMB", "NAIL"]][i]}
          h={0.7} wdth={90}
        />
        <p className="say">{w.body}</p>
      </div>
    )]),
  ],
  build(tl, at, root) {
    pop(tl, ".a15 .lines", at(0), { ease: "elastic.out(1,.5)", duration: 0.9 });
    chars(tl, ".mon", at(1));
    const n = root.querySelector(".k17 .count"), o = { v: 0 };
    tl.fromTo(o, { v: 0 }, { v: 17, duration: 2.6, ease: "power2.in", onUpdate: () => (n.textContent = `${Math.round(o.v)}K`) }, at(2))
      .fromTo(n, { scale: 0.08 }, { scale: 1, duration: 2.6, ease: "power2.in" }, at(2))
      .fromTo(n, { rotate: 0 }, { rotate: -4, duration: 0.5, ease: "elastic.out(1,.4)" }, at(2) + 2.6);
    tl.fromTo(".s-break p", { opacity: 0 }, { opacity: 1, duration: 0.6 }, at(3) + 0.9);
    pop(tl, ".k51 .lines", at(4), { duration: 0.8, ease: "elastic.out(1,.45)" });
    tl.fromTo(".s-views img", { scale: 0, x: (i) => (50 - SPOTS[i][0]) * 6, y: (i) => (50 - SPOTS[i][1]) * 5 }, { scale: 1, x: 0, y: 0, duration: 0.7, stagger: 0.09, ease: "back.out(1.5)" }, at(5));
    pop(tl, ".s-views__n", at(5) + 0.7);
    [0, 1, 2, 3].forEach((i) => chars(tl, `.how${i}`, at(6 + i)));
    [".a15 .say", ".mon .say", ".k17 .say", ".k51 .say", ".how0 .say", ".how1 .say", ".how2 .say", ".how3 .say"].forEach((s, i) =>
      cap(tl, s, at([0, 1, 2, 4, 6, 7, 8, 9][i]) + (i === 2 ? 2.7 : 0.4)));
  },
};

/* ---------------- IBA ---------------- */
const mid = (W, H, w, h, cy = 0.44) => ({ x: (W * (1 - w)) / 2, y: H * cy - (H * h) / 2, w: W * w, h: H * h });
const iba = {
  bg: "#ffb3d1", fg: "#14060c",
  canvas: true,
  scenes: [
    ["The exam", 4, <p className="say tag tag--c">To get into IBA, you sit the exam.</p>],
    ["#8", 5.5, <p className="say tag">I ranked 8th in the BBA admission.</p>],
    ["BBA 34", 5, <p className="say tag">So now I study at the Institute of Business Administration, University of Dhaka.</p>],
    ["What next", 5, <p className="say tag tag--c">Then I turned around and started helping the people sitting it after me.</p>],
  ],
  build(tl, at, root, cv) {
    const o = { s: 0 };
    const f = sheetFilm(cv, (W, H) => {
      const tall = H > W;
      return [null, { text: "#8", box: mid(W, H, tall ? 0.92 : 0.7, 0.72) }, { text: "34", box: mid(W, H, tall ? 0.92 : 0.8, 0.62, 0.4) }, null];
    });
    tl.to(o, { s: 1, duration: 1.9, ease: "none" }, at(1)).to(o, { s: 2, duration: 1.7, ease: "none" }, at(2)).to(o, { s: 3, duration: 1.4, ease: "none" }, at(3));
    cap(tl, ".tag", 0);
    return { resize: f.resize, draw: () => f.draw(o.s) };
  },
};

/* ---------------- TRIBHUJ ---------------- */
const halves = (t) => {
  const w = t.split(" "), k = Math.ceil(w.length / 2);
  return w.length < 2 ? [t] : [w.slice(0, k).join(" "), w.slice(k).join(" ")];
};
const big = EVENTS.filter((e) => e.count);
const tribhuj = {
  bg: "#00a651", fg: "#fff",
  canvas: true,
  scenes: [
    ["Empty room", 5, <p className="say tag">{COMPETITION.intro}</p>],
    ["The name", 5, (
      <div className="tag tag--row">
        <span className="bn" lang="bn">ত্রিভুজ</span>
        <p className="say">Tribhuj. Bangla for triangle, and the name of the IBA admission prep I started after ranking 8th.</p>
      </div>
    )],
    ...FUNNEL.map((s) => [s.stage, 5.2, (
      <div className="s-fun" key={s.stage}>
        <Lines lines={[s.title.toUpperCase()]} tall={halves(s.title.toUpperCase())} w={0.94} h={0.15} wdth={70} />
        <p className="say">{s.body}</p>
      </div>
    )]),
    ...big.map((e) => [e.title, 3.8, <p className="say tag" key={e.title}><b>{e.title}.</b> {e.body}</p>]),
    ["300+", 6, (
      <p className="say tag">
        <b>300+ students mentored.</b> Plus 1.2K followers on Facebook and 500 on Instagram, all from zero. {TRIBHUJ.next}.{" "}
        <a href={TRIBHUJ.instagram} target="_blank" rel="noreferrer">See Tribhuj on Instagram</a>
      </p>
    )],
  ],
  build(tl, at, root, cv) {
    const N = 300, o = { s: 0 };
    const f = dotFilm(cv, N, (W, H) => {
      const m = Math.min(W, H), tall = H > W;
      const cx = W / 2, cy = H * 0.42;
      const one = { pts: Array.from({ length: N }, () => [cx, cy]), size: m * 0.022 };
      const tb = Math.min(W * 0.86, H * 0.72), th = tb * 0.866, ty = H * 0.4 - th / 2;
      const tri = { box: { x: cx - tb / 2, y: ty, w: tb, h: th }, inside: (x, y) => y > ty && y < ty + th && Math.abs(x - cx) < ((y - ty) / th) * (tb / 2) };
      // the funnel gets narrower with each stage
      const stage = (k) => {
        const w = W * (tall ? 0.9 : 0.8) * (1 - k * 0.19), h = H * 0.4 * (1 - k * 0.06), y = H * 0.27 - h / 2;
        return { box: { x: cx - w / 2, y, w, h }, inside: (x, yy) => Math.abs(x - cx) < (w / 2) * (1 - ((yy - y) / h) * 0.28) };
      };
      const num = (t) => {
        const box = mid(W, H, 0.9, tall ? 0.4 : 0.66, 0.4);
        return { box, inside: textMask(t, W, H, box) };
      };
      return [one, tri, ...FUNNEL.map((_, k) => stage(k)), ...big.map((e) => num(`${e.count}+`)), num("300+")];
    });
    const last = 2 + FUNNEL.length + big.length;
    for (let i = 1; i <= last; i++) tl.to(o, { s: i, duration: 1.5, ease: "none" }, at(i));
    FUNNEL.forEach((_, i) => chars(tl, `[data-s="${i + 2}"]`, at(i + 2), { stagger: 0.015 }));
    return { resize: f.resize, draw: () => f.draw(o.s, "#fff") };
  },
};

/* ---------------- ADS: every note is one thousand taka ---------------- */
const { spend, revenue, currency } = AD_CAMPAIGN;
const note = (i, c = "") => <i key={i} className={`note ${c}`}><b>{currency}1K</b></i>;
const ads = {
  bg: "#c4b1ff", fg: "#120a2e",
  scenes: [
    ["৳11K in", 5, (
      <div className="s-notes in">
        <div className="notes notes--in">{Array.from({ length: spend }, (_, i) => note(i))}</div>
        <p className="say tag"><b>I put in {currency}{spend}K.</b> One note is one thousand taka.</p>
      </div>
    )],
    ["The ads", 5.5, (
      <div className="s-num adcopy inv">
        <Lines lines={["OFFER. COPY.", "FORM. TARGET."]} tall={["OFFER.", "COPY.", "FORM.", "TARGET."]} h={0.66} wdth={80} />
        <p className="say">Meta ads for Tribhuj's IBA English and Writing masterclasses. I did the offer, the copy, the lead form and the audience targeting.</p>
      </div>
    )],
    ["৳75K back", 6, (
      <div className="s-notes out">
        <div className="notes notes--out">{Array.from({ length: revenue }, (_, i) => note(i, i < spend ? "was" : ""))}</div>
        <p className="say tag"><b>{currency}{revenue}K came back.</b> The dark ones are what I spent.</p>
      </div>
    )],
    ["6.8×", 5, (
      <div className="s-num roas">
        <Lines lines={[`${Math.floor((revenue / spend) * 10) / 10}×`]} h={0.7} wdth={125} />
        <p className="say">Return on ad spend.</p>
      </div>
    )],
  ],
  build(tl, at) {
    const r = seeded(9);
    tl.fromTo(".notes--in .note", { y: -900, rotate: () => r() * 80 - 40 }, { y: 0, rotate: () => r() * 10 - 5, duration: 0.6, stagger: 0.12, ease: "bounce.out" }, at(0));
    chars(tl, ".adcopy", at(1), { stagger: 0.02 });
    tl.fromTo(".notes--out .note", { y: -1100, x: () => r() * 500 - 250, rotate: () => r() * 300 - 150 }, { y: 0, x: 0, rotate: () => r() * 6 - 3, duration: 0.8, stagger: 0.032, ease: "power3.out" }, at(2));
    pop(tl, ".roas .lines", at(3), { duration: 0.9, ease: "elastic.out(1,.45)" });
    [[".in .say", 0], [".adcopy .say", 1], [".out .say", 2], [".roas .say", 3]].forEach(([s, i]) => cap(tl, s, at(i) + (i === 2 ? 1.6 : 0.5)));
  },
};

/* ---------------- APPS: each name behaves like the thing it is ---------------- */
const P = Object.fromEntries(PROJECTS.map((p) => [p.name, p]));
const line = (n) => (
  <p className="say">
    {P[n].line} {P[n].href && <a href={P[n].href} target="_blank" rel="noreferrer">Open it</a>}
  </p>
);
const apps = {
  bg: "#2230ff", fg: "#fff",
  scenes: [
    ["Not an engineer", 5, (
      <div className="s-num noteng">
        <Lines lines={["I JUST KEEP", "GOING UNTIL", "IT WORKS."]} tall={["I JUST", "KEEP", "GOING", "UNTIL IT", "WORKS."]} h={0.74} wdth={85} />
        <p className="say">I design the thing, then build it with Claude Code. Here's what came out.</p>
      </div>
    )],
    ["Vocab", 5, <div className="s-num vocab inv"><Lines lines={["TRIBHUJ", "VOCAB"]} h={0.7} wdth={105} />{line("Tribhuj Vocab")}</div>],
    ["Writing Simulator", 5, <div className="s-num writing"><Lines lines={["WRITING", "SIMULATOR"]} h={0.7} wdth={90} />{line("Writing Simulator")}</div>],
    ["Money Tracker", 5, <div className="s-num money inv"><Lines lines={["MONEY", "TRACKER"]} h={0.7} wdth={105} />{line("Money Tracker")}</div>],
    ["Life Management", 5, <div className="s-num life"><Lines lines={["LIFE", "MANAGEMENT"]} h={0.7} wdth={95} />{line("Life Management")}</div>],
    ["Tribhuj website", 4.5, <div className="s-num site inv"><Lines lines={["TRIBHUJ", "WEBSITE"]} h={0.7} wdth={105} />{line("Tribhuj website")}</div>],
    ["This site", 5, (
      <div className="s-this">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div className="s-this__f box" key={i} style={{ "--i": i }}><Lines lines={["THIS", "SITE"]} h={0.9} w={0.96} wdth={125} /></div>
        ))}
        <p className="say tag">Designed by me, built with Claude Code.</p>
      </div>
    )],
  ],
  build(tl, at) {
    const r = seeded(21);
    chars(tl, ".noteng", at(0), { stagger: 0.02 });
    // vocab: a jumbled word finds its order
    tl.fromTo(".vocab .ch", { x: () => (r() - 0.5) * 900, y: () => (r() - 0.5) * 400, rotate: () => (r() - 0.5) * 360 }, { x: 0, y: 0, rotate: 0, duration: 1.3, stagger: 0.05, ease: "back.out(1.2)" }, at(1));
    // writing: typed one letter at a time
    tl.fromTo(".writing .ch", { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.11 }, at(2) + 0.2);
    // money: one line comes in, the other goes out and comes back
    tl.fromTo(".money .fit:nth-child(1)", { xPercent: -110 }, { xPercent: 0, duration: 0.9, ease: "expo.out" }, at(3))
      .fromTo(".money .fit:nth-child(2)", { xPercent: 110 }, { xPercent: 0, duration: 0.9, ease: "expo.out" }, at(3) + 0.3)
      .to(".money .fit:nth-child(1) .ch", { y: -18, duration: 0.25, stagger: 0.05, yoyo: true, repeat: 1 }, at(3) + 1.6);
    // life: a mess that tidies itself
    tl.fromTo(".life .ch", { rotate: () => (r() - 0.5) * 120, y: () => (r() - 0.5) * 260 }, { rotate: 0, y: 0, duration: 0.5, stagger: 0.12, ease: "expo.inOut" }, at(4) + 0.5);
    tl.fromTo(".site .lines", { scaleY: 0 }, { scaleY: 1, transformOrigin: "50% 100%", duration: 0.7, ease: "expo.out" }, at(5));
    tl.fromTo(".s-this", { "--z": 0 }, { "--z": 1, duration: 5, ease: "none" }, at(6));
    [".noteng", ".vocab", ".writing", ".money", ".life", ".site"].forEach((s, i) => cap(tl, `${s} .say`, at(i) + 0.6));
  },
};

export const FILM = { taki, youtube, iba, tribhuj, ads, apps };
