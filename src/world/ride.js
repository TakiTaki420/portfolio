/* The camera, the light, the rickshaw, and going in and out of the buildings */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { loadScene, loadRickshaw, picture, lights, small } from "./assets.js";

/* metres along the road. These match tools/blender/street.py */
const S = [4, 34, 64, 92, 104, 136, 166, 196, 230, 262, 296];
export const LAST = S.length - 1;
const RIDE = { c: [6.6, 0.5, 2.35], l: [12, 0, 2.2] };
/* camera at each stop: [metres behind, side, height], look: [metres ahead, side, height] */
const CAM = [
  { c: [3.9, 1.5, 1.75], l: [0.2, -0.1, 1.12] },
  { c: [8.2, -2.5, 2.3], l: [1.2, 2.9, 2.35] },
  { c: [7.4, 2.5, 2.1], l: [0.8, -4.2, 3.0] },
  { c: [6.0, -0.9, 1.9], l: [6, 1.6, 1.9] },
  { c: [13, -2.6, 2.5], l: [1.5, 2.8, 5.6] },
  { c: [8.6, 2.6, 2.2], l: [0.8, -4.8, 2.9] },
  { c: [10, -2.6, 2.4], l: [0.8, 2.9, 4.1] },
  { c: [8.6, 1.6, 2.1], l: [2.6, -2.2, 3.1] },
  { c: [15.5, -2.6, 2.4], l: [1.6, 2.4, 5.5] },
  { c: [7.4, 2.6, 2.2], l: [0.8, -4.0, 2.7] },
  { c: [6.4, -2.4, 2.05], l: [5.6, 2.9, 1.9] },
];
/* street piece i covers SPAN[i], with its own time of day */
const SPAN = [[-18, 19], [19, 49], [49, 80], [80, 120], [120, 151], [151, 181], [181, 215], [215, 245], [245, 282], [282, 400]];
/* [exposure, haze colour, haze start, haze end, sky picture, sky strength] */
const DAY = [
  [0.85, "#c9d6e2", 30, 260, 0, 0.9], [0.95, "#e6c9a4", 26, 230, 0, 0.9], [0.9, "#e7a283", 22, 200, 2, 0.8],
  ...Array(6).fill([1.75, "#141a38", 16, 150, 4, 0.075]), [0.85, "#f0c3a0", 45, 340, 9, 0.42],
];
/* the doors: [which building side, metres along the wall, metres back from the pavement] */
const DOOR = { home: [1, -1.7, 0, 1], cinema: [-1, 0, 0, 2], studio: [1, 2.2, 0, 4], iba: [-1, 0, 5.2, 5], tribhuj: [1, -2.4, 0, 6], events: [-1, 0, 0, 7], ads: [1, 2.6, 0, 8], bazaar: [-1, 0, 0, 9], tea: [1, 0, -0.6, 10] };
const PLACE = { home: 34, cinema: 64, studio: 104, iba: 136, tribhuj: 166, events: 196, ads: 230, bazaar: 262, tea: 300 };
const EXPOSE = { home: 1.9, cinema: 1.5, studio: 1.15, dark: 3.4, iba: 0.95, tribhuj: 1.0, events: 1.2, ads: 1.05, bazaar: 1.1, tea: 0.75 };

/* the lamps sit on the lower edge of things, so they never cover the words */
const DROP = { screen: 1.35, rank: 1.12, stats: 0.86, cash: 0.1, desk: 0.2, money: 0.05, cup: 0, meta: 0.6, e4: 0.75 };

export function frame(s) {
  const dx = (7 / 46) * Math.cos(s / 46), l = Math.hypot(dx, 1);
  return { x: 7 * Math.sin(s / 46), z: -s, tx: dx / l, tz: -1 / l, rx: 1 / l, rz: dx / l, h: Math.atan2(-dx, 1) };
}
function at(s, side, y, out = new THREE.Vector3()) {
  const f = frame(s);
  return out.set(f.x + f.rx * side, y, f.z + f.rz * side);
}
const V3 = THREE.Vector3, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (t) => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const ease5 = (t) => t * t * t * (t * (6 * t - 15) + 10);

