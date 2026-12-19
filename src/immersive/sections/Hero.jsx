import Section from "../components/Section";
import RotatingWord from "../components/RotatingWord";
import Counter from "../components/Counter";
import { rotatingWords, heroSubtitle, heroMeta } from "../../data/hero";
import { marqueeItems } from "../../data/expertise";
import { heroCopy, stageForms } from "../../data/immersive";

// Doubled so the marquee loops seamlessly at -50%.
const MARQUEE = [...marqueeItems, ...marqueeItems];

export default function Hero() {
  return (
    <Section id="top" form={stageForms.hero}>
      <div className="in">
        <div className="panel">
          {/* Capability ticker — sits where the eyebrow line used to be. */}
          <div className="marq" aria-hidden="true">
            <div>
              {MARQUEE.map((t, i) => (
                <span key={i}>{t}</span>
              ))}
            </div>
          </div>
          <h1>
            {heroCopy.lead} <RotatingWord words={rotatingWords} styles={heroCopy.wordStyles} />
            <br />
            {heroCopy.tail}
          </h1>
          <p>{heroSubtitle}</p>
          <div className="ctas">
            <a className="btn" href="#contact">
              {heroCopy.primary} <span aria-hidden="true">→</span>
            </a>
            <a className="btn line" href="#expertise">
              {heroCopy.secondary}
            </a>
          </div>
          <div className="stats">
            {heroMeta.map((m) => (
              <div key={m.label}>
                <b>
                  <Counter value={m.num} />
                </b>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
          <div className="hint">{heroCopy.hint}</div>
        </div>
      </div>
    </Section>
  );
}
