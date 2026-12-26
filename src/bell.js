/* kring kring. Only ever plays when someone rings it. */
let ctx;
export function bell() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const t0 = ctx.currentTime;
    for (let k = 0; k < 10; k++) {
      const t = t0 + (k < 5 ? k * 0.055 : 0.36 + (k - 5) * 0.055);
      [2350, 3870, 5920].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f * (k % 2 ? 1.012 : 1);
        g.gain.setValueAtTime(0.09 / (i + 1), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.4);
      });
    }
  } catch {}
}
