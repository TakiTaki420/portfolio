/* Everything painted in this world is drawn here, on canvases,
   in the colours and habits of Dhaka rickshaw and signboard art. */
import * as THREE from "three";

export const C = { pink: "#e0115f", blue: "#00708f", yellow: "#ffbe0b", green: "#0b9150", red: "#e6321c", cream: "#fff3d6", ink: "#1a0f1e", sky: "#39b7d6", violet: "#6a2c91" };
export const SCRIPT = "Shrikhand", SIGN = "'Baloo Da 2'";

export function rng(seed) {
  let s = seed % 2147483647 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
export function canvas(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  return c;
}
export function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const paintTex = (w, h, p) => tex(canvas(w, h, p));

function grain(g, w, h, a = 0.06, seed = 3) {
  const r = rng(seed);
  for (let i = 0; i < (w * h) / 260; i++) {
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 2);
  }
}
/* sign painter's lettering: block shade, outline, then the face */
export function letter(g, text, x, y, maxW, size, { font = SCRIPT, weight = 400, fill = C.yellow, shade = C.ink, line = null, depth = 0.07, align = "center" } = {}) {
  g.save();
  g.textAlign = align;
  g.textBaseline = "alphabetic";
  g.lineJoin = "round";
  g.font = `${weight} ${size}px ${font}`;
  const w = g.measureText(text).width;
  if (w > maxW) {
    size *= maxW / w;
    g.font = `${weight} ${size}px ${font}`;
  }
  const d = size * depth;
  g.fillStyle = g.strokeStyle = shade;
  g.lineWidth = size * 0.05;
  for (let i = d; i > 0; i -= 1.5) g.fillText(text, x + i, y + i);
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = size * 0.09;
    g.strokeText(text, x, y);
  }
  g.fillStyle = fill;
  g.fillText(text, x, y);
  g.restore();
  return size;
}
export function flower(g, x, y, r, petals, outer, inner, mid = C.yellow) {
  g.save();
  g.translate(x, y);
  [[r, outer], [r * 0.68, inner]].forEach(([q, col], k) => {
    g.fillStyle = col;
    for (let i = 0; i < petals; i++) {
      g.save();
      g.rotate(((i + k * 0.5) / petals) * Math.PI * 2);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(q * 0.5, -q * 0.35, q * 0.38, -q * 0.9, 0, -q);
      g.bezierCurveTo(-q * 0.38, -q * 0.9, -q * 0.5, -q * 0.35, 0, 0);
      g.fill();
      g.restore();
    }
  });
  g.fillStyle = mid;
  g.beginPath();
  g.arc(0, 0, r * 0.2, 0, 7);
  g.fill();
  g.restore();
}
function lotus(g, x, y, r) {
  [[1, C.pink], [0.78, "#ff6fa0"], [0.52, "#ffd0df"]].forEach(([k, c]) => {
    g.fillStyle = c;
    for (let i = -3; i <= 3; i++) {
      g.save();
      g.translate(x, y);
      g.rotate(i * 0.38);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(r * 0.34 * k, -r * 0.6 * k, 0, -r * k);
      g.quadraticCurveTo(-r * 0.34 * k, -r * 0.6 * k, 0, 0);
      g.fill();
      g.restore();
    }
  });
}
function peacock(g, x, y, s, flip) {
  g.save();
  g.translate(x, y);
  g.scale(flip ? -s : s, s);
  for (let ring = 0; ring < 3; ring++)
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.98 + (i / 10) * Math.PI * 0.72, d = 200 - ring * 48;
      const px = Math.cos(a) * d, py = Math.sin(a) * d;
      g.strokeStyle = C.green;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(px, py);
      g.stroke();
      [[25, "#0fae74"], [18, C.yellow], [12, C.blue], [6, C.ink]].forEach(([r, c]) => {
        g.fillStyle = c;
        g.beginPath();
        g.ellipse(px, py, r, r * 1.2, a + Math.PI / 2, 0, 7);
        g.fill();
      });
    }
  g.fillStyle = "#0a55b5";
  g.beginPath();
  g.moveTo(-34, 34);
  g.bezierCurveTo(-30, -34, 34, -14, 44, -92);
  g.bezierCurveTo(46, -122, 86, -122, 82, -88);
  g.bezierCurveTo(78, -30, 66, 48, 6, 58);
  g.bezierCurveTo(-14, 60, -32, 52, -34, 34);
  g.fill();
  g.fillStyle = C.yellow;
  g.beginPath();
  g.moveTo(82, -98);
  g.lineTo(106, -88);
  g.lineTo(81, -83);
  g.fill();
  g.strokeStyle = "#0a55b5";
  g.lineWidth = 4;
  for (let i = -1; i < 2; i++) {
    g.beginPath();
    g.moveTo(62, -112);
    g.lineTo(62 + i * 15, -144);
    g.stroke();
  }
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(68, -96, 7, 0, 7);
  g.fill();
  g.fillStyle = "#000";
  g.beginPath();
  g.arc(69, -96, 3.5, 0, 7);
  g.fill();
  g.restore();
}
export function border(g, w, h, t, a, b, dot) {
  g.lineWidth = t;
  g.strokeStyle = a;
  g.strokeRect(t / 2, t / 2, w - t, h - t);
  g.lineWidth = t * 0.22;
  g.strokeStyle = b;
  g.strokeRect(t * 1.15, t * 1.15, w - t * 2.3, h - t * 2.3);
  if (!dot) return;
  g.fillStyle = dot;
  const nx = Math.round(w / t / 1.3), ny = Math.round(h / t / 1.3);
  const d = (x, y) => (g.beginPath(), g.arc(x, y, t * 0.24, 0, 7), g.fill());
  for (let i = 0; i <= nx; i++) d(t / 2 + ((w - t) * i) / nx, t / 2), d(t / 2 + ((w - t) * i) / nx, h - t / 2);
  for (let i = 1; i < ny; i++) d(t / 2, t / 2 + ((h - t) * i) / ny), d(w - t / 2, t / 2 + ((h - t) * i) / ny);
}

