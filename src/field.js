/* The answer sheet: every bubble on the page.
   One canvas holds the printed bubbles, one holds what has been shaded in. */
const INK = "#138a5e", GRAPHITE = [43, 45, 52], RED = [214, 32, 39];
export const SERIF = '"STIX Two Text", "Noto Serif Bengali", serif';
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const images = {};
export const load = (src) =>
  (images[src] ||= new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  }));

export class Field {
  constructor(print, pencil, still) {
    Object.assign(this, { print, pencil, still, holes: [], token: 0, area: [0, 0, 1, 1] });
    // tooth of the paper, rubbed out of everything drawn in pencil
    const g = document.createElement("canvas");
    g.width = g.height = 160;
    const c = g.getContext("2d");
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = `rgba(0,0,0,${Math.random() * 0.42})`;
      const x = Math.random() * 160, y = Math.random() * 160;
      c.fillRect(x, y, 1 + Math.random() * 3.5, 0.8);
    }
    this.grain = g;
  }
  resize(w, h) {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cell = w < 700 ? 8 : Math.max(10, Math.round(w / 140));
    this.cols = Math.ceil(w / this.cell);
    this.rows = Math.ceil(h / this.cell);
    [this.print, this.pencil].forEach((c) => ((c.width = w * this.dpr), (c.height = h * this.dpr)));
    const n = this.cols * this.rows;
    this.from = new Float32Array(n);
    this.to = new Float32Array(n);
    this.now = new Float32Array(n);
    this.doodle = new Float32Array(n);
    this.delay = new Float32Array(n);
    this.rgb = new Uint8Array(n * 3);
    this.hole = new Uint8Array(n);
  }
  /* rectangles the bubbles keep clear of, and the free area pictures go in */
  layout(holes, area) {
    this.area = area;
    const { cell, cols, rows } = this;
    this.hole.fill(0);
    holes.forEach(([x, y, w, h]) => {
      for (let r = Math.max(0, Math.floor(y / cell)); r < Math.min(rows, Math.ceil((y + h) / cell)); r++)
        for (let c = Math.max(0, Math.floor(x / cell)); c < Math.min(cols, Math.ceil((x + w) / cell)); c++) this.hole[r * cols + c] = 1;
    });
    const g = this.print.getContext("2d"), R = cell * 0.4;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    g.strokeStyle = g.fillStyle = INK;
    g.globalAlpha = 0.5;
    g.lineWidth = 0.7;
    g.beginPath();
    this.each((i, x, y) => (g.moveTo(x + R, y), g.arc(x, y, R, 0, 7)));
    g.stroke();
    g.globalAlpha = 0.62;
    g.font = `600 ${cell * 0.5}px Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    this.each((i, x, y) => g.fillText("ABCD"[(i % cols) % 4], x, y + cell * 0.03));
    this.draw();
  }
  each(f) {
    for (let i = 0; i < this.now.length; i++) if (!this.hole[i]) f(i, ((i % this.cols) + 0.5) * this.cell, (((i / this.cols) | 0) + 0.5) * this.cell);
  }
  /* paint(g, cols, rows) onto a tiny canvas; each pixel becomes one bubble */
  async picture(p) {
    const { cell } = this, [ax, ay, aw, ah] = this.area;
    const c0 = Math.ceil(ax / cell), r0 = Math.ceil(ay / cell), C = Math.max(1, Math.floor(aw / cell)), R = Math.max(1, Math.floor(ah / cell));
    const S = 4, k = document.createElement("canvas");
    k.width = C * S;
    k.height = R * S;
    const g = k.getContext("2d", { willReadFrequently: true });
    g.scale(S, S);
    let mode = "ink";
    if (p.text) {
      const s0 = 100;
      g.font = `700 ${s0}px ${SERIF}`;
      const m = g.measureText(p.text), w = m.width, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const s = Math.min((C * 0.9) / w, (R * 0.62) / h) * s0;
      g.font = `700 ${s}px ${SERIF}`;
      const q = g.measureText(p.text);
      g.fillText(p.text, (C - q.width) / 2, R / 2 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2);
    } else if (p.triangle) {
      const s = Math.min(C * 0.84, R * 0.9), h = s * 0.866, y = (R - h) / 2;
      g.lineWidth = s * 0.13;
      g.lineJoin = "miter";
      g.beginPath();
      g.moveTo(C / 2, y + s * 0.1);
      g.lineTo(C / 2 + s * 0.4, y + h - s * 0.07);
      g.lineTo(C / 2 - s * 0.4, y + h - s * 0.07);
      g.closePath();
      g.stroke();
    } else if (p.blocks) {
      const wide = C > R * 1.1 ? 10 : 8, high = Math.ceil(p.of / wide), b = Math.max(2, Math.floor(Math.min((C * 0.92) / wide, (R * 0.86) / high)));
      const x0 = Math.floor((C - wide * b) / 2), y0 = Math.floor((R - high * b) / 2);
      for (let i = 0; i < p.blocks; i++) {
        g.fillStyle = i < p.red ? "#d62027" : "#2b2d34";
        g.fillRect(x0 + (i % wide) * b, y0 + ((i / wide) | 0) * b, b - 1, b - 1);
      }
      mode = "colour-ink";
    } else if (p.photo) {
      const img = await load(p.photo), [sx, sy, sw, sh] = (p.crop || [0, 0, 1, 1]).map((v, i) => v * (i % 2 ? img.height : img.width));
      const cover = p.crop, z = (cover ? Math.max : Math.min)(C / sw, R / sh);
      const w = sw * z, h = sh * z;
      g.drawImage(img, sx, sy, sw, sh, (C - w) / 2, (R - h) / 2, w, h);
      mode = p.crop ? "tone" : "colour";
      if (p.crop) {
        // a portrait fades into the empty sheet instead of ending in a box
        g.globalCompositeOperation = "destination-in";
        g.translate(C / 2, R * 0.5);
        g.scale(C * 0.52, R * 0.54);
        const v = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        v.addColorStop(0.6, "#000");
        v.addColorStop(1, "transparent");
        g.fillStyle = v;
        g.fillRect(-2, -2, 4, 4);
      }
    }
    const d = g.getImageData(0, 0, C * S, R * S).data;
    return { c0, r0, C, R, S, d, mode };
  }
  async show(p, origin = [this.w / 2, this.h / 2], quick) {
    const token = ++this.token, pic = await this.picture(p);
    if (token !== this.token) return false;
    const { cols, rows, to, from, now, delay, rgb } = this;
    from.set(now);
    to.fill(0);
    const { c0, r0, C, R, S, d, mode } = pic;
    for (let r = 0; r < R; r++)
      for (let c = 0; c < C; c++) {
        if (r + r0 >= rows || c + c0 >= cols) continue;
        let a = 0, x = 0, y = 0, z = 0;
        for (let v = 0; v < S; v++)
          for (let u = 0; u < S; u++) {
            const o = ((r * S + v) * C * S + c * S + u) * 4, q = d[o + 3] / 255;
            a += q;
            x += d[o] * q;
            y += d[o + 1] * q;
            z += d[o + 2] * q;
          }
        if (!a) continue;
        const i = (r + r0) * cols + c + c0, col = [x / a, y / a, z / a];
        a /= S * S;
        let v = a > 0.45 ? 1 : a > 0.2 ? 0.45 : 0;
        if (mode === "tone") {
          const L = (0.3 * col[0] + 0.59 * col[1] + 0.11 * col[2]) / 255;
          v = Math.max(0, Math.min(1.2, (0.8 - L) / 0.72)) * a;
        } else if (mode === "colour") {
          const L = Math.min(...col) / 255;
          v = L > 0.93 ? 0.25 : 1.12;
        }
        to[i] = v * (p.light || 1);
        const k = mode.startsWith("colour") ? col : GRAPHITE;
        if (v > 0) rgb.set(k, i * 3);
      }
    const speed = quick ? 0.25 : 0.62;
    for (let i = 0; i < delay.length; i++) {
      const x = ((i % cols) + 0.5) * this.cell - origin[0], y = (((i / cols) | 0) + 0.5) * this.cell - origin[1];
      delay[i] = Math.hypot(x, y) * speed + ((i * 7919) % 97) * 1.6;
    }
    this.run();
    return true;
  }
  async play(frames, origin) {
    if (this.still) return this.show(frames[frames.length - 1], origin);
    for (const f of frames) {
      if (!(await this.show(f, origin))) return;
      const t = this.token;
      if (f.hold) await new Promise((r) => setTimeout(r, f.hold + 700));
      if (t !== this.token) return;
    }
  }
  run() {
    cancelAnimationFrame(this.raf);
    const t0 = performance.now(), T = this.still ? 0 : 420;
    const step = () => {
      const t = performance.now() - t0;
      let busy = false;
      for (let i = 0; i < this.now.length; i++) {
        const k = T ? ease((t - this.delay[i]) / T) : 1;
        if (k < 1 && this.from[i] !== this.to[i]) busy = true;
        this.now[i] = this.from[i] + (this.to[i] - this.from[i]) * k;
      }
      this.draw();
      if (busy) this.raf = requestAnimationFrame(step);
    };
    step();
  }
  draw() {
    const g = this.pencil.getContext("2d"), R = this.cell * 0.47, { now, doodle, rgb } = this;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, this.w, this.h);
    let last = -1;
    this.each((i, x, y) => {
      const v = Math.max(now[i], doodle[i]);
      if (v < 0.04) return;
      const drawn = doodle[i] > now[i], o = i * 3, key = drawn ? 2829620 : (rgb[o] << 16) | (rgb[o + 1] << 8) | rgb[o + 2];
      if (key !== last) {
        if (last >= 0) g.fill();
        g.fillStyle = `rgb(${key >> 16},${(key >> 8) & 255},${key & 255})`;
        g.beginPath();
        last = key;
      }
      const r = R * Math.sqrt(Math.min(1.25, v));
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, 7);
    });
    if (last >= 0) g.fill();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = g.createPattern(this.grain, "repeat");
    g.fillRect(0, 0, this.w, this.h);
  }
  /* visitors can shade bubbles themselves */
  scribble(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (this.cell / 2)) || 1;
    for (let k = 0; k <= n; k++) {
      const c = Math.floor((x0 + ((x1 - x0) * k) / n) / this.cell), r = Math.floor((y0 + ((y1 - y0) * k) / n) / this.cell);
      if (c >= 0 && r >= 0 && c < this.cols && r < this.rows) this.doodle[r * this.cols + c] = 1;
    }
    this.draw();
  }
  clear() {
    this.doodle.fill(0);
    this.now.fill(0);
    this.to.fill(0);
    this.token++;
    cancelAnimationFrame(this.raf);
    this.draw();
  }
}
