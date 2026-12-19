import { useEffect, useRef, useState } from "react";

/* Mounts the 3D brain behind the page. Three.js is code-split and loaded after
   first paint; until then (or when WebGL is missing) the page works without it.
   The engine appends its own canvas to the host, so every mount — including
   StrictMode's double mount and HMR — gets a fresh WebGL context. */
// Room for the longest label ("form: Bar chart · Business Intelligence").
const HUD_ZONE_WIDTH = 360;

export default function Stage({ onReady, onFail }) {
  const hostRef = useRef(null);
  const boxRef = useRef(null);
  const hudRef = useRef(null);
  const [hudOff, setHudOff] = useState(false);

  // The HUD label must never share space with content: hide it whenever a
  // text block or the footer enters its corner. The observer's root is shrunk
  // (negative rootMargin) to just that bottom-left corner of the window.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof IntersectionObserver === "undefined") return;
    let io = null;
    const inZone = new Set();
    const watch = () => {
      io?.disconnect();
      inZone.clear();
      const r = box.getBoundingClientRect();
      const top = Math.max(0, r.top - 12);
      const right = Math.max(0, innerWidth - (r.left + HUD_ZONE_WIDTH));
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) inZone.add(e.target);
            else inZone.delete(e.target);
          }
          setHudOff(inZone.size > 0);
        },
        { rootMargin: `-${top}px -${right}px 0px 0px` }
      );
      document.querySelectorAll("main .panel > *, footer").forEach((el) => io.observe(el));
    };
    watch();
    addEventListener("resize", watch);
    return () => {
      removeEventListener("resize", watch);
      io?.disconnect();
    };
  }, []);

  useEffect(() => {
    let engine = null;
    let cancelled = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fail = () => {
      if (cancelled) return;
      if (hudRef.current) hudRef.current.textContent = "3D not available on this device";
      onFail();
    };

    import("../stage/createBrainStage.js")
      .then(({ createBrainStage }) => {
        if (cancelled) return;
        engine = createBrainStage({ host: hostRef.current, hud: hudRef.current, reduce });
        if (engine) onReady(engine);
        else fail();
      })
      .catch(fail); // e.g. the chunk failed to download

    return () => {
      cancelled = true;
      engine?.destroy();
      onReady(null);
    };
  }, [onReady, onFail]);

  return (
    <>
      <div ref={hostRef} className="stage-host" />
      <div id="hud" ref={boxRef} className={hudOff ? "off" : undefined} aria-hidden="true">
        <i />
        <span ref={hudRef}>assembling…</span>
      </div>
    </>
  );
}
