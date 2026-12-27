import { useEffect, useRef } from "react";

/** Text with hyphenated words ("spreadsheet-based") kept on one line. */
export const Whole = ({ text }) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="nobr">{part}</span> : part));

/** Pieces of a sentence, with the email address in it as a link. */
export const WithEmail = ({ parts, address }) => parts.map((p) => (p === address ? <a key={p} className="mail" href={`mailto:${address}`}>{p}</a> : p));

export const Button = ({ link, line }) => (
  <a className={line ? "btn line" : "btn"} href={link.href}>
    {link.label} {!line && <span aria-hidden="true">→</span>}
  </a>
);
export const TextLink = ({ link }) => (
  <a className="tlink" href={link.href} {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}>
    {link.label}
  </a>
);

/** Its children come in one after another the first time they are on screen. */
export function Reveal({ className = "", children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.seen = "";
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

/** The opening of a page: words on the left, its picture on the right. */
export const Lead = ({ title, text, children, picture, className = "" }) => (
  <section className={`hero ${className}`}>
    <div className="wrap cols">
      <Reveal className="words">
        <h1 tabIndex={-1}>{title}</h1>
        <p className="intro">{text}</p>
        {children}
      </Reveal>
      {picture}
    </div>
  </section>
);

/** Heading on the left, the rest on the right, across the whole width. A picture goes below the heading. */
export const Split = ({ title, picture, children, id, className = "" }) => (
  <section id={id} className={`split ${picture ? "pictured" : ""} ${className}`}>
    <Reveal className="wrap">
      <h2>{title}</h2>
      {picture}
      <div className="body">{children}</div>
    </Reveal>
  </section>
);

/** The name of a thing; with an `href` it is the link to its place. */
const Named = ({ item }) => <h3>{item.href ? <a href={item.href}><Whole text={item.title} /></a> : <Whole text={item.title} />}</h3>;

/** A few named things below each other, each with a line about it. `steps`: their order matters, so they are counted. */
export function List({ items, steps = false }) {
  const Tag = steps ? "ol" : "ul";
  return (
    <Tag className={steps ? "list counted" : "list"}>
      {items.map((item) => (
        <li key={item.title}>
          <Named item={item} />
          <p>{item.text}</p>
        </li>
      ))}
    </Tag>
  );
}

/** A few named things side by side: "two" or "three" of them. */
export function Columns({ items, steps = false, className = "three" }) {
  const Tag = steps ? "ol" : "ul";
  return (
    <Tag className={`wrap ${className}`}>
      {items.map((item) => (
        <li key={item.title}>
          <Reveal>
            <Named item={item} />
            {item.status && <p className="status">{item.status}</p>}
            <p>{item.text}</p>
            {item.link && <TextLink link={item.link} />}
          </Reveal>
        </li>
      ))}
    </Tag>
  );
}

/** Something Axora has built. It spans the page in green, so nobody takes it for one of the invented examples around it. */
export const Built = ({ item, id }) => (
  <Reveal className="wrap">
    <div className="built" id={id}>
      <div>
        <h3 className="large">{item.title}</h3>
        {item.status && <p className="status">{item.status}</p>}
      </div>
      <div>
        <p>{item.text}</p>
        <TextLink link={item.link} />
      </div>
    </div>
  </Reveal>
);

/** Buttons to choose one of a few things ([{ id, label }]); exactly one is pressed. */
export const Picker = ({ label, items, on, choose, className = "" }) => (
  <div className={`picker ${className}`} role="group" aria-label={label}>
    {items.map((item) => (
      <button key={item.id} type="button" className="pick" aria-pressed={item.id === on} onClick={() => choose(item.id)}>
        {item.label}
      </button>
    ))}
  </div>
);

/** All of them lie in the same place and one is visible, so choosing another moves nothing around it. */
export const Stack = ({ items, on, children }) => (
  <div className="stack">
    {items.map((item) => (
      <div key={item.id} data-on={item.id === on || undefined}>
        {children(item)}
      </div>
    ))}
  </div>
);
