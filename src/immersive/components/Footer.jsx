import Logo from "./Logo";
import { navLinks } from "../../data/navigation";
import { contact } from "../../data/contact";
import { footerCopy } from "../../data/immersive";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer>
      <div className="fin">
        <div>
          <Logo />
          <p>{footerCopy.blurb}</p>
          <div className="soc">
            <span className="off" title="Coming soon">
              GitHub
            </span>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={`mailto:${contact.email}`}>Email</a>
          </div>
        </div>
        <nav aria-label="Footer">
          <h4>Navigate</h4>
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div>
          <h4>Contact</h4>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
      </div>
      <div className="cp">© {YEAR} Axora Technologies. All rights reserved.</div>
    </footer>
  );
}
