import { useEffect, useRef, useState } from "react";
import { shared } from "../../data/desk";
import { useMedia } from "../stage/context";
import Logo from "./Logo";

const { menu, contact } = shared;

const here = (path, href) => (path === href ? "page" : undefined);

/* Everything in view: the pages, Our Work and the contact button. No dropdown. In a narrow window the links sit in a
   sheet behind a menu button; the contact button stays. "Our Work" is a place on the home page and is never marked as
   the page you are on. `path` is the page being shown or opened. */
export default function Header({ path }) {
  const narrow = useMedia("(max-width: 940px)"); // also in desk.css
  // open for one page and one width: going somewhere else, or a wider window, closes it
  const [openFor, setOpenFor] = useState(null);
  const open = narrow && openFor === path;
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
        {menu.map((link) => (
          <a key={link.href} href={link.href} aria-current={here(path, link.href)}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="hdr-actions">
        <a className="btn btn-sm hdr-cta" href={contact.href} aria-current={here(path, contact.href)}>
          {contact.label} <span aria-hidden="true">→</span>
        </a>
        <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="sheet" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpenFor(open ? null : path)}>
          <span />
          <span />
        </button>
      </div>
      {/* any link closes it, also one to the page you are on */}
      <nav id="sheet" className="sheet" aria-label="Menu" hidden={!open} onClick={(e) => e.target.closest("a") && close()}>
        <ul>{menu.map(sheetLink)}</ul>
        <a className="btn" href={contact.href} aria-current={here(path, contact.href)}>
          {contact.label} <span aria-hidden="true">→</span>
        </a>
      </nav>
    </header>
  );
}
