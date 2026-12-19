import { useEffect, useRef, useState } from "react";
import Tags from "./Tags";
import { projects } from "../../data/projects";
import { caseCopy as C } from "../../data/immersive";

const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** "*word*" in case-study copy renders as emphasis. */
function Emph({ text }) {
  return text
    .split(/(\*[^*]+\*)/g)
    .map((s, i) => (/^\*[^*]+\*$/.test(s) ? <em key={i}>{s.slice(1, -1)}</em> : s));
}

function Nums({ items }) {
  return (
    <div className="nums">
      {items.map((n) => (
        <div key={n.label}>
          <b>{n.value}</b>
          <span>{n.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Arrow keys / Home / End move between role="tab" buttons and select. */
function tabKeys(e, count, current, select) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  let next = null;
  if (step) next = (current + step + count) % count;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = count - 1;
  if (next === null) return;
  e.preventDefault();
  select(next);
  e.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
}

/* SafeRide-style linear pipeline with Online / Offline / Hybrid modes. */
function Pipeline({ pipeline }) {
  const modes = Object.keys(pipeline.modes);
  const [mode, setMode] = useState(0);
  const steps = pipeline.modes[modes[mode]];
  return (
    <div>
      <h3>{C.pipeline}</h3>
      <div
        className="seg"
        role="tablist"
        aria-label="Pipeline mode"
        onKeyDown={(e) => tabKeys(e, modes.length, mode, setMode)}
      >
        {modes.map((m, i) => (
          <button
            key={m}
            type="button"
            role="tab"
            id={`pmode-${i}`}
            aria-selected={i === mode}
            aria-controls="flow"
            tabIndex={i === mode ? 0 : -1}
            onClick={() => setMode(i)}
          >
            {m}
          </button>
        ))}
      </div>
      <div className="flow" id="flow" role="tabpanel" aria-labelledby={`pmode-${mode}`}>
        {steps.map((s, i) => (
          <div key={`${mode}-${i}`} style={{ animationDelay: `${i * 0.05}s` }}>
            {s.name}
            <small>{s.sub}</small>
          </div>
        ))}
      </div>
      {pipeline.note && <p className="note">{pipeline.note}</p>}
    </div>
  );
}

/* AirRAG-style agent architecture: channels → agent core → tools → models. */
function Arch({ pipeline }) {
  const col = (label, items) => (
    <div>
      <b>{label}</b>
      {items.map((x) => (
        <span key={x}>{x}</span>
      ))}
    </div>
  );
  return (
    <div>
      <h3>{C.architecture}</h3>
      <div className="arch">
        {col(C.archChannels, pipeline.channels)}
        <div className="core">
          <strong>{pipeline.core.name}</strong>
          <span>{pipeline.core.sub}</span>
        </div>
        {col(C.archTools, pipeline.tools)}
        {col(C.archModels, pipeline.backends)}
      </div>
    </div>
  );
}

function cell(v) {
  if (v === "yes") return <span aria-label="Yes">✓</span>;
  if (v === "no" || v === "none") return <span aria-label="No">—</span>;
  return v;
}

function Compare({ matrix }) {
  return (
    <div>
      <h3>{C.compare}</h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <td />
              {matrix.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.rows.map((r) => (
              <tr key={r.feature}>
                <th scope="row">{r.feature}</th>
                {r.values.map((v, i) => (
                  <td key={i}>{cell(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Full case study overlay, rendered from projects.js `caseStudy`. Locks page
   scroll, traps Tab inside, closes on Escape / backdrop / ×, and gives focus
   back to whatever opened it. */
export default function CaseModal({ id, onClose }) {
  const p = id ? byId[id] : null;
  const cs = p?.caseStudy;
  const boxRef = useRef(null);

  useEffect(() => {
    if (!cs) return;
    const opener = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boxRef.current?.querySelector(".mx")?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !boxRef.current) return;
      const f = [...boxRef.current.querySelectorAll(FOCUSABLE)];
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !boxRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [cs, onClose]);

  if (!cs) return null;

  return (
    <div
      id="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mtitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mbox" ref={boxRef}>
        <button type="button" className="mx" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="mhead">
          <div className="eyebrow">{cs.kicker}</div>
          <h2 id="mtitle">{cs.hook}</h2>
          <p>{cs.summary}</p>
          {p.metrics && <Nums items={p.metrics} />}
        </div>

        <div className="mbody">
          {cs.problem && (
            <div>
              <h3>{C.problem}</h3>
              <p>
                <Emph text={cs.problem} />
              </p>
            </div>
          )}
          {cs.pipeline?.variant === "linear" && <Pipeline pipeline={cs.pipeline} />}
          {cs.pipeline?.variant === "agent" && <Arch pipeline={cs.pipeline} />}
          {cs.highlights && (
            <div>
              <h3>{C.serious}</h3>
              <div className="feat">
                {cs.highlights.map((h) => (
                  <div key={h.title}>
                    <h4>{h.title}</h4>
                    <p>{h.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {cs.matrix && <Compare matrix={cs.matrix} />}
          {cs.proof && (
            <div>
              <h3>{C.numbers}</h3>
              <Nums items={cs.proof} />
            </div>
          )}
          {cs.sectors && (
            <div>
              <h3>{C.transfers}</h3>
              <Tags items={cs.sectors} />
            </div>
          )}
          {cs.stack && (
            <div>
              <h3>{C.hood}</h3>
              <div className="hood">
                {cs.stack.map((g) => (
                  <div key={g.group}>
                    <b>{g.group}</b>
                    <Tags items={g.items} />
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mcta">
            <div>
              <h4>{C.ctaTitle}</h4>
              <p>{C.ctaText}</p>
            </div>
            <div className="mcta-actions">
              {p.video && (
                <a className="sbtn" href={p.video} target="_blank" rel="noopener noreferrer">
                  <span aria-hidden="true">▶</span> Watch demo
                </a>
              )}
              <a className="btn" href="#contact" onClick={onClose}>
                Discuss a build <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
