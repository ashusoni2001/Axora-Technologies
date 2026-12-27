import { useState } from "react";
import { Built, Button, Lead, Picker, Reveal, Stack, TextLink } from "../components/bits";
import { automation as copy } from "../retired";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

const NODES = [
  { at: "input", out: ["left", 4], still: [34.3, 24.2] },
  { at: "check", out: ["right", 9], still: [61.6, 4.5] },
  { at: "person", out: ["left", 15], still: [32.5, 38], strong: true },
].map((n, i) => ({ ...n, text: copy.how.nodes[i] }));

/** Two questions to invented documents: one with the passage that answers it, one with what is missing. Prewritten. */
function Answers() {
  const { questions, pick, missing } = copy.checkable.sample;
  const [on, setOn] = useState(questions[0].id);
  return (
    <div className="answers">
      <Picker label={pick} items={questions.map((q) => ({ id: q.id, label: q.asks }))} on={on} choose={setOn} className="questions" />
      <div className="card">
        <Stack items={questions} on={on}>
          {(q) => (
            <>
              <p className={q.missing ? "review" : "review sure"}>{q.state}</p>
              <p className="answer">{q.answer}</p>
              {q.missing && (
                <dl>
                  <dt className="small">{missing}</dt>
                  <dd>{q.missing}</dd>
                </dl>
              )}
              <figure>
                <figcaption className="small">{q.source}</figcaption>
                <blockquote>{q.quote.map((part) => (typeof part === "string" ? part : <mark key={part[0]}>{part[0]}</mark>))}</blockquote>
              </figure>
            </>
          )}
        </Stack>
      </div>
    </div>
  );
}

export default function Automation() {
  const wide = useWide();
  const { places, checkable, how, pilot } = copy;
  const { airrag, sample } = checkable;
  // One request runs through Input, Check and Human review while the section scrolls by.
  const request = <Solid name="automation" fit={0.9} yaw={-0.1} done={["story", 0.9]} labels={NODES} label="Input, Check and Human review: a sheet runs along a belt, the arch above it flags it, and it goes to a person." />;

  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="graph" />} />

      <section className="steps">
        <Reveal className="wrap heading">
          <h2>{places.title}</h2>
        </Reveal>
        <div className="wrap two sides">
          {places.sides.map((side) => (
            <Reveal key={side.title}>
              <h3>{side.title}</h3>
              <ul className="list">
                {side.items.map((item) => (
                  <li key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.text}</p>
                  </li>
                ))}
              </ul>
              <TextLink link={side.link} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="checkable band">
        <Reveal className="wrap heading">
          <h2>{checkable.title}</h2>
        </Reveal>
        <Built item={airrag} id="airrag" />
        <div className="wrap cols" id="document-answers">
          <Reveal className="words">
            <h3 className="large">{sample.title}</h3>
            <p className="note">{sample.note}</p>
            <p>{sample.text}</p>
          </Reveal>
          <Reveal>
            <Answers />
          </Reveal>
        </div>
      </section>

      <section className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{how.title}</h2>
            <p>{how.text}</p>
            {!wide && request}
            <p className="result">{how.status}</p>
          </Reveal>
          {wide && request}
        </div>
      </section>

      <section className="feature short band">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{pilot.title}</h2>
            <p>{pilot.text}</p>
            <Button link={pilot.button} />
          </Reveal>
          <Dots form="bars" />
        </div>
      </section>
    </main>
  );
}
