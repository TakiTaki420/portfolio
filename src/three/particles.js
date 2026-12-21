/* ============================================================
   PARTICLE STORY ENGINE
   One cloud of particles that morphs between formations.
   Formations (index):
     0 starfield (intro)       4 app grid   (builder)
     1 planet    (hero)        5 starfield  (reading sections)
     2 play      (creator)     6 "TAKI."    (contact)
     3 pyramid   (educator)
   The page tells the engine where it is via getTarget() → 0..6,
   the engine eases toward it with a per-particle stagger.
   ============================================================ */
import * as THREE from "three";

const COLORS = [
  [0.92, 0.9, 0.86], // intro stars: bone
  [1.0, 0.72, 0.32], // planet: amber
  [1.0, 0.27, 0.22], // play: signal red
  [0.3, 0.95, 0.66], // pyramid: emerald
  [0.55, 0.62, 1.0], // grid: electric blue
  [0.92, 0.9, 0.86], // stars: bone
  [1.0, 0.76, 0.36], // text: amber
];
/* how much each formation slowly spins */
const SPIN = [0.15, 1, 0, 1, 0, 0.15, 0];

const ZERO2 = new THREE.Vector2(0, 0);

function rng(seed) {
  let s = seed % 2147483647;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/* ---------- formation generators: each returns Float32Array(N*3) ---------- */

function planet(N, r) {
  const out = new Float32Array(N * 3);
  const ringStart = Math.floor(N * 0.78);
  const tilt = 0.42;
  for (let i = 0; i < N; i++) {
    let x, y, z;
    if (i < ringStart) {
      // fibonacci sphere shell with a little depth
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / ringStart);
      const th = Math.PI * (1 + Math.sqrt(5)) * k;
      const rad = 1.85 * (0.94 + r() * 0.08);
      x = Math.cos(th) * Math.sin(phi) * rad;
      y = Math.cos(phi) * rad;
      z = Math.sin(th) * Math.sin(phi) * rad;
    } else {
      const a = r() * Math.PI * 2;
      const rad = 2.55 + Math.pow(r(), 1.6) * 1.25;
      x = Math.cos(a) * rad;
      y = (r() - 0.5) * 0.06;
      z = Math.sin(a) * rad;
      // tilt the ring
      const yy = y * Math.cos(tilt) - z * Math.sin(tilt);
      const zz = y * Math.sin(tilt) + z * Math.cos(tilt);
      y = yy;
      z = zz;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}

function sampleCanvas(N, r, w, h, draw, worldW, depth) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#fff";
  draw(ctx, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 140) pts.push(x, y);
  const out = new Float32Array(N * 3);
  const count = pts.length / 2;
  const worldH = (worldW * h) / w;
  for (let i = 0; i < N; i++) {
    const j = Math.floor(r() * count) * 2;
    const px = pts[j] + r() * 2;
    const py = pts[j + 1] + r() * 2;
    out[i * 3] = (px / w - 0.5) * worldW;
    out[i * 3 + 1] = -(py / h - 0.5) * worldH;
    out[i * 3 + 2] = (r() - 0.5) * depth;
  }
  return out;
}

function rrect(ctx, x, y, w, h, rad) {
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function play(N, r) {
  return sampleCanvas(
    N,
    r,
    512,
    360,
    (ctx, w, h) => {
      // a thick rounded frame...
      rrect(ctx, 16, 16, w - 32, h - 32, 90);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      rrect(ctx, 52, 52, w - 104, h - 104, 60);
      ctx.fill();
      // ...with a solid play triangle in the middle
      ctx.globalCompositeOperation = "source-over";
      ctx.beginPath();
      const cx = w / 2 + 12, cy = h / 2, s = 70;
      ctx.moveTo(cx - s * 0.72, cy - s);
      ctx.lineTo(cx + s, cy);
      ctx.lineTo(cx - s * 0.72, cy + s);
      ctx.closePath();
      ctx.fill();
    },
    4.6,
    0.55
  );
}

function pyramid(N, r) {
  const out = new Float32Array(N * 3);
  const A = [0, 1.75, 0];
  const s = 1.95, by = -1.25;
  const B = [
    [-s, by, -s],
    [s, by, -s],
    [s, by, s],
    [-s, by, s],
  ];
  const edges = [
    [A, B[0]], [A, B[1]], [A, B[2]], [A, B[3]],
    [B[0], B[1]], [B[1], B[2]], [B[2], B[3]], [B[3], B[0]],
  ];
  for (let i = 0; i < N; i++) {
    let p;
    const u = r();
    if (u < 0.42) {
      // edges: crisp silhouette
      const [a, b] = edges[Math.floor(r() * 8)];
      const t = r();
      const j = 0.025;
      p = [a[0] + (b[0] - a[0]) * t + (r() - 0.5) * j, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * j, a[2] + (b[2] - a[2]) * t + (r() - 0.5) * j];
    } else if (u < 0.9) {
      // faces
      const f = Math.floor(r() * 4);
      const b0 = B[f], b1 = B[(f + 1) % 4];
      let a1 = r(), a2 = r();
      if (a1 + a2 > 1) { a1 = 1 - a1; a2 = 1 - a2; }
      p = [0, 1, 2].map((k) => A[k] + a1 * (b0[k] - A[k]) + a2 * (b1[k] - A[k]));
    } else {
      // inner glow core near the apex
      const t = Math.pow(r(), 0.6);
      p = [(r() - 0.5) * 0.9 * t, 1.75 - t * 2.2, (r() - 0.5) * 0.9 * t];
    }
    out.set(p, i * 3);
  }
  return out;
}

function grid(N, r) {
  const out = new Float32Array(N * 3);
  const size = 1.12, gap = 0.34, rad = 0.26;
  const total = size * 3 + gap * 2;
  for (let i = 0; i < N; i++) {
    const tile = Math.floor(r() * 9);
    const col = tile % 3, row = Math.floor(tile / 3);
    let x, y;
    // 55% on the tile outline, 45% inside
    for (;;) {
      if (r() < 0.55) {
        const t = r() * 4;
        const side = Math.floor(t), f = t - side;
        x = side === 0 ? f : side === 1 ? 1 : side === 2 ? 1 - f : 0;
        y = side === 0 ? 0 : side === 1 ? f : side === 2 ? 1 : 1 - f;
      } else {
        x = r();
        y = r();
      }
      // round the corners
      const cx = Math.min(x, 1 - x) * size, cy = Math.min(y, 1 - y) * size;
      if (cx < rad && cy < rad && Math.hypot(rad - cx, rad - cy) > rad) continue;
      break;
    }
    const ox = -total / 2 + col * (size + gap);
    const oy = total / 2 - row * (size + gap);
    out[i * 3] = ox + x * size;
    out[i * 3 + 1] = oy - y * size;
    out[i * 3 + 2] = (row - col) * 0.32 + (r() - 0.5) * 0.06;
  }
  return out;
}

function stars(N, r) {
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    out[i * 3] = (r() - 0.5) * 30;
    out[i * 3 + 1] = (r() - 0.5) * 18;
    out[i * 3 + 2] = -r() * 14 + 2;
  }
  return out;
}

function word(N, r) {
  return sampleCanvas(
    N,
    r,
    1200,
    360,
    (ctx, w, h) => {
      ctx.font = '900 290px "Montserrat", "Arial Black", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("TAKI.", w / 2, h / 2 + 12);
    },
    7.4,
    0.45
  );
}

/* ---------- shaders ---------- */

const vertex = /* glsl */ `
  attribute vec3 p0; attribute vec3 p1; attribute vec3 p2;
  attribute vec3 p3; attribute vec3 p4; attribute vec3 p5; attribute vec3 p6;
  attribute float aRand; attribute float aSize;
  uniform float uMorph, uTime, uSize, uPR, uVel, uBurst, uMotion, uMouseStr;
  uniform vec3 uMouse;
  varying float vRand; varying float vDepth; varying float vSpark;

  vec3 pick(float i) {
    if (i < 0.5) return p0;
    if (i < 1.5) return p1;
    if (i < 2.5) return p2;
    if (i < 3.5) return p3;
    if (i < 4.5) return p4;
    if (i < 5.5) return p5;
    return p6;
  }

  void main() {
    float base = floor(uMorph);
    float f = uMorph - base;
    // each particle leaves a little earlier or later than its neighbours
    float d = aRand * 0.45;
    float ff = smoothstep(d, d + 0.55, f);
    vec3 a = pick(base);
    vec3 b = pick(min(base + 1.0, 6.0));
    vec3 pos = mix(a, b, ff);

    // transition swirl: particles arc out of plane while they travel
    float swirl = sin(3.14159 * ff);
    vec3 n = vec3(
      sin(pos.y * 1.7 + uTime * 0.9 + aRand * 6.0),
      sin(pos.z * 1.3 + uTime * 1.1 + aRand * 4.0),
      cos(pos.x * 1.5 + uTime * 0.8 + aRand * 5.0)
    );
    float amp = (0.035 + swirl * 0.9 + uVel * 0.012) * uMotion;
    pos += n * amp;
    pos += normalize(pos + 0.0001) * uBurst * (0.4 + aRand * 1.6);

    vec4 world = modelMatrix * vec4(pos, 1.0);
    // cursor pushes particles away
    vec2 diff = world.xy - uMouse.xy;
    float dist = length(diff);
    float push = smoothstep(1.05, 0.0, dist) * uMouseStr;
    world.xy += normalize(diff + 0.0001) * push * 0.45;
    world.z += push * 0.7;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    float twinkle = 0.75 + 0.25 * sin(uTime * 2.3 + aRand * 40.0) * uMotion;
    gl_PointSize = uSize * aSize * uPR * twinkle * (10.0 / -mv.z);
    vRand = aRand;
    vDepth = -mv.z;
    vSpark = push;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor; uniform float uAlpha;
  varying float vRand; varying float vDepth; varying float vSpark;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float core = smoothstep(0.5, 0.0, r);
    core = pow(core, 1.6);
    vec3 col = mix(uColor, vec3(1.0), pow(vRand, 9.0) * 0.8 + vSpark * 0.5);
    float fog = smoothstep(26.0, 7.0, vDepth);
    gl_FragColor = vec4(col, core * uAlpha * (0.35 + 0.65 * fog));
  }
`;

/* ---------- engine ---------- */

export class ParticleStory {
  constructor(canvas, { getTarget, layout, reduced = false, mobile = false }) {
    this.canvas = canvas;
    this.getTarget = getTarget;
    this.layout = layout; // (index, isMobile) => { x, y, s }
    this.reduced = reduced;
    this.mobile = mobile;
    this.m = 0; // start as a starfield, assemble on release()
    this.held = true; // keep scattered until release()
    this.angle = 0;
    this.burst = 0;
    this.mouse = new THREE.Vector2(9, 9);
    this.mouseS = new THREE.Vector2(9, 9);
    this.tilt = new THREE.Vector2();
    this.vel = 0;
    this.running = false;
    this.clock = new THREE.Clock();

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    this.camera.position.set(0, 0, 10);

    const N = mobile ? 7000 : 16000;
    const r = rng(20251);
    const geo = new THREE.BufferGeometry();
    const starAttr = new THREE.BufferAttribute(stars(N, r), 3);
    const gens = [null, planet, play, pyramid, grid, null, word];
    gens.forEach((g, i) => geo.setAttribute("p" + i, g ? new THREE.BufferAttribute(g(N, r), 3) : starAttr));
    geo.setAttribute("position", starAttr);
    const rand = new Float32Array(N), size = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      rand[i] = r();
      size[i] = 0.55 + Math.pow(r(), 3) * 1.6;
    }
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);

    this.uniforms = {
      uMorph: { value: this.m },
      uTime: { value: 0 },
      uSize: { value: mobile ? 2.6 : 2.9 },
      uPR: { value: 1 },
      uVel: { value: 0 },
      uBurst: { value: 0 },
      uMotion: { value: reduced ? 0 : 1 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uMouseStr: { value: 0 },
      uColor: { value: new THREE.Color(...COLORS[0]) },
      uAlpha: { value: 0.9 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.scene.add(this.points);

    this.onResize = this.onResize.bind(this);
    this.onMove = this.onMove.bind(this);
    this.onDown = this.onDown.bind(this);
    this.onVis = this.onVis.bind(this);
    this.tick = this.tick.bind(this);
    window.addEventListener("resize", this.onResize);
    window.addEventListener("pointermove", this.onMove, { passive: true });
    window.addEventListener("pointerdown", this.onDown, { passive: true });
    document.addEventListener("visibilitychange", this.onVis);
    this.onResize();
    this.start();
  }

  release() {
    this.held = false;
  }

  onResize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const pr = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 1.75);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.uniforms.uPR.value = pr;
    this.halfH = Math.tan(THREE.MathUtils.degToRad(17.5)) * 10;
    this.halfW = this.halfH * this.camera.aspect;
    this.narrow = w < 900;
  }

  onMove(e) {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.hasMouse = e.pointerType === "mouse";
  }

  onDown(e) {
    if (e.target.closest && e.target.closest("a, button, input")) return;
    if (!this.reduced) this.burst = 1;
  }

  onVis() {
    if (document.hidden) this.stop();
    else this.start();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  tick() {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = (this.uniforms.uTime.value += dt);

    // morph state
    const target = this.held ? 0 : this.getTarget();
    const k = this.reduced ? 1 : 1 - Math.exp(-dt * 2.6);
    this.m += (target - this.m) * k;
    if (Math.abs(target - this.m) < 0.0005) this.m = target;
    this.uniforms.uMorph.value = this.m;

    // weights of the two formations we're between
    const base = Math.floor(this.m), f = this.m - base;
    const nb = Math.min(base + 1, 6);
    const w = (arr) => arr[base] * (1 - f) + arr[nb] * f;
    const lerp3 = (i) => COLORS[base][i] * (1 - f) + COLORS[nb][i] * f;
    this.uniforms.uColor.value.setRGB(lerp3(0), lerp3(1), lerp3(2));
    const starW = (base === 5 || base === 0 ? 1 - f : 0) + (nb === 5 || nb === 0 ? f : 0);
    this.uniforms.uAlpha.value = 0.95 - Math.min(1, starW) * 0.55;

    // layout (position/scale per formation)
    const la = this.layout(base, this.narrow), lb = this.layout(nb, this.narrow);
    const ease = f * f * (3 - 2 * f);
    this.points.position.x = (la.x + (lb.x - la.x) * ease) * this.halfW;
    this.points.position.y = (la.y + (lb.y - la.y) * ease) * this.halfH;
    const fit = this.narrow ? Math.min(1, this.halfW / 3.0) : 1;
    const s = (la.s + (lb.s - la.s) * ease) * fit;
    this.points.scale.setScalar(s);

    // spin: drift in spinning formations, settle face-on for flat ones
    const spin = w(SPIN);
    if (!this.reduced) this.angle += dt * 0.22 * spin;
    const settle = Math.round(this.angle / (Math.PI * 2)) * Math.PI * 2;
    this.angle += (settle - this.angle) * (1 - spin) * Math.min(1, dt * 1.6);

    // parallax tilt toward the cursor
    this.mouseS.lerp(this.hasMouse ? this.mouse : ZERO2, 1 - Math.exp(-dt * 4));
    this.tilt.lerp(this.mouseS, 1 - Math.exp(-dt * 2));
    const pyr = base === 3 ? 1 - f : nb === 3 ? f : 0;
    this.points.rotation.y = this.angle + this.tilt.x * 0.28;
    this.points.rotation.x = -this.tilt.y * 0.16 + pyr * 0.32;

    // cursor in world space (on the z=0 plane)
    if (this.hasMouse && !this.reduced) {
      this.uniforms.uMouse.value.set(this.mouseS.x * this.halfW, this.mouseS.y * this.halfH, 0);
      this.uniforms.uMouseStr.value += (1 - this.uniforms.uMouseStr.value) * Math.min(1, dt * 3);
    } else this.uniforms.uMouseStr.value *= 0.9;

    // scroll speed and click burst
    const v = Math.abs(this.velocity ? this.velocity() : 0);
    this.vel += (Math.min(v, 60) - this.vel) * Math.min(1, dt * 5);
    this.uniforms.uVel.value = this.vel;
    this.burst *= Math.exp(-dt * 3.2);
    this.uniforms.uBurst.value = this.burst;

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerdown", this.onDown);
    document.removeEventListener("visibilitychange", this.onVis);
    this.points.geometry.dispose();
    this.points.material.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
  }
}
