import { contact as reach } from "../../data/contact";
import { contact as copy } from "../../data/desk";
import EnquiryForm from "../components/EnquiryForm";
import { Reveal, Rich, WithEmail } from "../components/bits";
import { Dots } from "../stage/Stage";

export default function Contact() {
  return (
    <main>
      <section className="hero contact">
        <div className="wrap">
          <Reveal className="words">
            <h1 tabIndex={-1}>
              <Rich parts={copy.title} />
            </h1>
            <p className="intro">{copy.text}</p>
          </Reveal>
          <div className="beside">
            <Dots form="brain" />
            <Reveal className="after">
              <h2>{copy.next.title}</h2>
              <p>{copy.next.text}</p>
              <p>
                <WithEmail parts={copy.next.email(reach.email)} address={reach.email} />
              </p>
            </Reveal>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </main>
  );
}
