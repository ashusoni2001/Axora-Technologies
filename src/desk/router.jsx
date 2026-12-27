/* Page changes without a reload, so the dots can fly from one page's picture to the next.
   Every link is a normal link to a real page: new tabs, refreshes and bookmarks work as usual,
   and the back button returns to where you were on the page. */
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MOVED, PAGES } from "../data/deskPages";
import { Route } from "./route";
import { useStage } from "./stage/context";

const LEAVE = 300; // ms the old page takes to clear
const clean = (pathname) => pathname.replace(/\/+$/, "") || "/";
const known = new Map(PAGES.map((p) => [p.path, p]));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The address something has today: a page that was retired leads to the place that took over from it. */
function today(href) {
  const url = new URL(href, location.href);
  const places = MOVED[clean(url.pathname)];
  const to = places?.[url.hash] ?? places?.[""];
  if (!to) return url;
  const now = new URL(to, url);
  now.search = url.search;
  return now;
}
const placeOf = (url) => ({ path: clean(url.pathname), search: url.search });

/** Title and description of the page. The server sends them too; this is for page changes without a reload. */
function name(path) {
  const page = known.get(path);
  if (!page) return;
  document.title = page.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
}

function scrollToTarget(hash, behavior) {
  const target = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!target) return false;
  target.scrollIntoView({ behavior });
  const heading = target.querySelector("h1, h2, h3") ?? target.closest("section")?.querySelector("h1, h2, h3");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus({ preventScroll: true }); // a screen reader goes on reading here
  return target;
}

/** Follows links and the back button for as long as it runs. `stage()` is the stage, once there is one. */
function follow({ stage, start, setRoute, setLeaving }) {
  let current = start;
  let turn = 0;
  let visit = 0;
  const places = new Map(); // how far down each visited page was
  const remember = () => places.set(visit, scrollY);

  async function go(href, back = null) {
    const url = today(href);
    const next = placeOf(url);
    if (back !== null && url.href !== location.href) history.replaceState(history.state, "", url);
    if (next.path === current.path && next.search === current.search) {
      if (back === null) {
        remember();
        history.pushState({ visit: ++visit }, "", url);
      }
      const behavior = calm() ? "instant" : "smooth";
      if (!scrollToTarget(url.hash, behavior)) scrollTo({ top: back ?? 0, behavior });
      return;
    }

    const mine = ++turn;
    if (back === null) remember();
    setLeaving(next.path);
    stage()?.leave();
    if (!calm()) await new Promise((r) => setTimeout(r, LEAVE));
    if (mine !== turn) return; // another link was pressed meanwhile

    if (back === null) history.pushState({ visit: ++visit }, "", url);
    name(next.path);
    current = next;
    flushSync(() => {
      setRoute(next);
      setLeaving(null);
    });
    if (back !== null) scrollTo({ top: back, behavior: "instant" });
    else if (!scrollToTarget(url.hash, "instant")) scrollTo({ top: 0, behavior: "instant" });
    stage()?.arrive(); // the stage may have started while the old page was leaving
    // a screen reader starts reading at the new page's headline, or at the section the link was for
    if (!document.activeElement?.closest("main")) document.querySelector("main h1")?.focus({ preventScroll: true });
  }

  const onClick = (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.("a[href]");
    if (!a || a.target || a.origin !== location.origin || !known.has(clean(today(a.href).pathname))) return;
    e.preventDefault();
    if (a.matches(".skip")) document.querySelector("main h1")?.focus();
    else go(a.href);
  };
  const onPop = (e) => {
    remember();
    visit = e.state?.visit ?? 0;
    go(location.href, places.get(visit) ?? 0);
  };

  history.scrollRestoration = "manual";
  history.replaceState({ visit: 0 }, "", today(location.href));
  name(start.path);
  const target = scrollToTarget(location.hash, "instant");
  if (target) {
    // on a first visit the fonts arrive after that and change how long the page is above the target
    const [here, mine] = [scrollY, turn];
    document.fonts.ready.then(() => scrollY === here && mine === turn && target.scrollIntoView({ behavior: "instant" }));
  }
  document.addEventListener("click", onClick);
  addEventListener("popstate", onPop);
  return () => {
    turn++; // whatever is on its way stays where it is
    document.removeEventListener("click", onClick);
    removeEventListener("popstate", onPop);
  };
}

export function RouterProvider({ children }) {
  const { engine } = useStage();
  const [route, setRoute] = useState(() => placeOf(today(location.href)));
  const [leaving, setLeaving] = useState(null);

  // one set of listeners for the whole visit; the stage comes and goes, so it is asked for when needed
  const stage = useRef(null);
  useEffect(() => {
    stage.current = engine;
  }, [engine]);
  useEffect(() => follow({ stage: () => stage.current, start: placeOf(today(location.href)), setRoute, setLeaving }), []);

  const value = useMemo(() => ({ ...route, leaving }), [route, leaving]);
  return <Route.Provider value={value}>{children}</Route.Provider>;
}
