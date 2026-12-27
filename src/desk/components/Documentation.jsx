/* The dental visit on the healthcare page. What was said stays in view, and beside every sentence stands what the chosen
   draft makes of it, or why it isn't in there. What nobody said is a gap for the dentist to fill. Everything is prewritten;
   choosing a draft only shows another text that is already on the page. */
import { Fragment, useState } from "react";
import { Picker, Reveal, Stack, TextLink } from "./bits";

/** One sentence of the visit with its speaker, or the note that nobody said anything about it. */
export const Said = ({ line }) =>
  line.who ? (
    <span className="said">
      <span className="who">{line.who}</span> <span className="spoken">“{line.text}”</span>
    </span>
  ) : (
    <span className="left-out">{line.text}</span>
  );

/** Each sentence in a piece of its own: lines break between sentences first, and inside one only where it doesn't fit. */
const Sentences = ({ text }) =>
  text.split(". ").map((sentence, i, all) => (
    <Fragment key={sentence}>
      <span>{i < all.length - 1 ? `${sentence}.` : sentence}</span>{" "}
    </Fragment>
  ));

/** What a draft makes of it. */
export const Entry = ({ row }) => {
  const words = row.text ?? row.gap;
  if (!words) return <span className="left-out">{row.left}</span>;
  return (
    <span className={row.text ? "entry" : "gap"}>
      <Sentences text={words} />
    </span>
  );
};

/* The roles are spelled out: laid out as blocks on a phone, a table would stop being one for screen readers. */
function Drafts({ copy }) {
  const { source, drafts } = copy;
  const [draft, setDraft] = useState(drafts[0].id);
  const now = drafts.find((d) => d.id === draft);
  return (
    <Reveal className="wrap trace">
      <Picker label={copy.pick} items={drafts} on={draft} choose={setDraft} />
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col" className="first">
              {copy.said}
            </th>
            <th role="columnheader" scope="col">
              <div className="docline">
                <Stack items={drafts} on={draft}>
                  {(d) => <span className="docname">{d.label}</span>}
                </Stack>
                <span className="review">{copy.review}</span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {source.map((line, i) => (
            <tr
              role="row"
              key={line.text}
              data-used={now.rows[i].text ? "" : undefined}
              data-gap={now.rows[i].gap ? "" : undefined}
              data-open={line.open ? "" : undefined}
              data-silent={line.who ? undefined : ""}
            >
              <th role="rowheader" scope="row">
                <Said line={line} />
                {line.open && <span className="still-open">{copy.open}</span>}
              </th>
              <td role="cell">
                <Stack items={drafts} on={draft}>
                  {({ rows }) => <Entry row={rows[i]} />}
                </Stack>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
}

/** What is left to do after the visit: a wish is not a booking. */
const Task = ({ caption, task, link }) => (
  <Reveal className="wrap openpoint">
    <p className="caption">{caption}</p>
    <div className="card task">
      <span className="circle" aria-hidden="true" />
      <div>
        <h3>{task.title}</h3>
        <p>{task.text}</p>
      </div>
    </div>
    <TextLink link={link} />
  </Reveal>
);

export default function Documentation({ copy }) {
  return (
    <section id="documentation-example" className="documentation band">
      <Reveal className="wrap opening">
        <h2>{copy.title}</h2>
        <div>
          <p className="note">{copy.notice}</p>
          <p>{copy.text}</p>
        </div>
      </Reveal>
      <Drafts copy={copy} />
      <Task caption={copy.caption} task={copy.task} link={copy.link} />
    </section>
  );
}
