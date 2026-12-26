/* The camera, the light and the time of day */
import * as THREE from "three";
import { build, rickshaw, frame, at, S } from "./build.js";

const STOPS = [S.start, S.home, S.cinema, S.dark, S.hoard, S.iba, S.tri, S.banners, S.ads, S.bazaar, S.tea];
export const LAST = STOPS.length - 1;
/* camera at each stop: [metres behind, side, height], look: [metres ahead, side, height], wide = extra distance on phones */
const RIDE = { c: [7.6, 0.6, 2.7], l: [14, 0, 3.1] };
const CAM = [
  { c: [3.5, 0.35, 1.45], l: [0, 0, 1.28] },
  { c: [4.2, 4.0, 2.2], l: [0.4, -5.2, 5.7] },
  { c: [2.0, -4.9, 2.6], l: [0.2, 9, 6.0], n: -10 },
  { c: [6.2, 1.0, 1.9], l: [8, -0.3, 1.8] },
  { c: [7, 0.5, 1.7], l: [16, 0, 7.0] },
  { c: [7.5, 0.3, 1.8], l: [10, 0, 5.9] },
  { c: [2.0, 5.0, 2.6], l: [0.2, -9, 7.4], n: 10.5 },
  { c: [6.6, 0.4, 2.0], l: [14, 0, 4.5] },
  { c: [1.4, -4.6, 2.3], l: [5.4, 8, 5.4], n: -8 },
  { c: [6.8, 0.2, 2.5], l: [14, 0, 3.9] },
  { c: [5.4, -1.5, 2.1], l: [9, 1.6, 2.35] },
];
/* [at, sky, horizon, sunlight, ambient, sun strength, ambient strength, darkness] */
const DAY = [
  [0, "#4bb3c9", "#ffe3b0", "#fff0cf", "#bfe3ee", 2.3, 1.7, 0.1],
  [1.2, "#4aa0c4", "#ffd79a", "#ffe2ac", "#bcd9ee", 2.2, 1.6, 0.15],
  [2, "#4a5fa8", "#ff9f6b", "#ffb070", "#b9a6d8", 1.7, 1.35, 0.6],
  [2.6, "#232a63", "#e2607f", "#ff8a78", "#8a7cc0", 0.8, 1.0, 0.9],
  [3, "#04050c", "#0b0e1f", "#40507a", "#39456b", 0.12, 0.26, 1],
  [3.45, "#04050c", "#0b0e1f", "#40507a", "#39456b", 0.12, 0.26, 1],
  [3.8, "#101852", "#6a3a86", "#8c9cff", "#8d88d4", 0.7, 1.45, 1],
  [8, "#0c1346", "#3c4796", "#8c9cff", "#8f96e0", 0.7, 1.45, 1],
  [9.3, "#1a2a66", "#7d5aa0", "#a7a8ff", "#9f9fe0", 0.8, 1.45, 0.95],
  [10, "#4c86bf", "#ffbe9a", "#ffd0a0", "#c3b8e0", 1.9, 1.5, 0.45],
].map(([u, a, b, c, d, ...n]) => [u, ...[a, b, c, d].map((x) => new THREE.Color(x)), ...n]);

const sm = (t) => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class Ride {
  constructor(canvas, { still, onStop, onPick, onHover }) {
    this.still = still;
    this.u = 0;
    this.t = 0;
    this.last = -1;
    this.idle = 0;
    this.cb = { onStop, onPick, onHover };
    this.canvas = canvas;
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2));
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#fff", 22, 118);
    this.cam = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
    this.sun = new THREE.DirectionalLight("#fff", 2);
    this.amb = new THREE.HemisphereLight("#fff", "#8a6a62", 1.4);
    this.scene.add(this.sun, this.sun.target, this.amb);
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, n: { value: 0 }, sun: { value: 0 } },
        vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform vec3 a;uniform vec3 b;uniform float n;uniform float sun;varying vec3 p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
