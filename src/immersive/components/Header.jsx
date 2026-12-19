import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import { navLinks } from "../../data/navigation";

/* Fixed glass header. Under 860px the links fold into a menu panel that
   opens below the bar (the reference design had no phone menu). */
export default function Header() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointer = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const wide = matchMedia("(min-width: 861px)");
    const onWide = (e) => {
      if (e.matches) setOpen(false);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={ref}>
      <Logo />
      <nav className="hnav" aria-label="Primary">
        {navLinks.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="hdr-actions">
        <a className="btn btn-sm hdr-cta" href="#contact">
          Get in touch <span aria-hidden="true">→</span>
        </a>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mmenu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
      <nav id="mmenu" className="mmenu" aria-label="Menu" hidden={!open}>
        {navLinks.map((l, i) => (
          <a key={l.href} href={l.href} onClick={close}>
            {l.label}
            <small>{String(i + 1).padStart(2, "0")}</small>
          </a>
        ))}
        <a className="btn" href="#contact" onClick={close}>
          Get in touch <span aria-hidden="true">→</span>
        </a>
      </nav>
    </header>
  );
}
