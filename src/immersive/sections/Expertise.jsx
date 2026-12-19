import { useState } from "react";
import Section from "../components/Section";
import Rich from "../components/Rich";
import Tags from "../components/Tags";
import { domains } from "../../data/expertise";
import { sectionCopy, stageForms } from "../../data/immersive";

const copy = sectionCopy.expertise;

/* Five domain tabs. Picking one reshapes the brain into that domain's form
   (agent graph, neural net, data sheets, bar chart, building blocks). */
export default function Expertise() {
  const [tab, setTab] = useState(0);
  const d = domains[tab];
  const form = stageForms.expertise[tab] ?? stageForms.expertise[0];

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    let next = null;
    if (step) next = (tab + step + domains.length) % domains.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = domains.length - 1;
    if (next === null) return;
    e.preventDefault();
    setTab(next);
    e.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
  };

  return (
    <Section id="expertise" form={form}>
      <div className="in">
        <div className="panel panel-wide">
          <div className="eyebrow">{copy.eyebrow}</div>
          <h2>
            <Rich parts={copy.title} />
          </h2>
          <p>{copy.sub}</p>
          <div
            className="xtabs"
            role="tablist"
            aria-label="Expertise domains"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
          >
            {domains.map((dm, i) => (
              <button
                key={dm.title}
                type="button"
                role="tab"
                id={`xtab-${i}`}
                aria-selected={i === tab}
                aria-controls="xbody"
                tabIndex={i === tab ? 0 : -1}
                onClick={() => setTab(i)}
              >
                <span>{dm.title}</span>
                <small>{String(i + 1).padStart(2, "0")}</small>
              </button>
            ))}
          </div>
          <div id="xbody" role="tabpanel" aria-labelledby={`xtab-${tab}`} aria-live="polite">
            <p>{d.desc}</p>
            <Tags items={d.chips} />
          </div>
        </div>
      </div>
    </Section>
  );
}