void main(){float y=max(p.y,0.);vec3 c=mix(b,a,smoothstep(0.,.55,y));
vec2 g=vec2(atan(p.x,p.z)*60.,p.y*90.);float s=step(.985,h(floor(g)))*smoothstep(.35,.05,length(fract(g)-.5));c+=s*n*smoothstep(.1,.4,p.y);
vec3 d=normalize(vec3(-.13,.115,-1.));float q=distance(p,d);c=mix(c,vec3(1.,.93,.72),sun*(1.-smoothstep(.055,.06,q)));c+=vec3(1.,.55,.3)*sun*.5*exp(-q*5.);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`,
      })
    );
    this.scene.add(this.sky);
    this.w = build(this.scene);
    this.rk = rickshaw();
    this.scene.add(this.rk.group);
    this.rk.plate.userData.pick = { bell: true };
    this.w.picks.push(this.rk.plate);
    // soft shadow under the rickshaw
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d"), a = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    a.addColorStop(0, "rgba(10,4,20,.6)");
    a.addColorStop(1, "rgba(10,4,20,0)");
    g.fillStyle = a;
    g.fillRect(0, 0, 128, 128);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, 0.03, -0.9);
    this.rk.group.add(sh);
    this.ray = new THREE.Raycaster();
    this.p = new THREE.Vector3();
    this.q = new THREE.Vector3();
    this.mx = this.my = this.lx = this.ly = 0;
    this.colors = [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()];
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.clock = performance.now();
    const loop = (now) => {
      this.raf = requestAnimationFrame(loop);
      if (this.paused) return void (this.clock = now);
      // drop the resolution a step if the device is struggling
      const ms = now - this.clock;
      if (ms < 250) this.avg = (this.avg ?? 16) * 0.97 + ms * 0.03;
      if (this.avg > 27 && this.r.getPixelRatio() > 0.8) {
        this.r.setPixelRatio(Math.max(0.75, this.r.getPixelRatio() * 0.75));
        this.avg = 16;
        this.resize();
      }
      this.step(Math.min(0.05, ms / 1000), now / 1000);
      this.clock = now;
    };
    this.raf = requestAnimationFrame(loop);
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.narrow = clamp((1.35 - w / h) / 0.85);
    this.cam.fov = 50 + this.narrow * 21;
    // keep the subject clear of the card: right of it on wide screens, above it on phones
    this.cam.setViewOffset(w, h, -w * 0.11 * (1 - this.narrow), h * 0.13 * this.narrow, w, h);
    this.cam.updateProjectionMatrix();
    this.w.glow.uniforms.px.value = (h * this.r.getPixelRatio()) / (2 * Math.tan((this.cam.fov * Math.PI) / 360));
  }
  move(d) {
    this.t = clamp(this.t + d, 0, LAST);
    this.idle = 0;
    this.auto = false;
  }
  go(i) {
    this.t = clamp(i, 0, LAST);
    this.auto = true;
  }
  step(dt, time) {
    // settle onto a stop when the visitor lets go near one
    this.idle += dt;
    const near = Math.round(this.t);
    if (!this.auto && this.idle > 0.5 && Math.abs(this.t - near) < 0.36) this.t += (near - this.t) * Math.min(1, dt * 3);
    const d = this.t - this.u;
    if (this.still) this.u = this.t;
    else if (this.auto) this.u += clamp(d * 1.9, -1.1, 1.1) * dt;
    else this.u += d * Math.min(1, dt * 4.5);
    this.draw(time);
  }
  draw(time) {
    const u = clamp(this.u, 0, LAST), i = Math.min(LAST - 1, Math.floor(u)), f = u - i;
    const e = sm(f), s = STOPS[i] + (STOPS[i + 1] - STOPS[i]) * e;
    this.s = s;
    const stop = Math.round(u);
    if (stop !== this.last) this.cb.onStop((this.last = stop));
    // rickshaw
    const fr = frame(s), g = this.rk.group, speed = Math.sin(Math.PI * f);
    at(s, 0, 0, g.position);
    g.rotation.y = fr.h;
    if (!this.still) {
      g.position.y = Math.abs(Math.sin(s * 1.7)) * 0.02 * speed;
      g.rotation.z = Math.sin(s * 0.9) * 0.018 * speed;
    }
    this.rk.roll(s);
    // camera
    const A = CAM[i], B = CAM[i + 1], w = Math.pow(speed, 1.4) * 0.92, k = 1 + this.narrow * 0.42;
    const mix = (n, j) => (A[n][j] + (B[n][j] - A[n][j]) * e) * (1 - w) + RIDE[n][j] * w;
    const tight = clamp(1 - u * 1.6);
    const back = mix("c", 0) * (1 + (k - 1) * (0.55 - tight * 0.35)), side = mix("c", 1) + ((((A.n ?? A.c[1]) - A.c[1]) * (1 - e) + ((B.n ?? B.c[1]) - B.c[1]) * e) * (1 - w)) * this.narrow;
    at(s - back, side, mix("c", 2), this.p);
    at(s + mix("l", 0), mix("l", 1), mix("l", 2) - this.narrow * 0.25 * (1 - tight), this.q);
    this.lx += (this.mx - this.lx) * 0.05;
    this.ly += (this.my - this.ly) * 0.05;
    if (!this.still) {
      this.p.x += this.lx * 0.45 * (1 - tight * 0.6);
      this.p.y += -this.ly * 0.3 * (1 - tight * 0.6);
    }
    this.p.y = Math.max(0.5, this.p.y);
    this.cam.position.copy(this.p);
    this.cam.lookAt(this.q);
    this.sky.position.copy(this.p);
    // time of day
    let n = 0;
    while (n < DAY.length - 2 && u > DAY[n + 1][0]) n++;
    const a = DAY[n], b = DAY[n + 1], x = sm(clamp((u - a[0]) / (b[0] - a[0]))), N = (j) => a[j] + (b[j] - a[j]) * x;
    const [c1, c2, c3, c4] = this.colors.map((c, j) => c.lerpColors(a[j + 1], b[j + 1], x));
    const dark = N(7), U = this.sky.material.uniforms;
    U.a.value.copy(c1);
    U.b.value.copy(c2);
    U.n.value = clamp((dark - 0.85) * 7);
    U.sun.value = clamp((u - 9.45) * 2.2);
    this.scene.fog.color.copy(c2);
    this.scene.fog.near = 22 - 12 * clamp(1 - Math.abs(u - 3.2) * 2.5);
    this.scene.fog.far = 118;
    this.sun.color.copy(c3);
    this.amb.color.copy(c4);
    this.sun.intensity = N(5);
    this.amb.intensity = N(6);
    this.sun.position.set(this.p.x + 14, 26, this.p.z + 18);
    this.sun.target.position.copy(this.p);
    // the power: cuts out before stop 3, stutters back after it
    let pw = u < 2.7 ? 1 : u < 2.86 ? (Math.sin(u * 240) > 0 ? 0.9 : 0.15) : u < 3.42 ? 0 : u < 3.58 ? (Math.sin(u * 300) > 0.1 ? 1 : 0.05) : 1;
    if (this.still) pw = u === 3 ? 0 : 1;
    const L = pw * (0.12 + dark * 0.72);
    this.w.powered.forEach(([m, q, basic]) => (basic ? m.color.set("#7dffb0").multiplyScalar(0.1 + pw * 0.9) : (m.emissiveIntensity = L * q)));
    this.w.glow.uniforms.k.value = pw * clamp(dark * 1.1 - 0.08) * 0.75;
    this.w.bulbs.material.color.setScalar(0.12 + pw * 0.88);
    this.rk.lampLight.intensity = dark * (6 + (1 - pw) * 7);
    this.rk.plateMat.emissiveIntensity = 0.12 + dark * 0.3;
    // only what's nearby is drawn
    // (and when the camera backs off the road, whatever it backs into steps aside)
    const off = Math.abs(side) > 4.2 ? Math.sign(side) : 0;
    this.w.chunks.forEach(([o, cs, reach, q]) => (o.visible = cs > s - back - reach && cs < s + 122 + (reach > 100 ? 60 : 0) && !(off && q * off > 3 && Math.abs(cs - s) < 10 + this.narrow * 14)));
    if (!this.still) this.w.ticks.forEach((t) => t(time));
    else if (!this.ticked) (this.ticked = 1), this.w.ticks.forEach((t) => t(1));
    this.r.render(this.scene, this.cam);
  }
  hit(x, y) {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.cam);
    const h = this.ray.intersectObjects(this.w.picks.filter((o) => o.parent.visible), false)[0];
    return h && h.distance < 60 ? h.object.userData.pick : null;
  }
  point(x, y, mouse) {
    this.mx = (x / innerWidth) * 2 - 1;
    this.my = (y / innerHeight) * 2 - 1;
    if (mouse) this.cb.onHover(this.hit(x, y));
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.r.dispose();
  }
}
