/* Builds the street: one road, a rickshaw, and everything along it.
   s = metres travelled. frame(s) turns that into a place on the curve. */
import * as THREE from "three";
import { C, SIGN, SCRIPT, rng, backboard, hood, facade, board, cloth, road, glow, shutter, paintTex, letter, border, flower } from "./paint.js";
import { VIDEOS, EVENTS, FUNNEL, PROJECTS, AD_CAMPAIGN } from "../content.js";

const THUMBS = import.meta.glob("../yt/*.jpg", { eager: true, query: "?url", import: "default" });
export const thumb = (id) => THUMBS[`../yt/${id}.jpg`];

export const END = 412;
/* where the rickshaw stops, in metres */
export const S = { start: 0, home: 26, cinema: 66, dark: 108, hoard: 142, iba: 186, tri: 226, banners: 262, ads: 312, bazaar: 346, tea: END };

const cx = (s) => 7 * Math.sin(s / 46);
export function frame(s) {
  const dx = (7 / 46) * Math.cos(s / 46), l = Math.hypot(dx, 1);
  return { x: cx(s), z: -s, tx: dx / l, tz: -1 / l, rx: 1 / l, rz: dx / l, h: Math.atan2(-dx, 1) };
}
export function at(s, side, y = 0, out = new THREE.Vector3()) {
  const f = frame(s);
  return out.set(f.x + f.rx * side, y, f.z + f.rz * side);
}

const box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 12), ball = new THREE.SphereGeometry(1, 14, 10);

