import { Button, Lead, Split } from "../components/bits";
import { about as copy } from "../../data/desk";
import { Dots } from "../stage/Stage";

export default function About() {
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="strand" className="tall" />} />
      <Split title={copy.who.title}>
        <p>{copy.who.text}</p>
      </Split>
      <Split title={copy.how.title} className="band">
        <p>{copy.how.text}</p>
      </Split>
      <Split title={copy.before.title}>
        <p>{copy.before.text}</p>
        <Button link={copy.before.button} />
      </Split>
    </main>
  );
}
