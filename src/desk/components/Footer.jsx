import { contact } from "../../data/contact";
import { shared } from "../../data/desk";
import Logo from "./Logo";

const YEAR = new Date().getFullYear();
const LISTS = [shared.services, [shared.about, shared.contact]];

export default function Footer({ path }) {
  return (
    <footer>
      <div className="wrap fin">
        <div className="fbrand">
          <Logo />
          <p>{shared.tagline}</p>
        </div>
        <nav className="fnav" aria-label="Footer">
          {LISTS.map((links) => (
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
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Axora Technologies on LinkedIn">
            LinkedIn
          </a>
        </div>
        <p className="cp">{shared.copyright(YEAR)}</p>
      </div>
    </footer>
  );
}
