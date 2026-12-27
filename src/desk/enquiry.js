/* What counts as a complete enquiry. Read by the form in the browser and by api/contact.js on the server, so both
   always agree: an enquiry the form accepts is never refused by the server because of its name or address. */
export const REQUIRED = ["name", "email", "need"];

const PART = String.raw`[^\s@<>(),;:"\\[\]]+`;
export const EMAIL = new RegExp(`^${PART}@${PART}\\.${PART}$`);