export function build(scene) {
  const powered = []; // materials that go out in the blackout
  const picks = [], chunks = [], ticks = [];
  const flat = {};
  const lam = (color, o = {}) => (flat[color] && !Object.keys(o).length ? flat[color] : (flat[color] = new THREE.MeshLambertMaterial({ color, ...o })));
  const lit = (map, k = 1, o = {}) => {
    const m = new THREE.MeshLambertMaterial({ map, emissive: "#fff", emissiveMap: map, ...o });
    powered.push([m, k]);
    return m;
  };
  const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    return o;
  };
  /* a group on the street. face: "road" looks across it, "rider" looks back at you */
  const put = (s, side, y = 0, face = "road", reach = 14) => {
    const g = new THREE.Group(), f = frame(s);
    at(s, side, y, g.position);
    g.rotation.y = f.h + (face === "road" ? (side > 0 ? -Math.PI / 2 : Math.PI / 2) : 0);
    scene.add(g);
    chunks.push([g, s, reach, side]);
    return g;
  };
  const pick = (o, d) => ((o.userData.pick = d), picks.push(o), o);

  /* ---------- glow sprites, one draw call ---------- */
  const glows = [];
  const lamp = (g, x, y, z, color, size, k = 1) => {
    g.updateMatrixWorld();
    glows.push([g.localToWorld(new THREE.Vector3(x, y, z)), new THREE.Color(color), size, k]);
  };

  /* ---------- ground ---------- */
  const strip = (a, b, y, mat, rep, from = -40, to = END + 10) => {
    const P = [], U = [], I = [], n = Math.ceil((to - from) / 3), p = new THREE.Vector3();
    for (let i = 0; i <= n; i++) {
      const s = from + ((to - from) * i) / n;
      [a, b].forEach((q, k) => (at(s, q, y, p), P.push(p.x, p.y, p.z), U.push(k * Math.abs(b - a) * rep, s * rep)));
      if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    const o = new THREE.Mesh(g, mat);
    o.frustumCulled = false;
    scene.add(o);
  };
  const rt = road();
  strip(-4.2, 4.2, 0, new THREE.MeshLambertMaterial({ map: rt }), 0.12);
  const path = new THREE.MeshLambertMaterial({ map: rt, color: "#e8cfc0" });
  strip(-14, -4.2, 0.16, path, 0.2);
  strip(4.2, 14, 0.16, path, 0.2);
  // kerb stones, painted black and yellow
  const kerb = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), 2 * 300);
  {
    const m = new THREE.Object3D(), a = new THREE.Color(C.yellow), b = new THREE.Color("#241c26");
    for (let i = 0; i < 600; i++) {
      const s = -20 + (i >> 1) * 1.45, f = frame(s);
      at(s, i % 2 ? 4.25 : -4.25, 0.1, m.position);
      m.rotation.y = f.h;
      m.scale.set(0.22, 0.24, 1.45);
      m.updateMatrix();
      kerb.setMatrixAt(i, m.matrix);
      kerb.setColorAt(i, (i >> 1) % 2 ? a : b);
    }
    kerb.frustumCulled = false;
    scene.add(kerb);
  }

  /* ---------- ordinary buildings ---------- */
  const fac = Array.from({ length: 8 }, (_, i) => {
    const f = facade(i), m = new THREE.MeshLambertMaterial({ map: f.map, emissive: "#fff", emissiveMap: f.lit });
    powered.push([m, 1.1]);
    return m;
  });
  const shopNames = [["ফার্মেসি", C.green], ["মিষ্টি", C.pink], ["টেইলার্স", C.blue], ["বই ঘর", C.red], ["মোবাইল সার্ভিস", C.violet], ["চা নাস্তা", "#b5480f"], ["ফটোকপি", "#0b6fa8"], ["হার্ডওয়্যার", "#87301b"]];
  const shopMat = shopNames.map(([t, c]) => lit(board(1024, 256, { bg: c, flowers: false, lines: [[t, 1, { font: SIGN, weight: 800 }]] }), 0.9));
  const hang = shopNames.map(([t, c], i) => lit(board(512, 512, { bg: [C.yellow, "#fff", C.pink, C.sky][i % 4], edge: c, inner: c, dots: "#fff", flowers: false, lines: [[t, 1, { font: SIGN, weight: 800, fill: i % 4 === 2 ? "#fff" : c, shade: "rgba(0,0,0,.18)" }]] }), 0.95));
  const shut = new THREE.MeshLambertMaterial({ map: shutter() });
  const awn = [C.red, C.green, C.blue, C.pink].map((c) =>
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: paintTex(256, 64, (g) => { for (let i = 0; i < 8; i++) (g.fillStyle = i % 2 ? "#fff" : c), g.fillRect(i * 32, 0, 32, 64); }) }));
  const taken = [[S.cinema - 11, S.cinema + 11, 1], [S.tri - 9, S.tri + 10, -1], [S.iba - 6, S.iba + 12, 1], [S.iba - 6, S.iba + 12, -1], [S.ads - 8, S.ads + 14, 1], [S.bazaar - 14, S.bazaar + 32, 1], [S.bazaar - 14, S.bazaar + 32, -1], [S.home - 5, S.home + 5, -1]];
  const block = (s, side, w, r, i) => {
    const g = put(s, side * 5.6, 0), H = 11.5 + r() * 8, m = fac[i % 8];
    const side_ = lam(["#c9a27c", "#76a89d", "#c47661", "#cdb563", "#8aa3c0", "#bf849a", "#a3b076", "#cfc5b0"][i % 8]);
    g.add(new THREE.Mesh(box, [side_, side_, side_, side_, m, side_]));
    g.children[0].position.set(0, H / 2, -4);
    g.children[0].scale.set(w - 0.15, H, 8);
    // shops at street level
    g.add(mesh(box, shut, 0, 1.4, 0.06, w * 0.8, 2.8, 0.1));
    g.add(mesh(plane, shopMat[(i * 3) % 8], 0, 3.35, 0.32, w * 0.86, w * 0.18, 1));
    const a = mesh(plane, awn[i % 4], 0, 2.55, 0.75, w * 0.86, 1.5, 1);
    a.rotation.x = -1.15;
    g.add(a);
    // signs hung out over the pavement, facing the traffic
    const n = 1 + ((r() * 3) | 0);
    for (let k = 0; k < n; k++) {
      const b = mesh(box, hang[(i * 5 + k * 3) % 8], -w / 2 + r() * w, 4.8 + k * 1.75, 0.75, 1.25 + r() * 0.4, 1.35, 0.1);
      b.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(b);
    }
    // balconies, rooftop tank and stair room
    const bal = lam(["#fff1d8", "#d8efe8", "#ffd9cc", "#fff3c4"][i % 4]);
    for (let f = 1; f < 5; f++) if (r() > 0.45) g.add(mesh(box, bal, (r() - 0.5) * w * 0.5, (H * f) / 6 + 1.95, 0.4, w * 0.3, 0.72, 0.8));
    g.add(mesh(cyl, lam(r() > 0.5 ? "#20242f" : "#1d78b8"), (r() - 0.5) * w * 0.5, H + 0.9, -2, 0.75, 1.7, 0.75));
    if (r() > 0.4) g.add(mesh(box, side_, w * 0.2, H + 1.1, -5, w * 0.4, 2.2, 3));
    lamp(g, 0, 2.7, 0.9, "#ffc56b", 2.6, 0.7);
  };
  [-1, 1].forEach((side) => {
    const r = rng(side > 0 ? 311 : 977);
    let s = -26, i = side > 0 ? 0 : 5;
    while (s < END - 32) {
      const w = 6.4 + r() * 3.4, c = s + w / 2;
      const t = taken.find(([a, b, q]) => q === side && c + w / 2 > a && c - w / 2 < b);
      if (t) {
        s = t[1];
        continue;
      }
      block(c, side, w, r, i++);
      s += w;
    }
  });

  /* ---------- poles, wires, crows ---------- */
  {
    const P = [], a = new THREE.Vector3(), b = new THREE.Vector3(), r = rng(71), wood = lam("#4a3f45"), crow = lam("#15131a");
    const wire = (p, q, sag) => {
      let l = p.clone();
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, n = p.clone().lerp(q, t);
        n.y -= Math.sin(t * Math.PI) * sag;
        P.push(l.x, l.y, l.z, n.x, n.y, n.z);
        l = n;
      }
    };
    for (let s = -10; s < END - 40; s += 15) {
      [-1, 1].forEach((side) => {
        // nothing in front of the big shopfronts
        const clear = (q) => [[S.home - 5, S.home + 5, -1], [S.cinema - 12, S.cinema + 12, 1], [S.tri - 11, S.tri + 11, -1], [S.ads - 6, S.ads + 13, 1]].some(([a, b, k]) => k === side && q > a && q < b);
        if (clear(s) || clear(s + 7) || clear(s + 15)) return;
        const g = put(s, side * 4.75, 0, "rider");
        g.add(mesh(cyl, wood, 0, 3.7, 0, 0.09, 7.4, 0.09), mesh(box, wood, 0, 6.7, 0, 1.3, 0.09, 0.09));
        if (r() > 0.5) g.add(mesh(box, lam("#7b8790"), 0.05, 5.4, 0, 0.55, 0.8, 0.4));
        for (let k = 0; k < 7; k++) wire(at(s, side * (4.2 + k * 0.16), 6.75 - k * 0.12, a).clone(), at(s + 15, side * (4.2 + k * 0.16), 6.75 - k * 0.12, b).clone(), 0.35 + r() * 0.7);
        if (r() > 0.55) {
          const c = new THREE.Group();
          c.add(mesh(ball, crow, 0, 0.13, 0, 0.11, 0.12, 0.2), mesh(ball, crow, 0, 0.27, -0.14, 0.08, 0.08, 0.09));
          c.position.set(-side * 0.5, 6.74, 0);
          g.add(c);
        }
      });
      if (![S.home, S.cinema, S.tri, S.ads].some((q) => Math.abs(q - s) < 14)) for (let k = 0; k < 2; k++) wire(at(s + k * 3, -4.7, 6.7).clone(), at(s + 4 + k * 7, 4.7, 6.4).clone(), 0.7 + r());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#1c1622" }));
    l.frustumCulled = false;
    scene.add(l);
  }

  /* ---------- the rest of the city, far behind ---------- */
  {
    const r = rng(1234), n = 260, m = new THREE.Object3D(), col = ["#8f86a8", "#a78fa0", "#7f93ad", "#b09a8f"].map((c) => new THREE.Color(c));
    const city = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial(), n);
    for (let i = 0; i < n; i++) {
      const h = 8 + r() * 20;
      at(-20 + r() * (END - 20), (i % 2 ? 1 : -1) * (30 + r() * 40), h / 2, m.position);
      m.scale.set(6 + r() * 7, h, 6 + r() * 7);
      m.updateMatrix();
      city.setMatrixAt(i, m.matrix);
      city.setColorAt(i, col[i % 4]);
    }
    city.frustumCulled = false;
    scene.add(city);
    strip(-90, -14, 0.1, lam("#7d6f78"), 0.1, -40, END - 6);
    strip(14, 90, 0.1, lam("#7d6f78"), 0.1, -40, END - 6);
  }

  /* ---------- party lights strung over the road ---------- */
  const strings = [S.hoard - 14, S.hoard - 6, S.hoard + 8, S.hoard + 18, S.tri - 18, S.bazaar - 10, S.bazaar - 2, S.bazaar + 6, S.bazaar + 14, S.bazaar + 22, S.cinema - 16, S.cinema + 15];
  const bulbs = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial(), strings.length * 15);
  {
    const m = new THREE.Object3D(), pal = ["#ffd23f", "#ff4f79", "#4fe3ff", "#6dff9c", "#ff8a3d"];
    m.scale.setScalar(0.085);
    strings.forEach((s, j) => {
      for (let k = 0; k < 15; k++) {
        const t = k / 14, c = pal[(k + j) % 5];
        at(s + t * 3, -4.7 + t * 9.4, 6 - Math.sin(t * Math.PI) * 0.9, m.position);
        m.updateMatrix();
        bulbs.setMatrixAt(j * 15 + k, m.matrix);
        bulbs.setColorAt(j * 15 + k, new THREE.Color(c));
        glows.push([m.position.clone(), new THREE.Color(c), 1.1, 1]);
      }
    });
    bulbs.frustumCulled = false;
    scene.add(bulbs);
  }

  /* ---------- 1. the bedroom window ---------- */
  {
    const g = put(S.home, -5.6);
    const wall = new THREE.Mesh(box, lam("#d88fa8", { flatShading: true }));
    wall.position.set(0, 6, -4);
    wall.scale.set(9.8, 12, 8);
    g.add(wall);
    const m = lit(paintTex(1024, 768, (c, w, h) => {
      c.fillStyle = "#123a5c";
      c.fillRect(0, 0, w, h);
      const a = c.createRadialGradient(w * 0.55, h * 0.55, 20, w * 0.55, h * 0.55, 620);
      a.addColorStop(0, "#8ff0ff");
      a.addColorStop(1, "#0b2a4a");
      c.fillStyle = a;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#0a1626";
      c.fillRect(w * 0.36, h * 0.34, w * 0.42, h * 0.36); // the monitor
      c.fillStyle = C.yellow;
      c.fillRect(w * 0.38, h * 0.37, w * 0.38, h * 0.3);
      c.fillStyle = C.red;
      c.beginPath();
      c.moveTo(w * 0.53, h * 0.44);
      c.lineTo(w * 0.62, h * 0.52);
      c.lineTo(w * 0.53, h * 0.6);
      c.fill();
      c.fillStyle = "#0a1626";
      c.fillRect(w * 0.55, h * 0.7, w * 0.04, h * 0.1);
      c.fillRect(0, h * 0.8, w, h * 0.2);
      c.beginPath(); // someone small at a desk
      c.arc(w * 0.27, h * 0.5, 74, 0, 7);
      c.fill();
      c.beginPath();
      c.ellipse(w * 0.25, h * 0.86, 150, 210, 0, 0, 7);
      c.fill();
      c.fillStyle = C.red;
      c.globalAlpha = 0.9;
      c.fillRect(0, 0, w * 0.1, h);
      c.fillRect(w * 0.9, 0, w * 0.1, h);
      c.globalAlpha = 1;
      border(c, w, h, 26, "#fff3d6", "#7a3b1d");
    }), 1);
    g.add(mesh(plane, m, 0, 5.4, 0.06, 4.6, 3.45, 1));
    g.add(mesh(box, lam("#fff1d8"), 0, 3.55, 0.35, 5.2, 0.16, 0.8));
    g.add(mesh(plane, lit(board(1400, 520, { bg: C.blue, lines: [["Age 15", 1]] }), 0.9), 0, 9, 0.1, 5.4, 2, 1));
    g.add(mesh(box, shut, 0, 1.4, 0.06, 4, 2.8, 0.1));
    lamp(g, 0.6, 5.4, 0.6, "#7fe6ff", 6, 1);
  }

  /* ---------- 2. the cinema ---------- */
  {
    const g = put(S.cinema, 10.4, 0, "road", 26);
    g.add(mesh(box, lam("#0e8f96"), 0, 6, -4, 21, 12, 8));
    [-9.2, 9.2].forEach((x) => g.add(mesh(box, lam(C.yellow), x, 6.6, 0.2, 1.1, 13.2, 1)));
    [0, 1, 2].forEach((k) => g.add(mesh(box, lam([C.red, C.yellow, C.pink][k]), 0, 12.4 + k * 0.9, -1, 13 - k * 3.6, 0.9, 3)));
    g.add(mesh(plane, lit(board(2048, 430, { bg: C.pink, rays: "#c30d52", lines: [["17K in 7 months", 1, { fill: C.yellow, shade: "#5b0635" }]] }), 1), 0, 10.2, 0.6, 15.4, 3.2, 1));
    const loader = new THREE.TextureLoader();
    VIDEOS.forEach((v, i) => {
      const row = i < 4 ? 0 : 1, x = row ? (i - 5) * 4.4 : (i - 1.5) * 4.4, y = row ? 2.55 : 6.0;
      const t = loader.load(thumb(v.id));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      g.add(mesh(box, lam(i % 2 ? C.red : C.yellow), x, y, 0.32, 4.2, 2.5, 0.2));
      g.add(pick(mesh(plane, lit(t, 0.75), x, y, 0.45, 3.95, 2.22, 1), { video: i }));
      for (let k = 0; k < 4; k++) lamp(g, x - 1.95 + k * 1.3, y + 1.25, 0.6, "#ffdf8a", 0.9, 1);
    });
    for (let k = 0; k < 18; k++) lamp(g, -7.6 + k * 0.9, 8.55, 0.8, k % 2 ? "#ff6a8f" : "#ffe08a", 1.1, 1);
  }

  /* ---------- 4. hoardings on a gantry over the road ---------- */
  const hoard = (s, side, y, w, h, map, k = 1) => {
    const g = put(s, side, 0, "rider", 60);
    const steel = lam("#3a3440");
    g.add(mesh(cyl, steel, Math.sign(side) * (w / 2 + 0.12), y / 2 + h / 4, -0.2, 0.15, y + h / 2, 0.15));
    g.add(mesh(box, steel, 0, y, -0.12, w + 0.3, h + 0.3, 0.2), mesh(plane, lit(map, k), 0, y, 0.02, w, h, 1));
    for (let i = 0; i < 5; i++) lamp(g, w * (i / 4 - 0.5), y + h / 2 + 0.2, 0.5, "#fff0c0", 2, 1);
    return g;
  };
  hoard(S.hoard + 13, -2.55, 7.9, 4.9, 2.85, board(1600, 930, { bg: C.red, rays: "#c9220f", lines: [["51K", 2.5, { fill: C.yellow, shade: "#4a0a03" }], ["subscribers at the peak", 0.8, { font: SIGN, weight: 800 }]] }));
  hoard(S.hoard + 13, 2.55, 7.9, 4.9, 2.85, board(1600, 930, { bg: C.blue, rays: "#005f7a", lines: [["16M+", 2.5, { fill: "#fff", shade: "#02222c" }], ["views, as of Jan 2026", 0.8, { font: SIGN, weight: 800, fill: C.yellow }]] }));

  /* ---------- 5. the IBA gate ---------- */
  const tree = (s, side, k) => {
    const g = put(s, side, 0, "rider");
    g.add(mesh(cyl, lam("#5b3b2c"), 0, 1.7 * k, 0, 0.2 * k, 3.4 * k, 0.2 * k));
    [[0, 4.4, 0, 1.9], [-1.2, 3.8, 0.3, 1.3], [1.2, 3.9, -0.2, 1.4], [0.2, 5.4, 0.2, 1.2]].forEach(([x, y, z, r], i) => g.add(mesh(ball, lam(i % 2 ? "#1f9a57" : "#0f7d45"), x * k, y * k, z * k, r * k, r * 0.8 * k, r * k)));
  };
  {
    const g = put(S.iba + 11, 0, 0, "rider", 60), brick = lam("#b5432b"), white = lam("#fff3e0");
    [-5.3, 5.3].forEach((x) => {
      g.add(mesh(box, brick, x, 3.6, 0, 1.7, 7.2, 1.7), mesh(box, white, x, 7.35, 0, 2.1, 0.4, 2.1), mesh(box, white, x, 0.3, 0, 2, 0.6, 2));
      lamp(g, x, 8.2, 0, "#ffe7ae", 3.6, 1);
      g.add(mesh(ball, new THREE.MeshBasicMaterial({ color: "#fff2c9" }), x, 7.95, 0, 0.36, 0.36, 0.36));
      g.add(mesh(box, brick, x * 2.05, 1.3, 0, 8.6, 2.6, 0.5));
    });
    g.add(mesh(box, brick, 0, 7.4, -0.1, 9.2, 1.9, 0.9));
    g.add(mesh(plane, lit(board(2048, 420, { bg: "#7c2415", flowers: false, lines: [["IBA, University of Dhaka", 1, { font: SIGN, weight: 800, fill: C.cream }]] }), 0.8), 0, 7.4, 0.4, 8.8, 1.8, 1));
    const disc = mesh(new THREE.CircleGeometry(1, 48), lit(paintTex(1024, 1024, (c, w) => {
      c.fillStyle = C.yellow;
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 28; i++) flower(c, w / 2 + Math.cos((i / 28) * 6.283) * 455, w / 2 + Math.sin((i / 28) * 6.283) * 455, 60, 6, i % 2 ? C.pink : C.green, "#fff");
      letter(c, "#8", w / 2 - 20, w * 0.67, 680, 540, { fill: "#fff", line: C.pink, shade: "#5b0635" });
    }), 1), 0, 10.9, 0.3, 2.5, 2.5, 1);
    g.add(mesh(cyl, lam(C.pink), 0, 10.9, 0.15, 2.65, 0.2, 2.65), disc);
    g.children[g.children.length - 2].rotation.x = Math.PI / 2;
    [[-6, 7.5, 1.1], [-2, 8.5, 1.4], [3, 7.2, 1.0], [7, 8.8, 1.3], [16, 7, 1.2]].forEach(([d, q, k]) => (tree(S.iba + d, -q, k), tree(S.iba + d + 1.5, q, k * 0.95)));
  }

  /* ---------- 6. Tribhuj ---------- */
  {
    const g = put(S.tri, -9.6, 0, "road", 26);
    g.add(mesh(box, lam("#0a7a45"), 0, 6.4, -4, 18, 12.8, 8));
    g.add(mesh(plane, lit(board(1800, 460, { bg: C.green, edge: "#fff", inner: C.yellow, dots: C.yellow, rays: "#0a8046", lines: [["ত্রিভুজ  Tribhuj", 1, { font: SIGN, weight: 800 }]] }), 1), 0, 11.1, 0.1, 13.6, 3.0, 1));
    // the funnel: five boards, each narrower than the last
    const cols = [C.red, C.pink, C.violet, C.blue, "#b5480f"];
    FUNNEL.forEach((f, i) => {
      const w = 12.6 - i * 2.05, y = 8.55 - i * 1.62;
      const m = lit(board(1536, Math.round((1536 * 1.45) / w), { bg: cols[i], flowers: false, lines: [[f.title, 1, { font: SIGN, weight: 800 }]] }), 0.95);
      g.add(pick(mesh(plane, m, 0, y, 0.25, w, 1.45, 1), { item: i }));
    });
    // neon triangle on the roof
    const tri = new THREE.Group(), neon = new THREE.MeshBasicMaterial({ color: "#7dffb0" });
    powered.push([neon, 1, true]);
    const v = [[0, 5.4], [-3.1, 0], [3.1, 0]];
    v.forEach((p, i) => {
      const q = v[(i + 1) % 3], b = mesh(cyl, neon, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, 0.13, Math.hypot(p[0] - q[0], p[1] - q[1]), 0.13);
      b.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
      tri.add(b);
      for (let k = 0; k < 4; k++) lamp(g, p[0] + ((q[0] - p[0]) * k) / 4, 13.3 + p[1] + ((q[1] - p[1]) * k) / 4, -1.4, "#4dff9a", 3, 1);
    });
    tri.position.set(0, 13.3, -1.5);
    g.add(tri);
  }

  /* ---------- 7. event banners across the road ---------- */
  const cbg = [C.pink, C.blue, C.red, C.green, C.violet];
  EVENTS.forEach((e, i) => {
    const s = S.banners + 9 + i * 7.5, g = put(s, 0, 0, "rider", 30);
    const geo = new THREE.PlaneGeometry(8.2, 2.56, 30, 6), base = geo.attributes.position.array.slice();
    const m = lit(cloth(cbg[i], e.count ? `${e.count}+` : e.big, e.title, e.count ? e.unit : e.body.replace("Slides and study materials for each", "For every")), 0.85, { side: THREE.DoubleSide });
    const o = new THREE.Mesh(geo, m);
    o.position.set(0, 5.35 + (i % 2) * 0.35, 0);
    g.add(pick(o, { item: i }));
    ticks.push((t) => {
      if (!g.visible) return;
      const p = geo.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const x = base[k * 3], y = base[k * 3 + 1];
        p.array[k * 3 + 1] = y - Math.cos((x / 8.2) * Math.PI) * 0.22;
        p.array[k * 3 + 2] = Math.sin(x * 1.3 + t * 1.8 + i) * 0.13 * (0.9 - y * 0.4);
      }
      p.needsUpdate = true;
    });
  });

  /* ---------- 8. two hoardings, drawn to scale ---------- */
  {
    const { spend, revenue, currency } = AD_CAMPAIGN, H = 9.2, h = (H * spend) / revenue;
    const g = put(S.ads + 6, 9.4, 0, "road", 30), steel = lam("#3a3440");
    g.add(mesh(box, lam("#7d6a8c"), 0, 1.4, -2.5, 20, 2.8, 0.4));
    g.add(mesh(plane, lit(board(1024, Math.round((1024 * h) / 4.6), { bg: C.blue, flowers: false, lines: [[`${currency}${spend}K in`, 1, { font: SIGN, weight: 800 }]] }), 1), -4.2, 2.4 + h / 2, 0.1, 4.6, h, 1));
    g.add(mesh(plane, lit(paintTex(1024, 2048, (c, w, hh) => {
      c.fillStyle = C.red;
      c.fillRect(0, 0, w, hh);
      c.save();
      c.translate(w / 2, hh * 0.42);
      c.fillStyle = "#c9220f";
      for (let i = 0; i < 24; i += 2) (c.beginPath(), c.moveTo(0, 0), c.arc(0, 0, hh, (i / 24) * 6.283, ((i + 1) / 24) * 6.283), c.fill());
      c.restore();
      border(c, w, hh, 50, C.yellow, "#fff", "#fff");
      letter(c, `${currency}${revenue}K`, w / 2, hh * 0.44, w * 0.8, 520, { font: SIGN, weight: 800, fill: C.yellow, shade: "#4a0a03" });
      letter(c, "back", w / 2, hh * 0.62, w * 0.7, 300, { fill: "#fff", shade: "#4a0a03" });
      flower(c, w / 2, hh * 0.8, 150, 10, C.pink, "#fff");
      flower(c, w / 2, hh * 0.14, 120, 10, C.green, "#fff");
    }), 1), 2.6, 2.4 + H / 2, 0.1, 4.6, H, 1));
    [-5.6, -2.8, 1, 4.2].forEach((x) => g.add(mesh(cyl, steel, x, 1.2, -0.1, 0.12, 2.4, 0.12)));
    for (let k = 0; k < 7; k++) (lamp(g, 0.35, 2.6 + k * 1.45, 0.4, "#ffe08a", 1.5), lamp(g, 4.85, 2.6 + k * 1.45, 0.4, "#ffe08a", 1.5));
  }

  /* ---------- 9. the bazaar: one shop per project ---------- */
  const sc = [C.green, C.pink, C.blue, C.red, C.violet, "#b5480f"];
  PROJECTS.forEach((p, i) => {
    const side = i % 2 ? 1 : -1, s = S.bazaar + 5 + i * 4.6;
    const g = put(s, side * 5.2, 0), col = lam(sc[i]);
    g.add(mesh(box, lam("#5a3a2c"), 0, 1.9, -2, 7.4, 3.8, 3), mesh(box, lam("#ffdf9e"), 0, 0.6, 0.1, 6.4, 1.2, 0.7));
    const a = mesh(plane, awn[i % 4], 0, 3.35, 0.7, 7.4, 1.9, 1);
    a.rotation.x = -1.1;
    g.add(a);
    const r = rng(i + 40);
    for (let k = 0; k < 9; k++) g.add(mesh(k % 3 ? box : ball, lam([C.yellow, C.pink, C.sky, "#fff", C.green, C.red][(r() * 6) | 0]), -2.8 + k * 0.7, 1.42, 0.15, 0.22, 0.24 + r() * 0.14, 0.22));
    g.add(mesh(box, col, 0, 4.6, -2, 7.4, 1.6, 3));
    lamp(g, 0, 2.8, 0.7, "#ffc56b", 4.5, 1);
    const b = put(s - 1.2, side * 3.75, 0, "rider");
    const m = lit(board(1200, 620, { bg: sc[i], lines: p.name.includes(" ") ? [[p.name.split(" ")[0], 1], [p.name.split(" ").slice(1).join(" "), 1, { fill: C.yellow }]] : [[p.name, 1]] }), 1);
    b.add(mesh(box, lam("#2a2028"), 0, 4.45 + (i % 3) * 0.75, -0.06, 3.1, 1.66, 0.08), pick(mesh(plane, m, 0, 4.45 + (i % 3) * 0.75, 0, 3.0, 1.55, 1), { item: i }));
    b.children[0].position.z = -0.06;
  });

  /* ---------- 10. the tea stall by the river ---------- */
  {
    const g = put(END + 7.5, 3.6, 0, "rider", 60), wood = lam("#7a4a2b"), dark = lam("#4d2c1b");
    g.add(mesh(box, wood, 0, 0.55, 0, 4.6, 1.1, 1.2), mesh(box, lam("#c98a4b"), 0, 1.14, 0.05, 4.9, 0.1, 1.5));
    [[-2.2, -0.9], [2.2, -0.9], [-2.2, 0.6], [2.2, 0.6]].forEach(([x, z]) => g.add(mesh(box, dark, x, 1.65, z, 0.13, 3.3, 0.13)));
    const roof = mesh(box, new THREE.MeshLambertMaterial({ map: shutter(), color: "#ffb08a" }), 0, 3.4, -0.1, 5.8, 0.1, 3);
    roof.rotation.x = 0.13;
    g.add(roof, mesh(box, dark, 0, 1.9, -0.95, 4.4, 0.08, 0.4), mesh(box, dark, 0, 1.6, -1.1, 4.5, 3.2, 0.06));
    g.add(mesh(plane, lit(board(1500, 420, { bg: C.pink, lines: [["চা  Tea", 1, { font: SIGN, weight: 800, fill: C.yellow, shade: "#5b0635" }]] }), 1), 0, 3.95, 1.25, 4.4, 1.2, 1));
    const metal = lam("#c9d3dc"), glass = lam("#c4551a"), rim = lam("#ffe7c2");
    g.add(mesh(ball, metal, -1.2, 1.5, 0.1, 0.36, 0.32, 0.36), mesh(cyl, metal, -1.2, 1.85, 0.1, 0.13, 0.1, 0.13));
    const spout = mesh(cyl, metal, -0.82, 1.6, 0.1, 0.05, 0.4, 0.05);
    spout.rotation.z = -0.9;
    g.add(spout);
    for (let i = 0; i < 6; i++) g.add(mesh(cyl, glass, 0.1 + i * 0.3, 1.31, 0.35, 0.085, 0.2, 0.085), mesh(cyl, rim, 0.1 + i * 0.3, 1.42, 0.35, 0.09, 0.03, 0.09));
    for (let i = 0; i < 7; i++) g.add(mesh(cyl, lam([C.yellow, C.red, C.green, C.sky][i % 4]), -1.8 + i * 0.6, 2.16, -0.9, 0.17, 0.42, 0.17));
    for (let i = 0; i < 9; i++) g.add(mesh(box, lam([C.pink, C.yellow, C.sky, C.green][i % 4]), -2 + i * 0.5, 2.95, 0.62, 0.26, 0.42, 0.04)); // hanging snack packets
    g.add(mesh(box, wood, -0.4, 0.46, 2.3, 3.4, 0.1, 0.5), mesh(box, dark, -1.8, 0.22, 2.3, 0.1, 0.44, 0.4), mesh(box, dark, 1, 0.22, 2.3, 0.1, 0.44, 0.4));
    // the tea seller
    const skin = lam("#8d5a3a");
    g.add(mesh(new THREE.CapsuleGeometry(0.3, 0.55, 4, 12), lam("#fff"), 1.3, 1.65, -0.4), mesh(ball, skin, 1.3, 2.34, -0.4, 0.2, 0.23, 0.21), mesh(ball, lam("#1b1420"), 1.3, 2.43, -0.45, 0.21, 0.18, 0.21), mesh(box, lam(C.red), 1.3, 2.05, -0.36, 0.56, 0.1, 0.42));
    lamp(g, 0, 2.7, 0.4, "#ffb75a", 5, 1);
    g.add(mesh(ball, new THREE.MeshBasicMaterial({ color: "#fff0b8" }), 0, 2.75, 0.4, 0.1, 0.13, 0.1));
    const steam = [];
    const sm = new THREE.SpriteMaterial({ map: glow(), transparent: true, opacity: 0.3, depthWrite: false });
    for (let i = 0; i < 5; i++) {
      const q = new THREE.Sprite(sm);
      g.add(q);
      steam.push(q);
    }
    ticks.push((t) => steam.forEach((q, i) => {
      const k = (t * 0.35 + i / 5) % 1;
      q.position.set(-1.2 + Math.sin(k * 5 + i) * 0.12, 2 + k * 1.3, 0.2);
      q.scale.setScalar(0.2 + k * 0.7);
    }));
    // river, far bank and boats
    const w = put(END + 60, 0, -0.35, "rider", 200);
    const water = mesh(plane, new THREE.MeshLambertMaterial({ color: "#5aa6c4", emissive: "#ff9d7a", emissiveIntensity: 0.18 }), 0, 0, 0, 340, 96, 1);
    water.rotation.x = -Math.PI / 2;
    w.add(water, mesh(box, lam("#3a6b63"), 0, 1, -52, 340, 3, 4));
    const shine = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({ color: "#ffe2bd", transparent: true, opacity: 0.55 }), 90);
    const m = new THREE.Object3D(), r = rng(5), sp = Array.from({ length: 90 }, () => [(r() - 0.5) * 70, 46 - r() * 92, 1 + r() * 3.4, r() * 7]);
    w.add(shine);
    ticks.push((t) => {
      if (!w.visible) return;
      sp.forEach(([x, z, l, p], i) => {
        m.position.set(x + Math.sin(t * 0.4 + p), 0.04, z);
        m.rotation.x = -Math.PI / 2;
        m.scale.set(l * (0.6 + 0.4 * Math.sin(t + p)), 0.12, 1);
        m.updateMatrix();
        shine.setMatrixAt(i, m.matrix);
      });
      shine.instanceMatrix.needsUpdate = true;
    });
    const boat = (x, z, k, c) => {
      const b = new THREE.Group(), sh = new THREE.Shape();
      sh.moveTo(-3, 0.9);
      sh.quadraticCurveTo(0, -0.9, 3, 0.9);
      sh.quadraticCurveTo(0, 0.1, -3, 0.9);
      const h = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false }), lam("#2b1a1c"));
      b.add(h, mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.8, 14, 1, false, 0, Math.PI), lam(c), 0, 0.35, 0.45));
      b.children[1].rotation.z = Math.PI / 2;
      b.position.set(x, 0.25, z);
      b.scale.setScalar(k);
      w.add(b);
      ticks.push((t) => ((b.position.x = x + Math.sin(t * 0.1 + z) * 2), (b.rotation.z = Math.sin(t + z) * 0.03)));
    };
    boat(-9, 26, 1.1, C.red);
    boat(-22, 4, 1.4, C.yellow);
    boat(14, -14, 1.5, C.pink);
    [[-9, 6, 1.3], [-11, 1, 1.6], [10.5, 9, 1.4]].forEach(([q, d, k]) => tree(END + d, q, k));
  }

  /* ---------- parked CNGs ---------- */
  [[12, 3.2], [48, -3.1], [92, 3.2], [128, -3.2], [168, 3.2], [206, 3.2], [250, -3.2], [300, -3.2], [334, 3.2]].forEach(([s, side]) => {
    const g = put(s, side, 0, "rider"), gr = lam("#12944f"), dk = lam("#1a1c22");
    g.add(mesh(box, gr, 0, 0.75, 0, 1.3, 0.8, 2.2), mesh(box, dk, 0, 1.4, 0.1, 1.2, 0.6, 1.7), mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.1, 14, 1, false, 0, Math.PI), gr, 0, 1.65, 0.05, 1, 1, 0.45));
    g.children[2].rotation.set(0, Math.PI / 2, Math.PI / 2);
    g.children[2].scale.set(0.45, 1, 1);
    [[-0.55, 0.7], [0.55, 0.7], [0, -1]].forEach(([x, z]) => {
      const w = mesh(cyl, dk, x, 0.28, z, 0.28, 0.14, 0.28);
      w.rotation.z = Math.PI / 2;
      g.add(w);
    });
    [-0.48, 0.48].forEach((x) => (g.add(mesh(ball, new THREE.MeshBasicMaterial({ color: "#ff3b2f" }), x, 0.85, 1.12, 0.07, 0.07, 0.04)), lamp(g, x, 0.85, 1.2, "#ff3b2f", 0.9, 1)));
  });

  /* ---------- the glows ---------- */
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.Float32BufferAttribute(glows.flatMap((g) => g[0].toArray()), 3));
  gg.setAttribute("color", new THREE.Float32BufferAttribute(glows.flatMap((g) => g[1].toArray()), 3));
  gg.setAttribute("size", new THREE.Float32BufferAttribute(glows.map((g) => g[2] * g[3]), 1));
  const gm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { map: { value: glow() }, k: { value: 1 }, px: { value: 800 } },
    vertexShader: "attribute float size;uniform float px;varying vec3 c;varying float f;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);f=1.-smoothstep(50.,105.,-m.z);gl_PointSize=min(400.,size*px/-m.z);gl_Position=projectionMatrix*m;}",
    fragmentShader: "uniform sampler2D map;uniform float k;varying vec3 c;varying float f;void main(){gl_FragColor=vec4(c*texture2D(map,gl_PointCoord).a*k*f,1.);}",
  });
  const gp = new THREE.Points(gg, gm);
  gp.frustumCulled = false;
  scene.add(gp);

  return { powered, picks, chunks, ticks, bulbs, glow: gm };
}