/* the tin plate on the back of the rickshaw */
export const backboard = () =>
  paintTex(1600, 1000, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.7);
    sky.addColorStop(0, "#ff7a1a");
    sky.addColorStop(1, "#ffd84a");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h * 0.6);
    for (let i = 0; i < 28; i++) {
      g.fillStyle = i % 2 ? "rgba(230,50,28,.75)" : "rgba(255,225,90,.8)";
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, 1200, Math.PI + (i / 28) * Math.PI, Math.PI + ((i + 1) / 28) * Math.PI);
      g.fill();
    }
    g.fillStyle = "#fff3b0";
    g.beginPath();
    g.arc(0, 0, 250, Math.PI, 0);
    g.fill();
    g.restore();
    [["#0f7f86", 0.5, 60, 0.004], ["#0a5c74", 0.55, 40, 0.007]].forEach(([c, y, a, f]) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) g.lineTo(x, h * y + Math.sin(x * f + a) * a);
      g.lineTo(w, h);
      g.fill();
    });
    g.fillStyle = "#1a9cc4";
    g.fillRect(0, h * 0.66, w, h);
    g.strokeStyle = "rgba(255,255,255,.55)";
    g.lineWidth = 6;
    const r = rng(8);
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = h * (0.69 + r() * 0.28);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 40, y - 12, x + 80 + r() * 60, y);
      g.stroke();
    }
    peacock(g, 300, 640, 1.22, false);
    peacock(g, w - 300, 640, 1.22, true);
    [[170, 900, 120], [430, 930, 95], [w - 170, 900, 120], [w - 430, 930, 95], [w / 2, 945, 125]].forEach((a) => lotus(g, ...a));
    letter(g, "Taki", w / 2, 640, 900, 500, { fill: "#fff", line: C.pink, shade: "#5b0635", depth: 0.075 });
    border(g, w, h, 58, C.pink, "#fff", C.yellow);
    [[80, 80], [w - 80, 80], [80, h - 80], [w - 80, h - 80]].forEach(([x, y]) => flower(g, x, y, 92, 8, C.green, "#fff", C.red));
    grain(g, w, h, 0.05);
  });

