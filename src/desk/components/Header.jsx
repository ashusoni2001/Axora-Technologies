import { useEffect, useRef, useState } from "react";
import { shared } from "../../data/desk";
import { useMedia } from "../stage/context";
import Logo from "./Logo";

const { services, example, about, contact, cta } = shared;
const NARROW = "(max-width: 1099px)"; // no room for the invoice example in the bar; also in desk.css

const here = (path, href) => (path === href ? "page" : undefined);

/* Everything in view: the services, the invoice example, About and the contact button. No dropdown. On a phone the
   links sit in a sheet behind a menu button; the contact button stays. `path` is the page being shown or opened. */
export default function Header({ path }) {
  const narrow = useMedia(NARROW);
  const phone = useMedia("(max-width: 860px)");
  // open for one page and one width: going somewhere else, or a wider window, closes it
  const [openFor, setOpenFor] = useState(null);
  const open = phone && openFor === path;
  const box = useRef(null);
  const button = useRef(null);
  const close = () => setOpenFor(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpenFor(null);
      button.current?.focus();
    };
    const onPointer = (e) => !box.current?.contains(e.target) && setOpenFor(null);
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPointer);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const sheetLink = (link) => (
    <li key={link.href}>
      <a href={link.href} aria-current={here(path, link.href)}>
        {link.label}
      </a>
    </li>
  );

  return (
    <header className="bar" ref={box}>
      <Logo />
      <nav className="links" aria-label="Primary">
        {services.map((s, i) => (
          <a key={s.href} href={s.href} aria-current={here(path, s.href) ?? ((narrow && i === 0 && path === example.href) || undefined)}>
            {s.short}
          </a>
        ))}
        <a href={example.href} aria-current={here(path, example.href)}>
          {example.label}
        </a>
        <a href={about.href} aria-current={here(path, about.href)}>
          {about.label}
        </a>
      </nav>
      <div className="hdr-actions">
        <a className="btn btn-sm hdr-cta" href={cta.href} aria-current={here(path, cta.href)}>
          <span className="cta-long">
            {cta.label} <span aria-hidden="true">→</span>
          </span>
          <span className="cta-short">{contact.label}</span>
        </a>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="sheet" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpenFor(open ? null : path)}>
          <span />
          <span />
        </button>
      </div>
      {/* any link closes it, also one to the page you are on */}
      <nav id="sheet" className="sheet" aria-label="Menu" hidden={!open} onClick={(e) => e.target.closest("a") && close()}>
        <p id="sheet-services">{shared.servicesMenu}</p>
        <ul aria-labelledby="sheet-services">{services.map(sheetLink)}</ul>
        <ul>{[example, about].map(sheetLink)}</ul>
        <a className="btn" href={cta.href}>
          {cta.label} <span aria-hidden="true">→</span>
        </a>
      </nav>
    </header>
  );
}
