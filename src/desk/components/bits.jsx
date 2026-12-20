import { useEffect, useRef } from "react";

/** A heading from pieces: plain text, ["words", "hu"] in the serif, for people, ["words", "ai"] in the mono, for software. */
export const Rich = ({ parts }) => parts.map((p, i) => (typeof p === "string" ? p : <span key={i} className={p[1]}>{p[0]}</span>));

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
  <a className="tlink" href={link.href}>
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
        <h1 tabIndex={-1}>
          <Rich parts={title} />
        </h1>
        <p className="intro">{text}</p>
        {children}
      </Reveal>
      {picture}
    </div>
  </section>
);

/** Heading on the left, the rest on the right, across the whole width. */
export const Split = ({ title, children, className = "" }) => (
  <section className={`split ${className}`}>
    <Reveal className="wrap">
      <h2>{title}</h2>
      <div className="body">{children}</div>
    </Reveal>
  </section>
);

/** A few named things, each with a line about it. */
export const List = ({ items }) => (
  <ul className="list">
    {items.map((item) => (
      <li key={item.title}>
        <h3>
          <Whole text={item.title} />
        </h3>
        <p>{item.text}</p>
      </li>
    ))}
  </ul>
);
