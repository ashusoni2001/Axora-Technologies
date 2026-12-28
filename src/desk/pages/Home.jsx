import { Button, Columns, Lead, List, Reveal, Split, TextLink } from "../components/bits";
import { Drawing } from "../components/Drawing";
import { home } from "../../data/desk";
import { Dots } from "../stage/Stage";
import { useStage } from "../stage/context";

/** Keeps the old one-page site's #links working: each lands on the section that replaced it. */
const OldLink = ({ id }) => <span id={id} className="anchor" />;

/** One of the three projects, all alike: its picture, its name, what it does. `more` stays closed until it is asked for. */
const Project = ({ item, id, place, onToggle }) => (
  <article id={id}>
    <Drawing name={item.picture} place={place} alt={item.alt} />
    <h3>{item.title}</h3>
    <p className="status">{item.status}</p>
    <p>{item.text}</p>
    <div>
      <TextLink link={item.link} />
      {item.more && (
        <details className="more" onToggle={onToggle}>
          <summary>{item.more.title}</summary>
          <p>{item.more.text}</p>
        </details>
      )}
    </div>
  </article>
);

export default function Home() {
  const { engine } = useStage();
  const { direct, what, who, work, why, close } = home;

  return (
    <main>
      <OldLink id="top" />
      <Lead title={home.title} text={home.text} picture={<Dots form="brain" className="tall" />}>
        <div className="actions">
          <Button link={home.primary} />
          <Button link={home.secondary} line />
        </div>
        <div className="already">
          <p>{direct.text}</p>
          <TextLink link={direct.link} />
        </div>
      </Lead>

      <section className="steps band">
        <Reveal className="wrap words">
          <h2>{what.title}</h2>
          <p>{what.text}</p>
        </Reveal>
        <Columns items={what.items} />
      </section>

      <Split id="needs" title={who.title}>
        <List items={who.items} />
        <p>{who.note}</p>
      </Split>

      <section id="work" className="examples">
        <Reveal className="wrap heading">
          <h2>{work.title}</h2>
        </Reveal>
        <Reveal className="wrap">
          <div className="trio">
            {/* the page's dots keep clear of the sheet, so they have to know when it gets taller */}
            <Project id="dental" item={work.assistant} place={0} onToggle={() => engine?.measure()} />
            <Project id="airrag" item={work.airrag} place={1} />
            <Project item={work.consultancy} place={2} />
          </div>
        </Reveal>
      </section>

      <section className="steps band">
        <OldLink id="about" />
        <Reveal className="wrap heading">
          <h2>{why.title}</h2>
        </Reveal>
        <Columns items={why.items} className="two" />
      </section>

      <section id="contact" className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2 className="large">{close.title}</h2>
            <p className="intro">{close.text}</p>
            <Button link={close.button} />
          </Reveal>
          <Dots form="brain" />
        </div>
      </section>
    </main>
  );
}
