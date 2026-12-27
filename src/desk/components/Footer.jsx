import { contact } from "../../data/contact";
import { shared } from "../../data/desk";
import Logo from "./Logo";

const YEAR = new Date().getFullYear();

export default function Footer({ path }) {
  return (
    <footer>
      <div className="wrap fin">
        <div className="fbrand">
          <Logo />
          <p>{shared.tagline}</p>
        </div>
        <nav className="fnav" aria-label="Footer">
          {shared.footer.map((links) => (
            <ul key={links[0].href}>
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} aria-current={l.href === path ? "page" : undefined}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <div className="fcontact">
          {/* The link to LinkedIn comes back once the company page there has its new address (CLAUDE.md, "Brand"). */}
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </div>
        <p className="cp">{shared.copyright(YEAR)}</p>
      </div>
    </footer>
  );
}