/* hood: appliqué petals running out from the crown */
export const hood = () =>
  paintTex(2048, 1024, (g, w, h) => {
    const bands = [C.pink, C.yellow, C.blue, C.red, C.green, C.pink, "#ffdf6b"];
    const bh = h / bands.length;
    bands.forEach((c, k) => {
      g.fillStyle = c;
      g.fillRect(0, k * bh, w, h);
      const n = 24, pw = w / n, next = bands[(k + 1) % bands.length];
      for (let i = 0; i < n; i++) {
        g.fillStyle = next;
        g.beginPath();
        g.ellipse((i + 0.5) * pw, (k + 1) * bh, pw * 0.48, bh * 0.55, 0, Math.PI, 0);
        g.fill();
        flower(g, (i + 0.5) * pw, (k + 0.36) * bh, bh * 0.23, 6, "#fff", C.ink);
      }
    });
    grain(g, w, h, 0.05);
  });

/* apartment blocks. Returns the wall and a second picture of only the lit windows */
const WALLS = ["#ecc79a", "#8fc7bb", "#e9917a", "#f2d77f", "#a9c3e0", "#e3a3b8", "#c5d295", "#efe5d0"];
export function facade(i) {
  const r = rng(i * 733 + 19), W = 768, H = 1152, fl = 6, bays = 3 + (i % 2);
  const lit = canvas(W, H, (g) => (g.fillStyle = "#000", g.fillRect(0, 0, W, H)));
  const L = lit.getContext("2d");
  const wall = canvas(W, H, (g) => {
    g.fillStyle = WALLS[i % WALLS.length];
    g.fillRect(0, 0, W, H);
    for (let k = 0; k < 46; k++) {
      const x = r() * W, y = ((r() * fl) | 0) * (H / fl), a = g.createLinearGradient(0, y, 0, y + 190);
      a.addColorStop(0, "rgba(50,40,45,.30)");
      a.addColorStop(1, "rgba(50,40,45,0)");
      g.fillStyle = a;
      g.fillRect(x, y, 6 + r() * 34, 190);
    }
    const fh = H / fl, bw = W / bays, trim = [C.green, "#1d6f8c", "#a33a26", "#6b4a8a"][i % 4];
    for (let f = 0; f < fl; f++) {
      const y = f * fh;
      for (let b = 0; b < bays; b++) {
        const x = b * bw + bw * 0.14, w = bw * 0.72, t = y + fh * 0.2, h = fh * 0.56;
        const on = r() > 0.42, glow = ["#ffcf6e", "#ffe2a0", "#9fe7ff", "#ffb35a", "#b7ffcf"][(r() * 5) | 0];
        g.fillStyle = "#2b2430";
        g.fillRect(x, t, w, h);
        if (on) {
          L.fillStyle = glow;
          L.fillRect(x, t, w, h);
        }
        // curtain
        [g, on && L].forEach((q) => {
          if (!q) return;
          q.fillStyle = [C.red, C.pink, C.blue, C.green, "#c98a2b"][(b + f + i) % 5];
          q.globalAlpha = q === L ? 0.45 : 0.75;
          q.fillRect(x, t, w * 0.26, h);
          q.fillRect(x + w * 0.8, t, w * 0.2, h);
          q.globalAlpha = 1;
        });
        [g, L].forEach((q) => {
          q.strokeStyle = q === L ? "#000" : trim;
          q.lineWidth = 4;
          for (let k = 0; k <= 7; k++) (q.beginPath(), q.moveTo(x + (w * k) / 7, t), q.lineTo(x + (w * k) / 7, t + h), q.stroke());
          q.lineWidth = 9;
          q.strokeRect(x, t, w, h);
          q.beginPath();
          q.moveTo(x, t + h * 0.45);
          q.lineTo(x + w, t + h * 0.45);
          q.stroke();
        });
        g.fillStyle = "rgba(255,255,255,.5)";
        g.fillRect(x - 10, t + h, w + 20, 10);
        g.fillStyle = "rgba(0,0,0,.28)";
        g.fillRect(x - 6, t - 12, w + 12, 12);
        if (r() > 0.55) {
          // washing on the grille
          let cx = x + 6;
          while (cx < x + w - 30) {
            const cw = 20 + r() * 26, ch = 36 + r() * 46, col = [C.pink, C.yellow, "#fff", C.sky, C.green, C.red][(r() * 6) | 0];
            g.fillStyle = col;
            g.fillRect(cx, t + h * 0.45, cw, ch);
            L.fillStyle = "#000";
            L.fillRect(cx, t + h * 0.45, cw, ch);
            cx += cw + 6 + r() * 20;
          }
        }
      }
      g.fillStyle = "rgba(60,40,50,.35)";
      g.fillRect(0, y + fh - 12, W, 12);
      g.fillStyle = "rgba(255,255,255,.35)";
      g.fillRect(0, y + fh - 18, W, 6);
    }
    grain(g, W, H, 0.07, i + 2);
  });
  return { map: tex(wall), lit: tex(lit) };
}

