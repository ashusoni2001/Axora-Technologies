import { Button, Lead, List, Reveal, Split, TextLink } from "../components/bits";
import { services as copy } from "../../data/desk";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

export default function Services() {
  const wide = useWide();
  const { how, agency } = copy;
  const box = <Solid name="box" rows={wide ? ".services > li" : undefined} className="tall" label="A box made of three layers, one per service. It opens, and each layer comes to stand next to its service." />;
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="net" />} />

      {/* exactly three rows: the layers of the box come to stand next to them */}
      <section className="ways">
        <div className="wrap cols">
          <div className="words">
            {!wide && box}
            <ul className="services">
              {copy.items.map((item) => (
                <li key={item.id} id={item.id}>
                  <Reveal>
                    <h2>{item.title}</h2>
                    <p>{item.text}</p>
                    <ul className="includes">
                      {item.includes.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <TextLink link={item.link} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
          {wide && box}
        </div>
      </section>

      <Split id="how-we-work" title={how.title} className="band">
        <List items={how.steps} steps />
      </Split>

      <section id="agency-partnerships" className="agencies">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{agency.title}</h2>
            <p>{agency.text}</p>
            <Button link={agency.button} />
          </Reveal>
          <Dots form="graph" />
        </div>
      </section>
    </main>
  );
}
