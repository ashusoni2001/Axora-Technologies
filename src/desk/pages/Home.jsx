import { Button, Lead, Reveal, Rich, TextLink, Whole } from "../components/bits";
import { home } from "../../data/desk";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

/** Keeps the old one-page site's #links working: each lands on the section that replaced it. */
const OldLink = ({ id }) => <span id={id} className="anchor" />;

export default function Home() {
  const wide = useWide();
  const { services, examples, how, close } = home;
  const box = <Solid name="box" rows={wide ? ".services li" : undefined} className="tall" label="A box made of three layers, one per service. It opens, and each layer comes to stand next to its service." />;

  return (
    <main>
      <OldLink id="top" />
      <Lead className="home-hero" title={home.title} text={home.text} picture={<Dots form="brain" className="tall" />}>
        <div className="actions">
          <Button link={home.primary} />
          <Button link={home.secondary} line />
        </div>
      </Lead>

      <section id="services" className="ways">
        <OldLink id="expertise" />
        <div className="wrap cols">
          <div className="words">
            <Reveal>
              <h2>
                <Rich parts={services.title} />
              </h2>
            </Reveal>
            {!wide && box}
            <ul className="services">
              {services.items.map((item) => (
                <li key={item.title}>
                  <Reveal>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <TextLink link={item.link} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
          {wide && box}
        </div>
      </section>

      <section id="work" className="examples">
        {wide && <Dots form="globe" behind bright={0.62} fit={1} />}
        <Reveal className="wrap heading">
          <h2>
            <Rich parts={examples.title} />
          </h2>
          <p className="note">{examples.note}</p>
        </Reveal>
        {!wide && (
          <div className="wrap">
            <Dots form="globe" />
          </div>
        )}
        <ul className="wrap three">
          {examples.items.map((item) => (
            <li key={item.title}>
              <Reveal>
                <h3>
                  <Whole text={item.title} />
                </h3>
                <p>{item.text}</p>
                <TextLink link={item.link} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <section id="how-we-work" className="steps band">
        <OldLink id="about" />
        <Reveal className="wrap heading">
          <h2>
            <Rich parts={how.title} />
          </h2>
        </Reveal>
        <ol className="wrap three">
          {how.steps.map((step) => (
            <li key={step.title}>
              <Reveal>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section id="contact" className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2 className="large">
              <Rich parts={close.title} />
            </h2>
            <p className="intro">{close.text}</p>
            <Button link={close.button} />
          </Reveal>
          <Dots form="brain" />
        </div>
      </section>
    </main>
  );
}
