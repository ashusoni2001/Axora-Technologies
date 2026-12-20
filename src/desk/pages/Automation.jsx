import { Button, Lead, List, Reveal, Split, TextLink } from "../components/bits";
import { automation as copy } from "../../data/desk";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

const NODES = [
  { at: "input", out: ["left", 4], still: [33.7, 23] },
  { at: "check", out: ["right", 9], still: [62, 2.6] },
  { at: "person", out: ["left", 15], still: [31.6, 37.4], strong: true },
].map((n, i) => ({ ...n, text: copy.how.nodes[i] }));

export default function Automation() {
  const wide = useWide();
  // One request runs through Input, Check and Human review while the section scrolls by.
  const how = <Solid name="automation" fit={0.9} yaw={-0.1} done={["story", 0.9]} labels={NODES} label="Input, Check and Human review: a sheet runs along a belt, the arch above it flags it, and it goes to a person." />;

  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="graph" />} />

      <Split title={copy.what.title}>
        <List items={copy.what.items} />
      </Split>

      <section className="feature band">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{copy.how.title}</h2>
            <p>{copy.how.text}</p>
            {!wide && how}
            <p className="result">{copy.how.status}</p>
          </Reveal>
          {wide && how}
        </div>
      </section>

      <section className="feature short">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{copy.pilot.title}</h2>
            <p>{copy.pilot.text}</p>
          </Reveal>
          <Dots form="bars" />
        </div>
      </section>

      <Split title={copy.example.title} className="band">
        <p>{copy.example.text}</p>
        <div className="actions">
          <Button link={copy.example.button} />
          <TextLink link={copy.example.link} />
        </div>
      </Split>
    </main>
  );
}
