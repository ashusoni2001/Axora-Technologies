import { Button, Columns, Lead, List, Reveal, Split, Whole } from "../components/bits";
import Documentation from "../components/Documentation";
import { healthcare as copy } from "../../data/deskHealthcare";
import { Dots } from "../stage/Stage";
import { useWide } from "../stage/context";

export default function Healthcare() {
  const wide = useWide();
  const { build, beyond, begin } = copy;
  return (
    <main>
      <Lead className="long" title={copy.title} text={copy.text} picture={<Dots form="sheets" />}>
        <div className="actions">
          <Button link={copy.primary} />
          <Button link={copy.secondary} line />
        </div>
      </Lead>

      <Documentation copy={copy.example} />

      <section className="experience">
        <Reveal className="wrap">
          <p>
            <Whole text={copy.experience} />
          </p>
        </Reveal>
      </section>

      <section className="examples">
        {wide && <Dots form="net" behind bright={0.62} fit={1} />}
        <Reveal className="wrap heading">
          <h2>{build.title}</h2>
        </Reveal>
        {!wide && (
          <div className="wrap">
            <Dots form="net" />
          </div>
        )}
        <Columns items={build.items} />
      </section>

      <Split title={beyond.title} className="band">
        <p>{beyond.text}</p>
        <List items={beyond.items} />
      </Split>

      <section className="feature">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{begin.title}</h2>
            <List items={begin.steps} steps />
            <Button link={begin.button} />
          </Reveal>
          <Dots form="strand" className="tall" />
        </div>
      </section>
    </main>
  );
}
