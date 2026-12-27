import { Button, Lead, Reveal } from "../components/bits";
import { about as copy } from "../../data/desk";
import { Dots } from "../stage/Stage";

export default function About() {
  const { why } = copy;
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="strand" className="tall" />} />

      <section className="feature band">
        <div className="wrap cols">
          <Reveal className="words">
            <h2>{why.title}</h2>
            <p>{why.text}</p>
            <Button link={why.button} />
          </Reveal>
          <Dots form="graph" />
        </div>
      </section>
    </main>
  );
}
