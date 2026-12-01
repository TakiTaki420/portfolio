import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createContext, useContext } from "react";

gsap.registerPlugin(ScrollTrigger);

export const reduced =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer =
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export let lenis = null;

export function initSmooth() {
  if (reduced || lenis) return;
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollTo(target, opts = {}) {
  if (lenis) return lenis.scrollTo(target, { duration: 1.4, ...opts });
  if (typeof target === "number") window.scrollTo({ top: target, behavior: opts.immediate ? "auto" : "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: opts.immediate || reduced ? "auto" : "smooth" });
  }
}

export function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle("is-locked", on);
}

export const ease = {
  out: "expo.out",
  inOut: "expo.inOut",
  soft: "power3.out",
};

/* Navigation + boot state shared across pages */
export const SiteContext = createContext({ go: () => {}, booted: false, route: "home" });
export const useSite = () => useContext(SiteContext);

export { gsap, ScrollTrigger };
