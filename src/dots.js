/* Canvas drawing for the films. Everything is a pure function of the
   playhead, so scrubbing backwards works exactly like playing forwards. */
export function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function pixels(W, H, paint) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  paint(g);
  const d = g.getImageData(0, 0, W, H).data;
  return (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[((y | 0) * W + (x | 0)) * 4 + 3] > 120;
}
export function textMask(text, W, H, box) {
  return pixels(W, H, (g) => {
    const f = (s) => (g.font = `900 ${s}px Archivo, sans-serif`);
    f(100);
    const size = Math.min((box.w / g.measureText(text).width) * 100, box.h / 0.72);
    f(size);
    g.textAlign = "center";
    g.fillText(text, box.x + box.w / 2, box.y + box.h / 2 + size * 0.35);
  });
}
/* n points spread evenly inside a mask */
export function fill(inside, box, n) {
  let lo = 2, hi = Math.max(box.w, box.h) / 2, pts = [];
  const lattice = (s) => {
    const out = [];
    let r = 0;
    for (let y = box.y + s / 2; y < box.y + box.h; y += s * 0.87, r++)
      for (let x = box.x + (r % 2 ? s : s / 2); x < box.x + box.w; x += s) if (inside(x, y)) out.push([x, y]);
    return out;
  };
  for (let i = 0; i < 16; i++) {
    const m = (lo + hi) / 2;
    pts = lattice(m);
    pts.length > n ? (lo = m) : (hi = m);
  }
  pts = lattice(hi);
  const gap = hi;
  if (!pts.length) pts = [[box.x + box.w / 2, box.y + box.h / 2]];
  const base = pts.length;
  while (pts.length < n) pts.push(pts[pts.length % base]);
  return { pts, gap };
}

/* 300 dots that rearrange from one shape to the next */
export function dotFilm(canvas, N, shapes) {
  const g = canvas.getContext("2d");
  let W, H, dpr, S;
  const r = seeded(11);
  const jit = Array.from({ length: N }, () => [r(), r(), r()]);
  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const min = Math.min(W, H);
    S = shapes(W, H).map((sh, k) => {
      const f = sh.pts ? sh : fill(sh.inside, sh.box, N);
      // shuffle so dots cross the screen instead of sliding in rows
      const rr = seeded(k * 97 + 5);
      const pts = f.pts.map((p) => [rr(), p]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
      return { pts, size: sh.size || Math.max(min * 0.006, f.gap * 0.42) };
    });
  };
  resize();
  return {
    resize,
    draw(s, color) {
      const k = Math.min(S.length - 1, Math.floor(s)), n = Math.min(S.length - 1, k + 1), t = s - k;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = color;
      const A = S[k], B = S[n];
      for (let i = 0; i < N; i++) {
        const [a, b, c] = jit[i];
        const e = ease(clamp((t - a * 0.45) / 0.55));
        const p = A.pts[i], q = B.pts[i], arc = Math.sin(e * Math.PI);
        const x = p[0] + (q[0] - p[0]) * e + arc * (b - 0.5) * W * 0.22;
        const y = p[1] + (q[1] - p[1]) * e + arc * (c - 0.5) * H * 0.3;
        g.beginPath();
        g.arc(x, y, A.size + (B.size - A.size) * e, 0, 7);
        g.fill();
      }
    },
  };
}

/* A full-screen exam answer sheet. Bubbles get filled in to spell things. */
export function sheetFilm(canvas, words) {
  const g = canvas.getContext("2d");
  let W, H, dpr, u, cols, rows, masks, ord;
  const resize = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    u = Math.max(15, Math.sqrt((W * H) / 1500));
    cols = Math.ceil(W / u) + 1;
    rows = Math.ceil(H / u) + 1;
    masks = words(W, H).map((w) => (w ? textMask(w.text, W, H, w.box) : () => false));
    const r = seeded(3);
    ord = Array.from({ length: cols * rows }, (_, i) => ((i / cols) | 0) / rows * 0.6 + r() * 0.4);
  };
  resize();
  return {
    resize,
    draw(s) {
      const k = Math.min(masks.length - 1, Math.floor(s)), n = Math.min(masks.length - 1, k + 1), t = s - k;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.lineWidth = Math.max(1, u * 0.05);
      g.strokeStyle = "rgba(190,20,90,.55)";
      g.font = `600 ${u * 0.36}px Archivo, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let i = 0; i < cols * rows; i++) {
        const x = (i % cols) * u + u * 0.4, y = ((i / cols) | 0) * u + u * 0.4;
        const a = masks[k](x, y), b = masks[n](x, y);
        const e = clamp((t - ord[i] * 0.8) / 0.2);
        const on = a ? (b ? 1 : 1 - e) : b ? e : 0;
        if (on < 1) {
          g.beginPath();
          g.arc(x, y, u * 0.38, 0, 7);
          g.stroke();
          g.fillStyle = "rgba(190,20,90,.6)";
          g.fillText("ABCD"[(i % cols) % 4], x, y + u * 0.02);
        }
        if (on > 0) {
          g.fillStyle = "#14060c";
          g.beginPath();
          g.arc(x, y, u * 0.43 * on, 0, 7);
          g.fill();
        }
      }
    },
  };
}
