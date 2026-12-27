import { useEffect, useRef, useState } from "react";
import { contact as reach } from "../../data/contact";
import { contact } from "../../data/desk";
import { track } from "../analytics";
import { EMAIL, REQUIRED } from "../enquiry";
import { useRoute } from "../route";
import { sendEnquiry } from "../sendEnquiry";
import { WithEmail } from "./bits";

const copy = contact.form;

/** What is wrong with one field, if anything. */
function problem(name, value) {
  const text = value.trim();
  if (REQUIRED.includes(name) && !text) return copy.required;
  if (name === "email" && !EMAIL.test(text)) return copy.badEmail;
  return undefined;
}

/** `hint` stands between the label and the field, `help` is the id of a text further down that belongs to it too. */
function Field({ name, label, error, hint, help, children, className }) {
  return (
    <div className={className ? `field ${className}` : "field"}>
      <label htmlFor={name}>{label}</label>
      {hint && (
        <p className="example" id={`${name}-example`}>
          {hint}
        </p>
      )}
      {children({
        id: name,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": [hint && `${name}-example`, help, error && `${name}-error`].filter(Boolean).join(" ") || undefined,
      })}
      {error && (
        <p className="error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

const Choice = ({ empty, options, ...rest }) => (
  <select {...rest}>
    <option value="">{empty}</option>
    {options.map((o) => (
      <option key={o}>{o}</option>
    ))}
  </select>
);

/* The enquiry form. It checks the fields itself; sendEnquiry does the sending. Nothing typed is lost when that fails.
   The chosen service decides which example stands above the description and whether to ask how often the task comes up.
   A field that isn't shown isn't there, so nothing left in it can be sent. */
export default function EnquiryForm() {
  const { search } = useRoute();
  const wanted = new URLSearchParams(search).get("service");
  const asked = copy.services.find((s) => wanted && [s.ask, s.was].includes(wanted))?.label ?? "";
  const [service, setService] = useState(asked);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState("idle"); // idle → sending → sent or failed
  const outcome = useRef(null);
  const counted = useRef({}); // what has been counted for this enquiry, so typing on and trying again count once
  const chosen = copy.services.find((s) => s.label === service);
  const once = (event) => {
    if (!counted.current[event]) track(event, { service: chosen && (chosen.ask ?? "not-sure") });
    counted.current[event] = true;
  };

  // Sending can take ten seconds. What became of it has to be seen, also when the button was at the edge of the window.
  useEffect(() => {
    if (state !== "idle") outcome.current.scrollIntoView({ block: "nearest" });
  }, [state]);

  const submit = async (e) => {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const found = Object.fromEntries(REQUIRED.map((name) => [name, problem(name, form.elements[name].value)]).filter(([, error]) => error));
    const [first] = Object.keys(found);
    setErrors(found);
    if (first) {
      setState("idle");
      form.elements[first].focus();
      return;
    }
    setState("sending");
    try {
      await sendEnquiry(Object.fromEntries([...new FormData(form)].map(([name, value]) => [name, value.trim()])));
      track("enquiry_success", { service: chosen && (chosen.ask ?? "not-sure") }); // the mail server has accepted it
      counted.current = {};
      form.reset();
      setService(asked); // like the field itself
      setState("sent");
    } catch (error) {
      if (import.meta.env.DEV) console.info(error.message);
      once("enquiry_failure");
      setState("failed");
    }
  };

  // Typing clears a message as soon as the field is right, and never adds one. "Received" stays until the next enquiry.
  const edit = (e) => {
    const { name, value } = e.target;
    once("form_start");
    if (name === "service") {
      const picked = copy.services.find((s) => s.label === value);
      if (picked) track("service_select", { service: picked.ask ?? "not-sure" });
      setService(value);
    }
    if (state === "failed") setState("idle");
    if (errors[name] && !problem(name, value)) setErrors({ ...errors, [name]: undefined });
  };

  return (
    <form className="enquiry" onSubmit={submit} onInput={edit} noValidate aria-labelledby="enquiry-title">
      <h2 id="enquiry-title">{copy.title}</h2>
      <Field name="name" label={copy.name} error={errors.name}>
        {(p) => <input {...p} type="text" autoComplete="name" required />}
      </Field>
      <Field name="email" label={copy.email} error={errors.email}>
        {(p) => <input {...p} type="email" autoComplete="email" required />}
      </Field>
      <Field name="company" label={copy.company}>
        {(p) => <input {...p} type="text" autoComplete="organization" />}
      </Field>
      <Field name="service" label={copy.service}>
        {(p) => <Choice {...p} empty={copy.serviceEmpty} options={copy.services.map((s) => s.label)} defaultValue={asked} />}
      </Field>
      <Field name="need" label={copy.need} error={errors.need} hint={chosen?.example ?? copy.example} help="need-help" className="full">
        {(p) => <textarea {...p} rows="5" required />}
      </Field>
      <p className="help" id="need-help">
        {copy.help}
      </p>
      <Field name="tools" label={copy.tools} className={chosen?.recurs ? undefined : "full"}>
        {(p) => <input {...p} type="text" />}
      </Field>
      {chosen?.recurs && (
        <Field name="often" label={copy.often}>
          {(p) => <Choice {...p} empty={copy.oftenEmpty} options={copy.frequencies} defaultValue="" />}
        </Field>
      )}
      {/* A trap for bots: nobody sees it, screen readers and autofill skip it. The server refuses it when filled in. */}
      <input type="text" name="website" autoComplete="off" hidden />
      <div className="actions full">
        <button type="submit" className="btn" aria-disabled={state === "sending" || undefined}>
          {copy.button}
        </button>
        <p className={`outcome ${state}`} role="status" ref={outcome}>
          {state === "sending" && copy.sending}
          {state === "sent" && copy.sent}
          {state === "failed" && <WithEmail parts={copy.failed(reach.email)} address={reach.email} />}
        </p>
      </div>
    </form>
  );
}