/* a hand-painted board. lines: [text, relative size, options] */
export function board(w, h, { bg = C.red, edge = C.yellow, inner = "#fff", lines = [], flowers = true, dots = "#fff", rays }) {
  return paintTex(w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (rays) {
      g.save();
      g.translate(w / 2, h / 2);
      g.fillStyle = rays;
      for (let i = 0; i < 24; i += 2) (g.beginPath(), g.moveTo(0, 0), g.arc(0, 0, w, (i / 24) * 6.283, ((i + 1) / 24) * 6.283), g.fill());
      g.restore();
    }
    const t = Math.min(w, h) * 0.055;
    border(g, w, h, t, edge, inner, dots);
    if (flowers) [[1, 1], [w - 1, 1], [1, h - 1], [w - 1, h - 1]].forEach(([x, y]) => flower(g, x + (x < 9 ? t * 1.6 : -t * 1.6), y + (y < 9 ? t * 1.6 : -t * 1.6), t * 1.9, 8, C.green, "#fff", C.yellow));
    const total = lines.reduce((a, l) => a + l[1], 0), room = h - t * 4.4;
    let y = t * 2.2;
    lines.forEach(([text, k, o = {}]) => {
      const lh = (room * k) / total;
      letter(g, text, w / 2, y + lh * 0.77, w - t * 7, lh * 0.88, { fill: "#fff", ...o });
      y += lh;
    });
    grain(g, w, h, 0.045, w + lines.length);
  });
}
/* a wide printed cloth banner */
export function cloth(bg, num, title, body, accent = C.yellow) {
  return paintTex(2048, 640, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = accent;
    g.fillRect(0, 0, w, 26);
    g.fillRect(0, h - 26, w, 26);
    letter(g, num, 370, h * 0.69, 610, 330, { fill: accent, shade: "rgba(0,0,0,.45)", font: SCRIPT });
    letter(g, title, 760, h * 0.46, 1200, 190, { fill: "#fff", font: SIGN, weight: 800, align: "left", shade: "rgba(0,0,0,.35)" });
    letter(g, body, 760, h * 0.74, 1200, 100, { fill: "#fff", font: SIGN, weight: 600, align: "left", shade: "transparent" });
    grain(g, w, h, 0.03);
  });
}
export const road = () => {
  const t = paintTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#6d6468";
    g.fillRect(0, 0, w, h);
    const r = rng(44);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? "40,34,42" : "150,135,130"},.22)`;
      g.beginPath();
      g.ellipse(r() * w, r() * h, 30 + r() * 130, 20 + r() * 80, r() * 3, 0, 7);
      g.fill();
    }
    grain(g, w, h, 0.12, 9);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const glow = () =>
  paintTex(128, 128, (g) => {
    const a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    a.addColorStop(0, "rgba(255,255,255,.95)");
    a.addColorStop(0.22, "rgba(255,255,255,.35)");
    a.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
  });
export const shutter = () =>
  paintTex(256, 256, (g) => {
    for (let y = 0; y < 256; y += 16) {
      g.fillStyle = y % 32 ? "#5f7f8c" : "#6f93a1";
      g.fillRect(0, y, 256, 16);
      g.fillStyle = "rgba(0,0,0,.3)";
      g.fillRect(0, y + 13, 256, 3);
    }
    grain(g, 256, 256, 0.1);
  });
