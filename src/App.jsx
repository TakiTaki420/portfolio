import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { initSmooth, lenis, ScrollTrigger, SiteContext, scrollTo } from "./lib/motion.js";
import { Cursor, Preloader, Transition, Nav, Footer } from "./components/chrome.jsx";
import Dock from "./components/Dock.jsx";
import Home from "./pages/Home.jsx";
import Reel from "./pages/Reel.jsx";
import Tribhuj from "./pages/Tribhuj.jsx";

const ROUTES = { home: Home, reel: Reel, tribhuj: Tribhuj };
const TITLES = {
  home: "Abid Rad Taki · Creator, founder, builder",
  reel: "The Reel · Abid Rad Taki",
  tribhuj: "Tribhuj · Abid Rad Taki",
};
const parse = () => {
  const h = window.location.hash.replace("#", "");
  return h === "reel" || h === "tribhuj" ? h : "home";
};

export default function App() {
  const [route, setRoute] = useState(parse);
  const [booted, setBooted] = useState(false);
  const [introDelay, setIntroDelay] = useState(0.15);
  const tr = useRef(null);
  const busy = useRef(false);
  const current = useRef(route);

  useEffect(() => {
    initSmooth();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  useEffect(() => {
    current.current = route;
    document.documentElement.dataset.world = route;
    document.title = TITLES[route];
  }, [route]);

  const go = useCallback((to, section, push = true) => {
    if (busy.current) return;
    if (to === current.current) {
      scrollTo(section ? `#${section}` : 0);
      return;
    }
    busy.current = true;
    tr.current
      .run(to, () => {
        flushSync(() => {
          setIntroDelay(0.7);
          setRoute(to);
        });
        window.scrollTo(0, 0);
        lenis?.scrollTo(0, { immediate: true, force: true });
        ScrollTrigger.refresh();
        if (push) {
          try {
            history.pushState(null, "", to === "home" ? window.location.pathname + window.location.search : `#${to}`);
          } catch {}
        }
        if (section) requestAnimationFrame(() => scrollTo(`#${section}`, { immediate: true, force: true }));
      })
      .then(() => {
        busy.current = false;
      });
  }, []);

  useEffect(() => {
    const onPop = () => {
      const to = parse();
      if (to !== current.current) go(to, null, false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [go]);

  const ctx = useMemo(() => ({ go, booted, route, introDelay, firstLoad: introDelay < 0.5 }), [go, booted, route, introDelay]);
  const Page = ROUTES[route];

  return (
    <SiteContext.Provider value={ctx}>
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById("main").focus())}>
        Skip to content
      </a>
      {!booted && <Preloader onDone={() => setBooted(true)} />}
      <Cursor />
      <Nav />
      <main id="main" tabIndex={-1} key={route}>
        <Page />
      </main>
      <Footer />
      <Dock />
      <div className="frame" aria-hidden="true">
        <i className="frame__c frame__c--tl" />
        <i className="frame__c frame__c--tr" />
        <i className="frame__c frame__c--bl" />
        <i className="frame__c frame__c--br" />
        <span className="frame__safe" />
      </div>
      <Transition ref={tr} />
      <div className="grain" aria-hidden="true" />
    </SiteContext.Provider>
  );
}
