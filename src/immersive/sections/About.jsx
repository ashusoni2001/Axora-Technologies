import Section from "../components/Section";
import Rich from "../components/Rich";
import Icon from "../../components/ui/Icon";
import { aboutCopy, differentiators } from "../../data/about";
import { sectionCopy, stageForms } from "../../data/immersive";

const copy = sectionCopy.about;

/* The reference design's own pillar glyphs, keyed by the icon names in
   about.js; any other name falls back to the shared icon set. */
const GLYPHS = {
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  zap: <path d="M13 2L5 14h6l-1 8 8-12h-6z" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 010 7M18 14c2.2.8 3.5 3 3.5 6" />
    </>
  ),
  refresh: <path d="M20 12a8 8 0 01-14 5.3M4 12a8 8 0 0114-5.3M18 3v4h-4M6 21v-4h4" />,
};

function PillarIcon({ name }) {
  if (!GLYPHS[name]) return <Icon name={name} size={26} />;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  );
}

export default function About() {
  return (
    <Section id="about" form={stageForms.about}>
      <div className="in">
        <div className="panel panel-wide">
          <div className="eyebrow">{copy.eyebrow}</div>
          <h2>
            <Rich parts={copy.title} />
          </h2>
          {aboutCopy.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <div className="pill">
            {differentiators.map((d) => (
              <div key={d.text}>
                <PillarIcon name={d.icon} />
                {d.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