/* ---------- the rickshaw. Faces -z, origin under the back axle ---------- */
export function rickshaw() {
  const g = new THREE.Group(), L = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, p = g) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    p.add(o);
    return o;
  };
  const tube = (a, b, r, m, p = g) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = add(cyl, m, 0, 0, 0, r, A.distanceTo(B), r, p);
    o.position.copy(A).lerp(B, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
    return o;
  };
  const steel = L("#d7dde3"), dark = L("#221a24"), red = L(C.red), yel = L(C.yellow), green = L(C.green), pink = L(C.pink);
  const wheels = [];
  const wheel = (x, z, r) => {
    const w = new THREE.Group();
    w.position.set(x, r, z);
    const t = new THREE.Mesh(new THREE.TorusGeometry(r - 0.035, 0.035, 8, 36), dark), rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.085, 0.022, 6, 36), yel);
    t.rotation.y = rim.rotation.y = Math.PI / 2;
    w.add(t, rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      const o = add(cyl, steel, 0, 0, 0, 0.007, (r - 0.08) * 2, 0.007, w);
      o.rotation.x = a;
    }
    const hub = add(cyl, red, 0, 0, 0, 0.07, 0.16, 0.07, w);
    hub.rotation.z = Math.PI / 2;
    g.add(w);
    wheels.push([w, r]);
  };
  wheel(-0.74, 0, 0.64);
  wheel(0.74, 0, 0.64);
  wheel(0, -2.05, 0.6);
  // frame
  tube([-0.74, 0.64, 0], [0.74, 0.64, 0], 0.03, steel);
  [-0.4, 0.4].forEach((x) => tube([x, 0.62, 0.3], [x * 0.2, 0.62, -1.1], 0.025, red));
  tube([0, 0.62, -1.1], [0, 1.02, -1.75], 0.03, red);
  tube([0, 0.62, -1.1], [0, 1.05, -1.02], 0.025, red);
  tube([0, 1.0, -1.05], [0, 1.02, -1.75], 0.025, red);
  tube([0, 1.2, -1.74], [0, 0.6, -2.05], 0.028, steel);
  tube([-0.33, 1.24, -1.6], [0.33, 1.24, -1.6], 0.022, steel);
  add(box, dark, 0, 1.08, -1.02, 0.2, 0.07, 0.3);
  // body and seat
  add(box, green, 0, 0.78, -0.1, 1.16, 0.32, 0.8);
  add(box, L(C.red), 0, 0.98, -0.2, 1.1, 0.12, 0.62);
  add(box, L("#ff5b8f"), 0, 1.28, 0.16, 1.1, 0.5, 0.1);
  add(box, yel, 0, 0.5, -0.66, 1.0, 0.05, 0.42);
  [-0.62, 0.62].forEach((x) => (add(box, pink, x, 1.12, -0.2, 0.06, 0.1, 0.66), tube([x, 0.7, -0.5], [x, 1.12, -0.5], 0.02, steel)));
  // mudguards
  [-0.74, 0.74].forEach((x) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 22, 1, true, 0, Math.PI), L(C.pink, { side: THREE.DoubleSide }));
    m.rotation.z = Math.PI / 2;
    m.position.set(x, 0.64, 0);
    g.add(m);
  });
  // the painted plate
  const plateMap = backboard(), plateMat = new THREE.MeshLambertMaterial({ map: plateMap, emissive: "#fff", emissiveMap: plateMap, emissiveIntensity: 0.15 });
  add(box, yel, 0, 0.82, 0.37, 1.32, 0.86, 0.04);
  const plate = add(plane, plateMat, 0, 0.82, 0.4, 1.26, 0.79, 1);
  // tassels under the plate
  for (let i = 0; i < 13; i++) add(cyl, [red, yel, green, pink][i % 4], -0.6 + i * 0.1, 0.3, 0.37, 0.018, 0.2, 0.018);
  // hood
  const h = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), new THREE.MeshLambertMaterial({ map: hood(), side: THREE.DoubleSide, emissive: "#fff", emissiveIntensity: 0.0 }));
  h.scale.set(0.72, 0.86, 0.8);
  h.rotation.x = 0.62;
  const hg = new THREE.Group();
  hg.position.set(0, 1.42, -0.16);
  hg.add(h);
  g.add(hg);
  // pompoms along the hood's edge
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, z = Math.sin(a) * 0.81;
    add(ball, [yel, red, green, pink][i % 4], Math.cos(a) * 0.73, -z * Math.sin(0.62), z * Math.cos(0.62), 0.045, 0.045, 0.045, hg);
  }
  // the puller
  const man = new THREE.Group(), skin = L("#8d5a3a"), shirt = L("#f4f0e6"), lungi = L("#1f6f9c");
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.4, 4, 12), shirt);
  torso.position.set(0, 1.5, -1.12);
  torso.rotation.x = -0.35;
  man.add(torso);
  add(ball, skin, 0, 1.98, -1.32, 0.13, 0.155, 0.14, man);
  add(ball, L("#17111a"), 0, 2.05, -1.29, 0.14, 0.12, 0.145, man);
  add(ball, lungi, 0, 1.2, -1.05, 0.24, 0.17, 0.26, man);
  const scarf = add(new THREE.TorusGeometry(0.13, 0.05, 6, 14), L(C.red), 0, 1.81, -1.23, 1, 1, 1, man);
  scarf.rotation.x = 1.2;
  [-1, 1].forEach((k) => tube([k * 0.2, 1.68, -1.2], [k * 0.3, 1.27, -1.58], 0.045, skin, man));
  const legs = [-1, 1].map((k) => ({ k, thigh: tube([0, 0, 0], [0, 1, 0], 0.07, lungi, man), shin: tube([0, 0, 0], [0, 1, 0], 0.045, skin, man) }));
  g.add(man);
  const up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), K = new THREE.Vector3(), d = new THREE.Vector3();
  const seg = (o, a, b, r) => (o.position.copy(a).lerp(b, 0.5), d.copy(b).sub(a), o.scale.set(r, d.length(), r), o.quaternion.setFromUnitVectors(up, d.normalize()));
  // a lamp swings under the plate
  const lampLight = new THREE.PointLight("#ffb765", 0, 9, 1.4);
  lampLight.position.set(0, 1.0, 2.2);
  g.add(lampLight);
  return {
    group: g, plate, plateMat, lampLight,
    roll(s) {
      wheels.forEach(([w, r]) => (w.rotation.x = -s / r));
      const c = -s * 0.9;
      legs.forEach(({ k, thigh, shin }) => {
        const a = c + (k > 0 ? Math.PI : 0);
        A.set(k * 0.12, 1.18, -1.08);
        B.set(k * 0.13, 0.62 + Math.sin(a) * 0.17, -1.18 + Math.cos(a) * 0.17);
        K.copy(A).lerp(B, 0.5);
        K.z -= 0.24;
        K.y += 0.08;
        seg(thigh, A, K, 0.075);
        seg(shin, K, B, 0.045);
      });
    },
  };
}
