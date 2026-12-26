import { createContext, useContext, useMemo } from "react";

/* True once the web fonts are ready, so text can be measured. */
export const FontsReady = createContext(false);

const cache = new Map();
function ratio(text, wdth, font) {
  const key = `${text}|${wdth}|${font}`;
  if (cache.has(key)) return cache.get(key);
  const el = document.createElement("span");
  el.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:900 100px ${font};font-stretch:${wdth}%;letter-spacing:-0.035em`;
  el.innerHTML = [...text].map((c) => `<i style="display:inline-block;white-space:pre;font-style:normal">${c}</i>`).join("");
  document.body.appendChild(el);
  const r = el.getBoundingClientRect().width / 100 || 1;
  el.remove();
  cache.set(key, r);
  return r;
}

/* One line of type sized to fill its box: w and h are fractions of the
   nearest .box (a CSS size container), so it scales with no resize code. */
export function Fit({ text, w = 0.9, h = 1, wdth = 100, font = "Archivo", className = "", style }) {
  const ready = useContext(FontsReady);
  const r = useMemo(() => ratio(text, wdth, font), [text, wdth, font, ready]);
  return (
    <span
      className={`fit ${className}`}
      aria-label={text}
      style={{ fontFamily: font, fontStretch: `${wdth}%`, fontSize: `min(${(w * 100) / r}cqw, ${(h * 100) / 0.72}cqh)`, ...style }}
    >
      {[...text].map((c, i) => (
        <i className="ch" key={i} aria-hidden="true">
          {c}
        </i>
      ))}
    </span>
  );
}

/* Stacked lines, each filling the width. `tall` is the break used on portrait screens. */
export function Lines({ lines, tall, w = 0.92, h = 0.9, wdth = 100, className = "", font }) {
  const set = (ls, k) => (
    <span className={`lines ${tall ? k : ""} ${className}`}>
      {ls.map((t, i) => (
        <Fit key={i} text={t} w={w} h={h / ls.length - 0.02} wdth={wdth} font={font} />
      ))}
    </span>
  );
  return (
    <>
      {set(lines, "is-wide")}
      {tall && set(tall, "is-tall")}
    </>
  );
}

/* Hand-drawn marks, the way thumbnails point at things */
export function Arrow({ className = "" }) {
  return (
    <svg className={`mark ${className}`} viewBox="0 0 200 140" aria-hidden="true">
      <path pathLength="1" d="M12 22 C 60 4, 128 20, 150 104" />
      <path pathLength="1" d="M108 82 C 124 94, 140 106, 152 122 C 160 104, 170 90, 186 76" />
    </svg>
  );
}
export function Ring({ className = "" }) {
  return (
    <svg className={`mark ${className}`} viewBox="0 0 300 140" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" vectorEffect="non-scaling-stroke" d="M212 14 C 120 -4, 14 22, 12 74 C 10 126, 120 138, 190 128 C 262 118, 296 92, 286 58 C 276 24, 190 6, 104 22" />
    </svg>
  );
}
