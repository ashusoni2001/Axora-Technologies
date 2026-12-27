import { Built, Button, Columns, Lead, List, Reveal, Split, TextLink } from "../components/bits";
import { home } from "../../data/desk";
import { Dots } from "../stage/Stage";
import { useStage, useWide } from "../stage/context";

/** Keeps the old one-page site's #links working: each lands on the section that replaced it. */
const OldLink = ({ id }) => <span id={id} className="anchor" />;

/** A story in words: what it is on the left, what was done on the right. `more` stays closed until it is asked for. */
const Story = ({ item, id, onToggle }) => (
  <div className="wrap cols" id={id}>
    <Reveal className="words">
      <h3 className="large">{item.title}</h3>
      <p className="status">{item.status}</p>
    </Reveal>
    <Reveal className="words">
      {item.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {item.more && (
        <details className="more" onToggle={onToggle}>
          <summary>{item.more.title}</summary>
          <p>{item.more.text}</p>
        </details>
      )}
      {item.link && <TextLink link={item.link} />}
    </Reveal>
  </div>
);

export default function Home() {
  const wide = useWide();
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
        {wide && <Dots form="globe" behind bright={0.62} fit={1} />}
        <Reveal className="wrap heading">
          <h2>{work.title}</h2>
        </Reveal>
        {/* the dots keep clear of its words, so they have to know when there are more of them */}
        <Story id="dental" item={work.assistant} onToggle={() => engine?.measure()} />
        {!wide && (
          <div className="wrap">
            <Dots form="globe" />
          </div>
        )}
        <Built id="airrag" item={work.airrag} />
        <Story item={work.consultancy} />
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
