import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, reduced, finePointer } from "../lib/motion.js";

/* ---------- icons ---------- */
export function Arrow({ dir = "right", size = 16 }) {
  const r = { right: 0, down: 90, upright: -45, left: 180, up: -90 }[dir];
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ transform: `rotate(${r}deg)` }}>
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- split text: words > chars, each char in a mask ---------- */
export function Split({ text, className = "", as: Tag = "span", wordClass = "" }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
          <span className={`split__w ${wordClass}`} aria-hidden="true">
            {[...w].map((c, ci) => (
              <span className="split__c" key={ci} style={{ "--ci": n++ }}>
                {c}
              </span>
            ))}
          </span>
          {wi < words.length - 1 && " "}
        </Fragment>
      ))}
    </Tag>
  );
}

/* ---------- magnetic hover ---------- */
export function Magnetic({ children, strength = 0.35, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer || reduced) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);
  return (
    <span ref={ref} className={`magnetic ${className}`}>
      {children}
    </span>
  );
}

/* ---------- counter that rolls up on scroll ---------- */
export function Counter({ value, prefix = "", suffix = "", decimals = 0, className = "" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const obj = { v: 0 };
    const fmt = () => (el.textContent = obj.v.toFixed(decimals));
    fmt();
    const tw = gsap.to(obj, {
      v: value,
      duration: 2,
      ease: "expo.out",
      onUpdate: fmt,
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
      el.textContent = value.toFixed(decimals);
    };
  }, [value, decimals]);
  return (
    <span className={`counter ${className}`} aria-label={`${prefix}${value}${suffix}`}>
      <span aria-hidden="true">
        {prefix && <span className="counter__affix">{prefix}</span>}
        <span ref={ref}>{value.toFixed(decimals)}</span>
        {suffix && <span className="counter__affix">{suffix}</span>}
      </span>
    </span>
  );
}

/* ---------- generated poster: placeholder art until a real image exists ---------- */
export function Poster({ image, hue = 40, title, sub, index, label = "Image to add", className = "", style }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed)
    return (
      <div className={`poster poster--img ${className}`} style={style}>
        <img src={image} alt={title || ""} loading="lazy" draggable="false" onError={() => setFailed(true)} />
      </div>
    );
  return (
    <div className={`poster ${className}`} style={{ "--h": hue, ...style }} role="img" aria-label={`${label}: ${title || ""}`}>
      <span className="poster__glow" />
      {index != null && <span className="poster__index">{String(index).padStart(2, "0")}</span>}
      <span className="poster__meta">
        <span className="poster__label">{label}</span>
        {title && <span className="poster__title">{title}</span>}
        {sub && <span className="poster__sub">{sub}</span>}
      </span>
    </div>
  );
}

/* ---------- statement whose words light up as you scroll ---------- */
export function ScrollFill({ text, className = "" }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll(".fill__w"),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [text]);
  return (
    <p ref={ref} className={`fill ${className}`}>
      {text.split(" ").map((w, i) => (
        <span className="fill__w" key={i}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

export function Status({ children }) {
  const key = String(children).toLowerCase().replace(/\s+/g, "-");
  return <span className={`status status--${key}`}>{children}</span>;
}

export function ExtLink({ href, children, className = "", cursor = "view" }) {
  if (!href)
    return (
      <span className={`soon ${className}`} data-cursor="soon">
        {children} <em>soon</em>
      </span>
    );
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer" data-cursor={cursor}>
      {children} <Arrow dir="upright" />
    </a>
  );
}

/* ---------- reveal everything marked data-reveal inside a scope ---------- */
export function useReveal(scope, deps = []) {
  useLayoutEffect(() => {
    if (!scope.current || reduced) return;
    const added = [];
    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 60,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          delay: parseFloat(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      gsap.utils.toArray("[data-split-reveal]").forEach((el) => {
        gsap.from(el.querySelectorAll(".split__c"), {
          yPercent: 115,
          rotate: 6,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.018,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      // editing "cut": a red playhead line wipes the element onto the screen
      gsap.utils.toArray("[data-cut]").forEach((el) => {
        const line = document.createElement("span");
        line.className = "cutline";
        el.appendChild(line);
        added.push(line);
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top 90%", once: true } })
          .fromTo(el, { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: 1.15, ease: "expo.inOut" }, 0)
          .fromTo(line, { left: "0%", opacity: 1 }, { left: "100%", duration: 1.15, ease: "expo.inOut" }, 0)
          .to(line, { opacity: 0, duration: 0.25 }, 1.05)
          .set(el, { clearProps: "clipPath" });
      });
      gsap.utils.toArray("[data-line]").forEach((el) => {
        gsap.from(el, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.4,
          ease: "expo.inOut",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
    }, scope);
    return () => {
      ctx.revert();
      added.forEach((n) => n.remove());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { ScrollTrigger };
