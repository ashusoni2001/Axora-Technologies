import { useState } from "react";
import { Button, Lead, List, Reveal, Split, TextLink, Whole } from "../components/bits";
import { software as copy } from "../retired";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

const example = copy.example;

/** The approvals screen. Everything is visible at rest except the history, which one button opens and closes. */
function Approvals() {
  const [open, setOpen] = useState(false);
  return (
    <div className="card approvals">
      <dl>
        {[example.request, example.status, example.owner, example.due].map((f) => (
          <div key={f.label} className={f === example.status ? "waiting" : undefined}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className="btn line" aria-expanded={open} aria-controls="decision-history" onClick={() => setOpen((o) => !o)}>
        {open ? example.hide : example.show}
      </button>
      <div id="decision-history" className="history" data-open={open || undefined} aria-hidden={!open}>
        <div>
          <h3>{example.history.label}</h3>
          <ol>
            {example.history.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function Software() {
  const wide = useWide();
  const { agency } = copy;
  const what = <Solid name="software" yaw={0.2} label="Four separate tools around a new one. They come apart, and then all plug into it." />;
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="wall" />} />

      <section className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{copy.what.title}</h2>
            {!wide && what}
            <List items={copy.what.items} />
          </Reveal>
          {wide && what}
        </div>
      </section>

      <section id="approvals-example" className="feature short band growing">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>
              <Whole text={example.title} />
            </h2>
            <p className="note">{example.note}</p>
            <p>{example.text}</p>
            <TextLink link={example.link} />
          </Reveal>
          <Reveal>
            <Approvals />
          </Reveal>
        </div>
      </section>

      <section id="agency-partnerships" className="agencies">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{agency.title}</h2>
            <p>{agency.text}</p>
            <Button link={agency.button} />
          </Reveal>
          <Dots form="graph" />
        </div>
        <Reveal className="wrap">
          <h3>{agency.agree}</h3>
          <ul className="four">
            {agency.items.map((item) => (
              <li key={item.title}>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <Split title={copy.delivery.title} className="band">
        <p>{copy.delivery.text}</p>
        <Button link={copy.delivery.button} />
      </Split>
    </main>
  );
}
