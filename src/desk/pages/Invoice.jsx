import { Button, Lead, Reveal, Split, TextLink } from "../components/bits";
import { invoice as copy } from "../../data/desk";
import { Dots, Solid } from "../stage/Stage";
import { useWide } from "../stage/context";

const x = copy.example;
const differs = (f) => f.order !== f.invoice;
const LABELS = [
  ...x.fields.map((f, i) => ({ at: `field${i}`, text: f.label, strong: differs(f), still: [50.5, [18, 36, 51.7, 69][i]], when: (s) => s.apart > 0.97 })),
  { at: "order", text: x.columns[1], plain: true, below: true, still: [20.2, 88.4] },
  { at: "invoice", text: x.columns[2], plain: true, below: true, still: [78.8, 88.4] },
];

export default function Invoice() {
  const wide = useWide();
  // The two documents come apart field by field as the section scrolls into view. Fields that agree are
  // linked; the quantities can't be, because the invoice has one more row of boxes. The table says the same.
  const documents = (
    <Solid name="documents" className="tall" done={["apart", 0.9]} labels={LABELS} echo label="The purchase order and the invoice, each taken apart into supplier, reference, quantity and unit price. Only the quantities differ." />
  );
  return (
    <main>
      <Lead title={copy.title} text={copy.text} picture={<Dots form="sheets" />} />

      <Split title={copy.checked.title}>
        <p>{copy.checked.text}</p>
      </Split>

      <section className="feature band">
        <div className="wrap cols">
          <Reveal className="words">
            <div className="heading">
              <h2>{x.title}</h2>
              <p className="note">{x.note}</p>
            </div>
            {!wide && documents}
            <table className="fields">
              <thead>
                <tr>
                  {x.columns.map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {x.fields.map((f) => (
                  <tr key={f.label} className={differs(f) ? "differs" : undefined}>
                    <th scope="row">{f.label}</th>
                    <td>{f.order}</td>
                    <td>{f.invoice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="result">
              <strong>{x.result[0]}</strong> {x.result[1]}
            </p>
          </Reveal>
          {wide && documents}
        </div>
      </section>

      <Split title={copy.start.title}>
        <p>{copy.start.text}</p>
        <div className="actions">
          <Button link={copy.start.button} />
          <TextLink link={copy.start.link} />
        </div>
      </Split>
    </main>
  );
}
