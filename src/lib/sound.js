/* ============================================================
   SOUND: tiny synthesized UI sounds (no audio files).
   Off by default; the timeline dock has the toggle.
   ============================================================ */
let ctx = null;
let enabled = false;
const listeners = new Set();

try {
  enabled = localStorage.getItem("taki-sound") === "on";
} catch {}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export const sound = {
  get on() {
    return enabled;
  },
  toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem("taki-sound", enabled ? "on" : "off");
    } catch {}
    if (enabled) {
      ac();
      this.tick(1600);
    }
    listeners.forEach((l) => l(enabled));
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  /* short click, for hovering clips */
  tick(freq = 2200) {
    if (!enabled) return;
    const a = ac();
    if (!a) return;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "square";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.025, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.035);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.04);
  },

  /* clapperboard: a sharp filtered noise burst with a wooden body */
  clap() {
    if (!enabled) return;
    const a = ac();
    if (!a) return;
    const len = Math.floor(a.sampleRate * 0.18);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
    const src = a.createBufferSource();
    src.buffer = buf;
    const bp = a.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1700;
    bp.Q.value = 0.9;
    const g = a.createGain();
    g.gain.value = 0.55;
    src.connect(bp).connect(g).connect(a.destination);
    src.start();
    // body thump
    const o = a.createOscillator();
    const og = a.createGain();
    o.frequency.setValueAtTime(190, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(70, a.currentTime + 0.09);
    og.gain.setValueAtTime(0.28, a.currentTime);
    og.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.12);
    o.connect(og).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.13);
  },

  /* whoosh: noise swept through a filter, for whip pans */
  whoosh(dur = 0.45) {
    if (!enabled) return;
    const a = ac();
    if (!a) return;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(300, a.currentTime);
    f.frequency.exponentialRampToValueAtTime(3200, a.currentTime + dur * 0.6);
    f.frequency.exponentialRampToValueAtTime(600, a.currentTime + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.16, a.currentTime + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start();
  },
};
