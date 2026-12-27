import { Button, Lead, List, Reveal, Split } from "../components/bits";
import { consulting as copy } from "../retired";
import { Dots, Solid } from "../stage/Stage";

export default function Consulting() {
  const { decisions } = copy;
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

      {/* two problems in the words of the person who has them, each with its three options */}
      <section id="assessment-example" className="steps band decisions">
        <Reveal className="wrap heading">
          <h2>{decisions.title}</h2>
          <p className="note">{decisions.note}</p>
        </Reveal>
        {decisions.items.map((item) => (
          <Reveal key={item.says} className="wrap decision">
            <div className="words">
              <h3>{item.says}</h3>
              {item.text && <p>{item.text}</p>}
            </div>
            <ul className="list">
              {item.options.map((option) => (
                <li key={option.title}>
                  <h4>{option.title}</h4>
                  <p>{option.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
        <div className="wrap actions">
          <Button link={decisions.button} />
        </div>
      </section>
    </main>
  );
}
