import Section from "../components/Section";
import Rich from "../components/Rich";
import { contact } from "../../data/contact";
import { sectionCopy, stageForms } from "../../data/immersive";

const copy = sectionCopy.contact;
const MAILTO = `mailto:${contact.email}?subject=New%20Project%20Inquiry&body=Hi%20Axora%20Team%2C%0A%0AI%27d%20like%20to%20discuss%20a%20project.%0A%0A`;

export default function Contact() {
  return (
    <Section id="contact" form={stageForms.contact}>
      <div className="in">
        <div className="panel panel-contact">
          <div className="eyebrow">{copy.eyebrow}</div>
          <h2 className="h-xl">
            <Rich parts={copy.title} />
          </h2>
          <p>{copy.text}</p>
          <div className="ctas">
            <a className="btn" href={MAILTO}>
              {copy.primary} <span aria-hidden="true">→</span>
            </a>
            <a className="btn line" href="#work">
              {copy.secondary}
            </a>
          </div>
          <a className="hint mail" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </div>
      </div>
    </Section>
  );
}
