import { useEffect, useRef, useState } from "react";
import Section from "../components/Section";
import Rich from "../components/Rich";
import Tags from "../components/Tags";
import { useStage } from "../stageContext";
import { useReducedMotion } from "../useReducedMotion";
import { projects } from "../../data/projects";
import { sectors } from "../../data/sectors";
import { sectionCopy, stageForms } from "../../data/immersive";

const copy = sectionCopy.work;
const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
// Chip 0 = Featured (every project, its own copy); 1..n = sectors.js entries.
const CHIPS = [copy.featured, ...sectors.map((s) => s.name)];
/** "Healthcare & Pharma" → "Healthcare", "SaaS & Enterprise IT (GCCs)" → "SaaS". */
const shortName = (name) => name.split(" &")[0].split(" (")[0];

function ProjectCard({ p, desc, onOpen }) {
  return (
    <article className="card">
      <h3>{p.title}</h3>
      <p>{desc}</p>
      <Tags items={p.tags} />
      <div className="act">
        {p.video && (
          <a className="sbtn" href={p.video} target="_blank" rel="noopener noreferrer">
            <span aria-hidden="true">▶</span> Watch
          </a>
        )}
        {p.caseStudy && (
          <button
            type="button"
            className="sbtn"
            onClick={() => onOpen(p.id)}
            aria-label={`Open ${p.title} case study`}
          >
            Case study <span aria-hidden="true">→</span>
          </button>
        )}
      </div>
    </article>
  );
}

/* Featured work + industry filter. The chips auto-advance every 5s while the
   section is on screen (paused on hover / keyboard focus, off under reduced
   motion); any deliberate pick, case-study open or touch stops it for good.
   Only a visitor's own pick pulses the brain — the auto-advance stays quiet. */
export default function Work({ onOpenCase }) {
  const { fire } = useStage();
  const reduce = useReducedMotion();
  const inRef = useRef(null);
  const [ind, setInd] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = inRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || hovered || focused || !inView || reduce) return;
    const t = setInterval(() => {
      if (!document.hidden) setInd((p) => (p + 1) % CHIPS.length);
    }, 5000);
    return () => clearInterval(t);
  }, [auto, hovered, focused, inView, reduce]);

  const pick = (i) => {
    setAuto(false);
    setInd(i);
    fire();
  };
  const open = (id) => {
    setAuto(false);
    onOpenCase(id);
  };

  const sector = ind === 0 ? null : sectors[ind - 1];
  const items = sector
    ? sector.cards.map((c) => ({ p: byId[c.id], desc: c.desc })).filter((x) => x.p)
    : projects.map((p) => ({ p, desc: p.desc }));

  return (
    <Section
      id="work"
      form={stageForms.work}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") setAuto(false);
      }}
    >
      <div className="in" ref={inRef}>
        <div className="panel">
          <div className="eyebrow">{copy.eyebrow}</div>
          <h2>
            <Rich parts={copy.title} />
          </h2>
          <p>{copy.sub}</p>
          <div className="chips" role="group" aria-label="Show work by industry">
            {CHIPS.map((name, i) => (
              <button key={name} type="button" aria-pressed={i === ind} onClick={() => pick(i)}>
                {name}
              </button>
            ))}
          </div>
          <div id="cards">
            {items.map(({ p, desc }) => (
              // Keyed per industry so the cards remount and replay their entrance.
              <ProjectCard key={`${ind}-${p.id}`} p={p} desc={desc} onOpen={open} />
            ))}
          </div>
          <div id="wcta">
            {sector && (
              <a className="btn" href="#contact">
                Discuss a {shortName(sector.name)} build <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
