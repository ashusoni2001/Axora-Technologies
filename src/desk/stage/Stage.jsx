/* Puts the stage behind the page and gives every page room for its pictures: <Dots> for a form made of dots,
   <Solid> for an object. Without WebGL, or when the visitor asked for less motion, each shows a still picture of
   the same thing in the same place, and the stage is not even downloaded. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import markUrl from "../assets/axora-mark.webp";
import { Context, useMedia, useStage } from "./context";

// only the pictures that a page shows: whatever is named here ends up in the build
const stills = Object.fromEntries(
  Object.entries(import.meta.glob("../assets/stills/{box,brain,globe,graph,net,strand}.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.match(/([\w-]+)\.webp$/)[1], url])
);

export function StageProvider({ children }) {
  const holder = useRef(null);
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  const [engine, setEngine] = useState(null);
  const [failed, setFailed] = useState(false);
  const off = calm || failed;
  const mode = off ? "off" : engine ? "live" : "loading";

  useEffect(() => {
    if (off) return undefined;
    let gone = false;
    let made = null;
    const fail = () => !gone && setFailed(true);
    (async () => {
      const logo = new Image();
      logo.src = markUrl;
      const [{ createStage }] = await Promise.all([import("./engine.js"), logo.decode(), document.fonts.load('600 20px "Sora"')]);
      if (gone) return;
      made = createStage(holder.current, { logo, onFail: fail });
      if (made) setEngine(made);
      else fail();
    })().catch((e) => {
      console.warn("The stage could not start; showing still pictures instead.", e);
      fail();
    });
    return () => {
      gone = true;
      setEngine(null);
      made?.dispose();
    };
  }, [off]);

  // The pictures have registered by now (children first), so the dots can come in.
  useEffect(() => {
    engine?.arrive();
    if (engine) window.__stage = engine; // read by the checks; harmless otherwise
  }, [engine]);
  useLayoutEffect(() => {
    document.documentElement.dataset.stage = mode;
  }, [mode]);

  const value = useMemo(() => ({ engine, mode }), [engine, mode]);
  return (
    <Context.Provider value={value}>
      {!off && (
        <div className="stage" ref={holder} aria-hidden="true">
          <canvas />
        </div>
      )}
      {children}
    </Context.Provider>
  );
}

/** Registers an element as a station for as long as it is on the page. */
function useStation(el, wish, labels, marks, lines) {
  const { engine } = useStage();
  const key = JSON.stringify(wish);
  useLayoutEffect(() => {
    if (!engine) return undefined;
    return engine.register(el.current, { ...JSON.parse(key), labels: labels?.map((l, i) => ({ ...l, el: marks.current[i], line: lines.current[i] })) });
    // labels are fixed for the life of a station
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, key]);
}

const Still = ({ name, label }) => (stills[name] ? <img className="still" src={stills[name]} alt={label ?? ""} decoding="async" /> : null);

/* A form made of dots: brain, graph, net, sheets, bars, wall, strand or globe. Decoration, so screen readers skip
   it. `behind` lays it behind the words of its section; the dots keep clear of them. */
export function Dots({ form, behind = false, className = "", ...more }) {
  const el = useRef(null);
  const { mode } = useStage();
  useStation(el, { kind: "dots", name: form, behind, ...more });
  return (
    <div className={`slot ${behind ? "behind" : ""} ${className}`} ref={el} data-picture={form} aria-hidden="true">
      {mode === "off" && <Still name={form} />}
    </div>
  );
}

/* A solid object: box, automation, software, consulting or documents. Scrolling tells its story; like every
   picture it can be pointed at and turned.
     rows     (box) the list its layers come to stand next to
     done     [value, from] marks the section with data-done once the object's story has got that far
     labels   [{ at, text, still }] on a point of the object; with out: ["left" | "right", y] at that edge of the
              slot, with a line to the point; `below` under the point, `plain` without a pill.
              `still` is the same point on the still picture. With `echo`, screen readers skip them. */
export function Solid({ name, label, labels, echo = false, className = "", ...more }) {
  const el = useRef(null);
  const marks = useRef([]);
  const lines = useRef([]);
  const { mode } = useStage();
  useStation(el, { kind: "solid", name, ...more }, labels, marks, lines);
  const off = mode === "off";
  const place = (l) => {
    if (l.out) return { [l.out[0]]: 0, top: `${l.out[1]}%` };
    return off ? { left: `${l.still[0]}%`, top: `${l.still[1]}%` } : undefined;
  };
  return (
    <div className={`slot ${className}`} ref={el} data-picture={name} {...(off ? {} : { role: "img", "aria-label": label })}>
      {off && <Still name={name} label={label} />}
      {labels && (
        <div className="labels" data-still={off || undefined} aria-hidden={echo || undefined}>
          <svg aria-hidden="true">
            {labels.map((l, i) => l.out && <line key={l.text} ref={(e) => void (lines.current[i] = e)} x1={l.out[0] === "left" ? "4%" : "96%"} y1={`${l.out[1]}%`} x2={`${l.still[0]}%`} y2={`${l.still[1]}%`} />)}
          </svg>
          {labels.map((l, i) => (
            <span key={l.text} ref={(e) => void (marks.current[i] = e)} className={["tag", l.strong && "strong", l.out && "out", l.plain && "plain"].filter(Boolean).join(" ")} style={place(l)}>
              {l.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