/* a spring that never overshoots: this is what makes every move start and stop softly */
class Spring {
  constructor(v, k) { this.p = v; this.v = v.clone().set(0, 0, 0); this.k = k; }
  to(g, dt) {
    const w = this.k, e = Math.exp(-w * dt);
    for (const a of ["x", "y", "z"]) {
      const d = this.p[a] - g[a], c = this.v[a] + w * d;
      this.p[a] = g[a] + (d + c * dt) * e;
      this.v[a] = (this.v[a] - w * c * dt) * e;
    }
  }
  set(g) { this.p.copy(g); this.v.set(0, 0, 0); }
}

export class Ride {
  constructor(canvas, { still, onStop, onHover, onRoom, onFade }) {
    Object.assign(this, { canvas, still, cb: { onStop, onHover, onRoom, onFade }, t: 0, u: 0, du: 0, last: -1, idle: 9, segs: [], rooms: {}, power: 1, room: null, trip: null, clean: [] });
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    this.maxPR = Math.min(devicePixelRatio || 1, small ? 1.6 : 2);
    r.setPixelRatio(this.maxPR);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#c9d6e2", 30, 260);
    this.cam = new THREE.PerspectiveCamera(45, 1, 0.08, 900);
    this.pm = new THREE.PMREMGenerator(r);
    this.sh = Array.from({ length: 9 }, () => new V3());
    this.glow = { value: 1 };
    this.eye = new Spring(new V3(), 5.2);
    this.look = new Spring(new V3(), 5.2);
    this.g1 = new V3(); this.g2 = new V3(); this.q = new V3();
    this.mx = this.my = this.lx = this.ly = this.yaw = this.pitch = this.gyaw = this.gpitch = 0;
    this.sunDir = new V3(0.4, 1, 0.3);
    this.sun = new THREE.DirectionalLight("#fff", 1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(this.sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -2.8, near: 0.5, far: 26 });
    this.sun.shadow.radius = 3;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);
    this.makeSky();
  }
  async load(onProgress) {
    let n = 0;
    const tick = (p) => p.then((x) => (onProgress?.(++n / 4), x));
    const { skies: k, mean } = await lights();
    this.k = k;
    this.mean = mean ?? {};
    this.mix = null;
    const [rk, a, b] = await Promise.all([
      tick(loadRickshaw(this.sh, null, this.glow)), tick(this.segment(0)), tick(this.segment(1)), tick(this.sky(0)),
    ]);
    if (this.dead) return;
    this.rk = rk;
    this.makeEnvMix(a.env[0]);
    rk.root.traverse((o) => o.isMesh && [o.material].flat().forEach((m) => { m.envMap = this.env.texture; m.needsUpdate = true; }));
    this.body = new THREE.Group();
    this.body.add(rk.root);
    this.scene.add(this.body);
    this.makeFloor();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas);
    this.pose(0, 1, true);
    await this.r.compileAsync?.(this.scene, this.cam);
    this.start();
    // the rest of the street arrives while you look around. A phone only fetches what's coming up next
    if (!small) (async () => {
      for (let i = 2; i < SPAN.length && !this.dead; i++) await this.segment(i).catch(() => 0);
    })();
  }
  segment(i) {
    if (this.segs[i]) return this.segs[i];
    if (!this.skyT[DAY[i][4]]) this.sky(DAY[i][4]).catch((e) => console.error(e));
    this.segs[i] = loadScene(`seg${i}`, { pmrem: this.pm, lights: ["a", "p"] }).then((s) => {
      this.scene.add(s.group);
      s.group.visible = false;
      s.i = i;
      this.segs[i].ok = s;
      this.r.compileAsync?.(s.group, this.cam, this.scene);
      return s;
    });
    this.segs[i].catch((e) => ((this.segs[i].bad = true), console.error(e)));
    return this.segs[i];
  }
  /* asks for the street around u, and says whether it has arrived */
  ready(u) {
    const s = this.s(clamp(u, 0, LAST));
    let ok = true;
    SPAN.forEach(([a, b], i) => {
      if (b < s - 12 || a > s + 40) return;
      this.segment(i);
      if (!this.segs[i].ok && !this.segs[i].bad) ok = false;
    });
    return ok;
  }
  sky(i) {
    return picture(`sky${i}.webp`, { mips: false, max: small ? 1024 : 2048 }).then((t) => (this.skyT[i] = t));
  }
  makeSky() {
    this.skyT = {};
    const u = (this.su = { a: { value: null }, b: { value: null }, ka: { value: 1 }, kb: { value: 1 }, m: { value: 0 }, fog: { value: new THREE.Color() }, ta: { value: new V3(1, 1, 1) }, tb: { value: new V3(1, 1, 1) } });
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(700, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
        vertexShader: "varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform sampler2D a,b;uniform float ka,kb,m;uniform vec3 fog,ta,tb;varying vec3 p;
void main(){vec3 d=normalize(p);vec2 q=vec2(atan(d.x,-d.z)/6.2831853+.5,min(acos(clamp(max(d.y,-.12),-1.,1.))/3.14159265*1024./660.,.999));
vec3 x=texture2D(a,q).rgb;vec3 y=texture2D(b,q).rgb;vec3 c=mix(x*x*ka*ta,y*y*kb*tb,m);
c=mix(c,fog,1.-smoothstep(-.02,.16,d.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
      })
    );
    this.dome.renderOrder = -1;
    this.dome.frustumCulled = false;
    this.scene.add(this.dome);
  }
  /* reflections on the rickshaw fade from one place to the next */
  makeEnvMix(like) {
    this.env = like.clone();
    this.env.texture.mapping = THREE.CubeUVReflectionMapping;
    const u = (this.eu = Object.fromEntries(["a", "b", "c", "d"].map((k) => [k, { value: null }])));
    u.w = { value: new THREE.Vector4() };
    this.eq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: "varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: "uniform sampler2D a,b,c,d;uniform vec4 w;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(a,q).rgb*w.x+texture2D(b,q).rgb*w.y+texture2D(c,q).rgb*w.z+texture2D(d,q).rgb*w.w,1.);}" }));
    this.eq.frustumCulled = false;
    this.ecam = new THREE.Camera();
  }
  makeFloor() {
    const g = new THREE.PlaneGeometry(9, 11, 1, 1).rotateX(-Math.PI / 2);
    this.shade = new THREE.Mesh(g, new THREE.ShadowMaterial({ opacity: 0.6 }));
    this.shade.receiveShadow = true;
    this.shade.position.y = 0.062;
    // the darkness right where the tyres meet the road
    const c = document.createElement("canvas");
    c.width = 128; c.height = 256;
    const x = c.getContext("2d");
    const blob = (px, py, rx, ry, a) => { x.save(); x.translate(px, py); x.scale(rx, ry); const q = x.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(4,3,8,${a})`); q.addColorStop(1, "rgba(4,3,8,0)"); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore(); };
    const X = (m) => 64 + m * 58, Y = (m) => 178 - m * 66; // metres -> pixels
    blob(X(0), Y(0), 56, 48, 0.62); blob(X(0), Y(0.8), 22, 80, 0.35);
    for (const [a, b] of [[-0.52, 0], [0.52, 0], [0, 1.5]]) blob(X(a), Y(b), 8, 20, 0.9);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(128 / 58, 256 / 66).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
    this.blob.position.set(0, 0.058, (178 / 66 - 128 / 66) * -1 + 0);
    this.body.add(this.shade, this.blob);
  }
  start() {
    this.clock = performance.now();
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      const ms = now - this.clock;
      this.clock = now;
      if (this.paused || document.hidden) return;
      // a slow device gets a lighter picture instead of a jerky one
      if (ms < 250) this.avg = (this.avg ?? 14) * 0.96 + ms * 0.04;
      if (this.avg > 24 && now - (this.cut ?? 0) > 1500) {
        this.cut = now;
        this.avg = 16;
        if (this.fx && !this.noFx) this.noFx = true;
        else if (this.r.getPixelRatio() > 0.75) this.r.setPixelRatio(Math.max(0.7, this.r.getPixelRatio() * 0.8));
        this.resize();
      }
      this.step(Math.min(0.05, ms / 1000), now / 1000);
    };
    this.raf = requestAnimationFrame(loop);
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.r.setSize(w, h, false);
    this.narrow = clamp((1.35 - w / h) / 0.85);
    this.lens();
    if (!small && !this.noFx) {
      if (!this.fx) {
        this.fx = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
        this.fx.addPass((this.rp = new RenderPass(this.scene, this.cam)));
        this.fx.addPass((this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.6, 1)));
        this.fx.addPass(new OutputPass());
      }
      this.fx.setPixelRatio(this.r.getPixelRatio());
      this.fx.setSize(w, h);
    }
  }
  lens() {
    const { cam, w, h, narrow } = this, inside = !!this.room;
    cam.aspect = w / h;
    cam.fov = (inside ? 56 : 46) + narrow * (inside ? 18 : 20);
    // keep the subject clear of the card: right of it on wide screens, above it on phones
    cam.setViewOffset(w, h, -w * (inside ? 0.12 : 0.13) * (1 - narrow), h * (inside ? 0.17 : 0.14) * narrow, w, h);
    cam.updateProjectionMatrix();
  }

  /* ---- driving ---- */
  move(d) {
    if (this.room || this.trip) return;
    this.t = clamp(this.t + d, 0, LAST);
    this.idle = 0;
    this.auto = false;
  }
  go(i) {
    i = clamp(i, 0, LAST);
    if (this.room) this.leave();
    if (this.trip) return void (this.next = i);
    this.auto = true;
    // next door: ride there. Across town: fade, and roll up to it
    if (Math.abs(i - this.u) > (this.still ? 0.01 : 2.3)) this.trip = { t: 0, len: this.still ? 0.4 : 1.1, cut: i };
    else this.t = i;
  }
  s(u) {
    const i = Math.min(LAST - 1, Math.floor(u));
    return lerp(S[i], S[i + 1], u - i);
  }
  /* where the camera wants to be when the rickshaw is at u */
  aim(u, eye, look) {
    const i = Math.min(LAST, Math.round(u)), a = Math.abs(u - i), w = 1 - sm(clamp((a - 0.04) / 0.34)), s = this.s(u), c = CAM[i], n = this.narrow ?? 0;
    const p = (k, j) => lerp(RIDE[k][j], c[k][j], w), far = 1 + n * 0.28;
    at(s - p("c", 0) * far, clamp(p("c", 1), -2.7, 2.7), p("c", 2), eye);
    at(s + p("l", 0), p("l", 1), p("l", 2), look);
  }
  pose(dt, time, snap) {
    this.aim(this.u, this.g1, this.g2);
    if (snap) return this.eye.set(this.g1), this.look.set(this.g2);
    this.eye.to(this.g1, dt);
    this.look.to(this.g2, dt);
  }
  step(dt, time) {
    this.time = time;
    if (this.trip) this.travel(dt);
    this.lx += (this.mx - this.lx) * Math.min(1, dt * 3.5);
    this.ly += (this.my - this.ly) * Math.min(1, dt * 3.5);
    this.yaw += (this.gyaw - this.yaw) * Math.min(1, dt * 7);
    this.pitch += (this.gpitch - this.pitch) * Math.min(1, dt * 7);
    const room = this.room && this.rooms[this.room];
    if (room) this.inside(room, dt, time);
    else this.street(dt, time);
    const { cam } = this, sway = this.still ? 0 : 1;
    cam.position.copy(this.eye.p);
    if (!this.still) cam.position.y += Math.sin(time * 1.3) * 0.004;
    cam.lookAt(this.look.p);
    cam.rotateY(-this.lx * (room ? 0.1 : 0.06) * sway + this.yaw);
    cam.rotateX(-this.ly * (room ? 0.05 : 0.03) * sway + this.pitch);
    cam.updateMatrixWorld();
    this.cb.onFrame?.(this);
    const sc = room ? room.scene : this.scene;
    if (this.fx && !this.noFx) {
      this.rp.scene = sc;
      this.fx.render();
    } else this.r.render(sc, cam);
  }
  street(dt, time) {
    // roll to a stop when the visitor lets go near one
    this.idle += dt;
    const near = Math.round(this.t);
    if (!this.auto && this.idle > 0.35 && Math.abs(this.t - near) < 0.42) this.t += (near - this.t) * Math.min(1, dt * 2.6);
    if (this.still) (this.u = this.t), (this.du = 0);
    else {
      // speed builds up and dies away: no jumps, whatever the wheel does
      const w = 2.7, dir = Math.sign(this.t - this.u), way = this.t === this.u || this.ready(this.u + dir * 0.4);
      const want = way ? clamp((this.t - this.u) * w * 0.62, -1.15, 1.15) : 0;
      this.du += (want - this.du) * (1 - Math.exp(-dt * w * 1.7));
      this.u = clamp(this.u + this.du * dt, 0, LAST);
    }
    const u = this.u, s = this.s(u), ds = s - (this.ps ?? s), i = Math.round(u);
    this.ps = s;
    if (i !== this.last) {
      this.last = i;
      this.cb.onStop(i);
      this.ready(i);
      this.ready(i + 1);
      for (const k in DOOR) if (Math.abs(DOOR[k][3] - i) < 0.6) this.want(k);
    }
    this.pose(dt, time, this.still);
    // rickshaw
    const f = frame(s), ahead = frame(s + 3), rk = this.rk, turn = ds / 0.355;
    this.body.position.set(f.x, 0, f.z);
    this.body.rotation.y = f.h;
    rk.root.position.y = 0.052 + (this.still ? 0 : Math.sin(s * 5.1) * 0.0045 * clamp(Math.abs(ds) * 40));
    rk.root.rotation.z = this.still ? 0 : Math.sin(s * 1.7) * 0.004 * clamp(Math.abs(ds) * 40);
    for (const w of ["wheel_L", "wheel_R", "wheel_F"]) rk.n[w].rotation.x -= turn;
    const steer = clamp((ahead.h - f.h) * 2.2, -0.4, 0.4);
    rk.n.steer.rotation.y += (steer - rk.n.steer.rotation.y) * Math.min(1, dt * 4);
    this.ped = (this.ped ?? 0) + Math.max(0, turn) * 0.42;
    rk.n.crank.rotation.x = -this.ped;
    rk.n.pedal_L.rotation.x = rk.n.pedal_R.rotation.x = this.ped;
    rk.mix.setTime((((this.ped / (Math.PI * 2)) % 1) + 1) % 1 * rk.turn);
    this.sw = (this.sw ?? 0) + ((ds / Math.max(dt, 0.001)) * 0.02 - (this.sw ?? 0)) * Math.min(1, dt * 3);
    rk.n.tassels.rotation.x = rk.n.lamp.rotation.x = this.still ? 0 : -this.sw + Math.sin(time * 2.1) * 0.03;
    this.light(u, s, dt, time);
  }
  light(u, s, dt, time) {
    // load-shedding: the power goes at stop 3 and comes back on the way to the studio
    let on = u > 2.72 && u < 3.5 ? 0 : 1;
    if (!this.still && ((u > 2.6 && u < 2.72) || (u >= 3.5 && u < 3.62))) on = Math.sin(time * 41) + Math.sin(time * 17) > 0.2 ? 1 : 0.1;
    this.power += (on - this.power) * Math.min(1, dt * 16);
    this.glow.value = this.power;
    // which two places are we between
    let i = SPAN.findIndex((q) => s < q[1]);
    if (i < 0) i = SPAN.length - 1;
    const mid = (k) => k === 3 ? 87 : (SPAN[k][0] + Math.min(SPAN[k][1], 312)) / 2, dir = s > mid(i) ? 1 : -1, o = clamp(i + dir, 0, SPAN.length - 1);
    const m = o === i ? 0 : clamp(Math.abs(s - mid(i)) / Math.abs(mid(o) - mid(i))), A = this.segs[i]?.ok, B = this.segs[o]?.ok ?? A, a = DAY[i], b = DAY[o];
    const w = sm(m), dark = 1 - this.power;
    this.expo = lerp(a[0], b[0], w) * (1 + dark * 0.9);
    this.r.toneMappingExposure = this.expo;
    if (this.bloom) (this.bloom.threshold = 1.1 / this.expo), (this.bloom.strength = 0.08 + 0.2 * lerp(+(a[4] === 4), +(b[4] === 4), w));
    const c1 = this.c1 ?? (this.c1 = new THREE.Color()), fog = this.scene.fog;
    fog.color.set(a[1]).multiplyScalar(a[4] === 4 ? 0.16 : 1).lerp(c1.set(b[1]).multiplyScalar(b[4] === 4 ? 0.16 : 1), w);
    fog.near = lerp(a[2], b[2], w);
    fog.far = lerp(a[3], b[3], w);
    const ta = this.skyT[a[4]], tb = this.skyT[b[4]] ?? ta;
    if (ta) {
      for (const [n, q] of [["ta", a], ["tb", b]]) q[4] === 4 ? this.su[n].value.set(0.55, 0.72, 1.5) : this.su[n].value.set(1, 1, 1);
      this.su.a.value = ta; this.su.b.value = tb;
      this.su.ka.value = this.k[a[4]] * a[5]; this.su.kb.value = (this.k[b[4]] ?? 1) * b[5]; this.su.m.value = w;
    }
    this.su.fog.value.copy(fog.color);
    this.dome.position.set(this.eye.p.x, 0, this.eye.p.z);
    for (const q of this.segs) {
      const g = q?.ok;
      if (!g) continue;
      g.group.visible = SPAN[g.i][1] > s - 26 && SPAN[g.i][0] < s + (small ? 85 : 125);
      g.u.mixAB.value.set(1, this.power);
      const me = this.mean[g.i], x = this.mean[i], y = this.mean[o] ?? x;
      if (me && x) g.u.tint.value.set(...[0, 1, 2].map((c) => clamp(lerp(x[c], y[c], w) / me[c], 0.04, 14)));
      g.u.glow.value = this.power;
      g.u.amb.value.set(0.022, 0.027, 0.048).multiplyScalar(lerp(+(a[4] === 4), +(b[4] === 4), w)); // the glow of the city at night
      const e0 = g.env[this.power > 0.4 ? 2 : 0].texture;
      if (g.e !== e0) (g.e = e0), g.mats.forEach((x) => (x.envMap = e0));
    }
    if (!A) return;
    // light on the rickshaw, from the nearest two measured spots
    const pr = this.probes(), j = clamp(pr.findIndex((q) => q.s > s), 1, pr.length - 1), p = pr[j - 1], q = pr[j], v = clamp((s - p.s) / (q.s - p.s));
    for (let k = 0; k < 9; k++) this.sh[k].fromArray(p.a[k]).lerp(this.q.fromArray(q.a[k]), v).addScaledVector(this.q.fromArray(p.p[k]).lerp(this.g1.fromArray(q.p[k]), v), this.power);
    const sv = lerp(p.sun, q.sun, v), lum = (x) => x.x * 0.3 + x.y * 0.6 + x.z * 0.1;
    // direct sun when it reaches the road, otherwise the strongest lamp nearby decides where the shadow falls
    const D = this.g1.set(lum(this.sh[3]), Math.max(0.0001, lum(this.sh[1])), lum(this.sh[2])).normalize();
    D.y = Math.max(D.y, 0.55);
    const day = sv * (p.seg === i || p.seg === o ? 1 : 0) * (p.sunc[0] > 1 ? 1 : 0);
    D.lerp(this.q.fromArray(p.sund).setY(Math.max(p.sund[1], 0.3)), day).normalize();
    this.sunDir.lerp(D, Math.min(1, dt * 3 + (this.lit ? 0 : 1))).normalize();
    this.lit = true;
    this.sun.color.setRGB(...p.sunc.map((x) => x / Math.max(...p.sunc)));
    this.sun.intensity = Math.max(0.0001, Math.max(...p.sunc) * sv);
    this.sun.target.position.copy(this.body.position).add(this.q.set(frame(s).tx * 0.6, 0.8, frame(s).tz * 0.6));
    this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 12);
    this.shade.material.opacity = lerp(0.42, 0.74, day);
    // reflections
    const C = B.env[0] ? B : A, e = this.eu;
    e.a.value = A.env[0].texture; e.b.value = A.env[1].texture; e.c.value = C.env[0].texture; e.d.value = C.env[1].texture;
    const key = `${i}${o}${w.toFixed(2)}${this.power.toFixed(2)}${C.i}`;
    if (key !== this.ekey) {
      this.ekey = key;
      e.w.value.set(1 - w, (1 - w) * this.power, w, w * this.power);
      this.r.setRenderTarget(this.env);
      this.r.render(this.eq, this.ecam);
      this.r.setRenderTarget(null);
    }
  }
  probes() {
    const n = this.segs.filter((q) => q?.ok).length;
    if (n !== this.pn) {
      this.pn = n;
      this.pr = this.segs.flatMap((q) => (q?.ok ? q.ok.info.probes.map((x) => ({ ...x, seg: q.ok.i, sund: q.ok.info.sun, sunc: q.ok.info.sunc })) : []));
    }
    return this.pr;
  }

  /* ---- going inside ---- */
  door(k, out, back = 0) {
    const [side, x, y] = DOOR[k];
    return at(PLACE[k] - side * x, side * (4.7 + y + back), 1.55, out);
  }
  want(k) {
    return (this.rooms[k] ??= loadScene(`room_${k}`, { pmrem: this.pm, lights: k === "studio" ? ["a", "d"] : ["a"] }).then((r) => {
      r.scene = new THREE.Scene();
      r.scene.add(r.group);
      if (k === "tea") {
        const t = this.skyT[9];
        const d = this.dome.clone();
        d.material = this.dome.material.clone();
        Object.assign(d.material.uniforms, { a: { value: t }, b: { value: t }, ka: { value: this.k[9] * 0.85 }, kb: { value: 1 }, m: { value: 0 }, fog: { value: new THREE.Color("#f0c3a0") }, ta: { value: new V3(1, 1, 1) }, tb: { value: new V3(1, 1, 1) } });
        r.scene.add(d);
        r.scene.fog = new THREE.Fog("#f0c3a0", 9, 26);
        this.sky(9).then((x) => (d.material.uniforms.a.value = d.material.uniforms.b.value = x));
      }
      this.r.compileAsync?.(r.scene, this.cam);
      r.ready = true;
      this.rooms[k] = Object.assign(this.rooms[k], r);
      return r;
    }));
  }
  async enter(k, dark = false) {
    if (this.trip || this.room) return;
    this.trip = { k, wait: true };
    try { await this.want(k); } catch (e) { this.trip = null; throw e; }
    const r = this.rooms[k];
    r.dark = dark;
    this.trip = { k, t: 0, len: this.still ? 0.3 : 1.7, from: this.eye.p.clone(), look: this.look.p.clone(), a: this.door(k, new V3(), -2.4), b: this.door(k, new V3(), 1.4), into: true };
  }
  leave() {
    if (this.trip || !this.room) return;
    this.trip = { k: this.room, t: 0, len: this.still ? 0.3 : 0.75, into: false };
  }
  focus(k) {
    const r = this.rooms[this.room];
    if (!r) return;
    this.view = r.info.views[k] ? k : "in";
    this.gyaw = this.gpitch = 0;
  }
  travel(dt) {
    const T = this.trip;
    if (T.wait) return;
    if (T.cut != null) {
      const half = T.len / 2, i = T.cut;
      if (!T.done && T.t >= half) {
        if (!this.ready(i)) return;
        T.done = true;
        this.t = i;
        this.u = this.still || !i ? i : i - 0.3;
        this.du = this.still || !i ? 0 : 0.55;
        this.ps = this.s(this.u);
        this.pose(0, 0, true);
      }
      T.t += dt;
      this.cb.onFade(clamp(T.done ? (T.len - T.t) / half : T.t / half));
      if (T.t >= T.len) this.trip = null;
      return;
    }
    T.t += dt;
    const p = clamp(T.t / T.len);
    if (T.into) {
      this.cb.onFade(clamp((p - 0.74) / 0.24));
      if (p >= 1) {
        this.trip = null;
        this.room = T.k;
        this.view = "in";
        this.yaw = this.gyaw = this.pitch = this.gpitch = 0;
        const v = this.rooms[T.k].info.views.in;
        this.g1.fromArray(v[0]); this.g2.fromArray(v[1]);
        this.look.set(this.g2);
        this.eye.set(this.still ? this.g1 : this.g1.lerp(this.g2, -0.14));
        this.lens();
        this.cb.onRoom(T.k);
        this.cb.onFade(0);
      }
    } else {
      this.cb.onFade(clamp(p / 0.6));
      if (p >= 1) {
        this.trip = null;
        this.room = null;
        this.yaw = this.gyaw = this.pitch = this.gpitch = 0;
        this.aim(this.u, this.g1, this.g2);
        this.look.set(this.g2);
        this.eye.set(this.still ? this.g1 : this.g1.lerp(this.door(T.k, new V3(), -1.5), 0.45));
        this.lens();
        this.cb.onRoom(null);
        this.cb.onFade(0);
        if (this.next != null) this.go(this.next);
        this.next = null;
      }
    }
  }
  inside(r, dt) {
    const v = r.info.views[this.view] ?? r.info.views.in, d = r.dark ? 1 : 0;
    this.g1.fromArray(v[0]); this.g2.fromArray(v[1]);
    if (this.narrow && this.view !== "in") this.g1.lerp(this.g2, -0.22 * this.narrow);
    if (this.still) this.eye.set(this.g1), this.look.set(this.g2);
    else this.eye.to(this.g1, dt * 0.62), this.look.to(this.g2, dt * 0.62);
    r.dk = this.still ? d : (r.dk ?? d) + (d - (r.dk ?? d)) * Math.min(1, dt * 5);
    if (r.env.length > 1) {
      r.u.mixAB.value.set(1 - r.dk, r.dk * (this.still ? 1 : 0.93 + 0.07 * Math.sin(this.time * 9) * Math.sin(this.time * 5.3)));
      r.u.glow.value = 1 - r.dk;
      const e = r.env[r.dk > 0.5 ? 1 : 0].texture;
      if (r.e !== e) (r.e = e), r.mats.forEach((m) => (m.envMap = e));
    }
    this.r.toneMappingExposure = lerp(EXPOSE[this.room], EXPOSE.dark, r.dk);
    if (this.bloom) (this.bloom.threshold = 1.15 / this.r.toneMappingExposure), (this.bloom.strength = this.room === "tea" ? 0.08 : 0.2);
  }

  /* ---- pointing ---- */
  drag(dx, dy) {
    if (!this.room) return;
    this.gyaw = clamp(this.gyaw + dx * 0.0032, -1.1, 1.1);
    this.gpitch = clamp(this.gpitch + dy * 0.0026, -0.45, 0.45);
  }
  /* a 3D point -> place on the page, or null when it is behind you */
  screen(v) {
    const p = this.q.copy(v).project(this.cam);
    return p.z < 1 && p.z > -1 ? [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h] : null;
  }
  lampAt(k, p) {
    const f = /^f(\d)/.exec(k); // Tribhuj's boards get narrower one by one: the lamp goes at the end of each
    if (f) return this.g1.set(p[0], (p[1] - 0.95) / 0.5, p[2] - 1.62 + f[1] * 0.2);
    return this.g1.fromArray(p).setY(p[1] - (DROP[k] ?? 0.52));
  }
  marks() {
    const r = this.room && this.rooms[this.room];
    if (r) return Object.entries(r.info.views).filter(([k]) => k !== "in").map(([k, v]) => [k, this.view === k ? null : this.screen(this.lampAt(k, v[1]))]);
    const k = Object.keys(DOOR).find((d) => DOOR[d][3] === this.last && Math.abs(this.u - this.last) < 0.2);
    return k && !this.trip ? [["door", this.screen(this.door(k, this.g1, 0))]] : [];
  }
  bellAt(x, y) {
    if (this.room || this.trip) return false;
    const p = this.screen(this.g1.copy(this.body.position).add(this.g2.set(-frame(this.ps).tx * 0.35, 0.62, -frame(this.ps).tz * 0.35)));
    return p && Math.hypot(p[0] - x, p[1] - y) < Math.min(120, 380 / this.eye.p.distanceTo(this.g1));
  }
  point(x, y) {
    this.mx = (x / innerWidth) * 2 - 1;
    this.my = (y / innerHeight) * 2 - 1;
  }
  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.r.dispose();
  }
}
