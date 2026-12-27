/* Hooks for counting what leads to an enquiry. OFF: nothing here sends, stores or logs anything until connect() is given
   a sink, and nothing on the site calls it. To switch it on, call connect((event, labels) => …) in main.jsx before the
   first render, once the owner has approved a provider.

   A sink only ever gets an event name and labels from the lists below. No names, addresses, form text, URLs or query
   strings, no cookies and no ids. A click on the email address is not an enquiry, and none of this knows who became a
   client. */
import { contact } from "../data/desk";
import { CONTACT, PAGES } from "../data/deskPages";

const EVENTS = new Set(["page_view", "service_select", "contact_cta", "form_start", "enquiry_success", "enquiry_failure", "email_click"]);
const LABELS = {
  page: new Set(PAGES.map((p) => p.name)),
  service: new Set(contact.form.services.map((s) => s.ask ?? "not-sure")),
};
const pageAt = (path) => PAGES.find((p) => p.path === path)?.name;

let sink = null;
let page; // the page being shown

/** Turns counting on, or off again with null. */
export function connect(to) {
  sink = to;
  page = undefined;
}

export function track(event, labels = {}) {
  if (!sink || !EVENTS.has(event)) return;
  const known = Object.entries({ page, ...labels }).filter(([name, value]) => LABELS[name]?.has(value));
  try {
    sink(event, Object.fromEntries(known));
  } catch {
    // counting must never get in the way of the site, least of all of the form
  }
}

/** Counts a page once for as long as it is shown, however often React runs this. */
export function pageView(path) {
  const next = pageAt(path) ?? "home"; // an unknown address shows the home page
  if (next === page) return;
  page = next;
  track("page_view");
}

/** Counts links to the contact page and to the email address, wherever they stand. Returns how to stop. */
export function watchLinks() {
  const onClick = (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a) return;
    if (a.protocol === "mailto:") track("email_click");
    else if (a.origin === location.origin && a.pathname === CONTACT && page !== "contact") track("contact_cta", { service: new URLSearchParams(a.search).get("service") });
  };
  document.addEventListener("click", onClick, true); // before the router: the click belongs to the page it was made on
  return () => document.removeEventListener("click", onClick, true);
}
