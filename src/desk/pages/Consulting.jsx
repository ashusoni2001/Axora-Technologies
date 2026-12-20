import { Button, Lead, List, Reveal, Split } from "../components/bits";
import { consulting as copy } from "../../data/desk";
import { Dots, Solid } from "../stage/Stage";

export default function Consulting() {
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="net" />} />

      <section className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{copy.when.title}</h2>
            <p>{copy.when.text}</p>
          </Reveal>
          <Solid name="consulting" label="A person where a path splits into three. At first the three options look alike; then one lights up." />
        </div>
      </section>

      <Split title={copy.receive.title}>
        <List items={copy.receive.items} />
      </Split>

      <section id="assessment-example" className="steps band compare">
        <Reveal className="wrap heading">
          <h2>{copy.example.title}</h2>
          <p className="note">{copy.example.note}</p>
        </Reveal>
        <ul className="wrap three">
          {copy.example.options.map((option) => (
            <li key={option.title}>
              <Reveal>
                <h3>{option.title}</h3>
                <p>{option.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="wrap actions">
          <Button link={copy.example.button} />
        </div>
      </section>
    </main>
  );
}
