import { forwardRef, memo, useEffect, useImperativeHandle, useRef } from "react";
import { gsap } from "gsap";
import { ITEMS, Thumb } from "./thumbs.jsx";

/* An endless wall, seen from the inside of a sphere. 42 tiles in a fixed
   7 x 6 block wrap around as you drag, so it never ends. */
const COLS = 7, ROWS = 6;
const CELLS = Array.from({ length: COLS * ROWS }, (_, k) => {
  const c = k % COLS, r = (k / COLS) | 0;
  // rows alternate films and real videos; each repeat is shifted so copies stay far apart
  const n = (c + [0, 2, 5][(r / 2) | 0] + (r % 2) * 3) % 7;
  return { c, r, item: ITEMS[n * 2 + (r % 2)] };
});
const seen = new Set();
CELLS.forEach((x) => {
  x.first = !seen.has(x.item.id);
  seen.add(x.item.id);
});
const mod = (a, n) => ((a % n) + n) % n;
const Art = memo(Thumb);

export const Wall = forwardRef(function Wall({ paused, still, onOpen, onFocusItem }, ref) {
  const root = useRef(null);
  const tiles = useRef([]);
  const s = useRef({ x: 0, y: 0, tx: 0, ty: 0, push: 0, W: 1, H: 1, sx: 1, sy: 1, drag: null, moved: false, hover: null, touched: false, focus: null });
  const live = useRef({});
  live.current = { paused, still, onFocusItem };

  const measure = () => {
    const S = s.current, el = root.current;
    S.W = el.clientWidth;
    S.H = el.clientHeight;
    S.w = Math.max(S.W * 0.31, Math.min(S.W * 0.74, S.H * 0.48));
    if (S.W > 2.4 * S.H) S.w = S.H * 0.7;
    const g = Math.max(10, S.w * 0.035);
    S.sx = S.w + g;
    S.sy = (S.w * 9) / 16 + g;
    el.style.setProperty("--tw", `${S.w}px`);
  };
  const place = (cell) => {
    const S = s.current;
    const BW = COLS * S.sx, BH = ROWS * S.sy;
    const x = mod(cell.c * S.sx + S.x + BW / 2, BW) - BW / 2;
    const y = mod(cell.r * S.sy + (cell.c % 2) * S.sy * 0.5 + S.y + BH / 2, BH) - BH / 2;
    return [x, y];
  };
  const render = () => {
    const S = s.current;
    const R = Math.max(S.W, S.H) * 1.05;
    let best = null, bd = 1e9;
    CELLS.forEach((cell, k) => {
      const el = tiles.current[k];
      const [x, y] = place(cell);
      const d = Math.hypot(x, y * 1.4);
      if (d < bd) (bd = d), (best = cell);
      const off = Math.abs(x) > S.W * 0.5 + S.w * 1.1 || Math.abs(y) > S.H * 0.5 + S.w * 0.8;
      if (off !== el._off) el.style.visibility = (el._off = off) ? "hidden" : "visible";
      if (off) return;
      const a = x / R, b = y / R;
      const lift = S.hover === k ? 60 : 0;
      const z = R * (1 - Math.cos(a) * Math.cos(b)) * 0.9 - S.push * 420 + lift;
      el.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(1)}px,${(Math.sin(b) * R).toFixed(1)}px,${z.toFixed(1)}px) rotateY(${(-a * 57.3).toFixed(2)}deg) rotateX(${(b * 57.3).toFixed(2)}deg)`;
    });
    const f = S.hover != null ? CELLS[S.hover].item : best.item;
    if (f !== S.focus) live.current.onFocusItem((S.focus = f));
  };

  const nearest = (id) => {
    let k = -1, bd = 1e9;
    CELLS.forEach((c, i) => {
      if (c.item.id !== id) return;
      const [x, y] = place(c);
      const d = Math.hypot(x, y);
      if (d < bd) (bd = d), (k = i);
    });
    return k;
  };
  useImperativeHandle(ref, () => ({
    center(id, now) {
      const S = s.current;
      S.x = S.tx;
      S.y = S.ty;
      const [x, y] = place(CELLS[nearest(id)]);
      S.tx -= x;
      S.ty -= y;
      if (now) (S.x = S.tx), (S.y = S.ty), render();
    },
    rect(id) {
      render();
      return tiles.current[nearest(id)].getBoundingClientRect();
    },
  }));

  useEffect(() => {
    measure();
    render();
    const ro = new ResizeObserver(() => (measure(), render()));
    ro.observe(root.current);
    const S = s.current;
    const tick = (t, dt) => {
      if (live.current.paused) return;
      const k = Math.min(3, dt / 16.7);
      if (!S.drag && !S.touched && !live.current.still) (S.tx -= 0.35 * k), (S.ty -= 0.14 * k);
      const e = 1 - Math.pow(0.9, k);
      const vx = (S.tx - S.x) * e, vy = (S.ty - S.y) * e;
      S.x += vx;
      S.y += vy;
      const want = live.current.still ? 0 : Math.min(1, Math.hypot(vx, vy) / 60) + (S.drag ? 0.12 : 0);
      S.push += (want - S.push) * 0.12 * k;
      render();
    };
    gsap.ticker.add(tick);
    const el = root.current;
    const wheel = (e) => {
      e.preventDefault();
      S.touched = true;
      S.tx -= e.shiftKey ? e.deltaY : e.deltaX;
      if (!e.shiftKey) S.ty -= e.deltaY;
    };
    const down = (e) => {
      if (e.button) return;
      S.drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, vx: 0, vy: 0 };
      S.moved = false;
    };
    const move = (e) => {
      const d = S.drag;
      if (!d) return;
      if (!S.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) {
        S.moved = S.touched = true;
        S.hover = null;
        el.classList.add("is-drag");
      }
      if (!S.moved) return;
      d.vx = e.clientX - d.lx;
      d.vy = e.clientY - d.ly;
      S.tx += d.vx * 1.35;
      S.ty += d.vy * 1.35;
      d.lx = e.clientX;
      d.ly = e.clientY;
    };
    const up = () => {
      if (S.drag && S.moved) (S.tx += S.drag.vx * 9), (S.ty += S.drag.vy * 9);
      S.drag = null;
      el.classList.remove("is-drag");
    };
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      ro.disconnect();
      gsap.ticker.remove(tick);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const S = s.current;
  return (
    <div className="wall" ref={root}>
      {CELLS.map((cell, k) => (
        <button
          key={k}
          ref={(el) => (tiles.current[k] = el)}
          className="tile box"
          tabIndex={cell.first ? 0 : -1}
          aria-hidden={cell.first ? undefined : true}
          aria-label={cell.item.title}
          onPointerMove={(e) => e.pointerType === "mouse" && !S.drag && ((S.hover = k), (S.touched = true))}
          onPointerLeave={() => S.hover === k && (S.hover = null)}
          onFocus={(e) => {
            if (!e.currentTarget.matches(":focus-visible")) return;
            const [x, y] = place(cell);
            S.touched = true;
            S.tx = S.x - x;
            S.ty = S.y - y;
          }}
          onDragStart={(e) => e.preventDefault()}
          onClick={(e) => {
            if (S.moved && e.detail) return;
            S.hover = null;
            onOpen(cell.item.id, e.currentTarget.getBoundingClientRect());
          }}
        >
          <Art item={cell.item} />
        </button>
      ))}
    </div>
  );
});
