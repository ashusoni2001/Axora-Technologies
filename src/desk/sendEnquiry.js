/* The one place that sends an enquiry: to api/contact.js, which emails it to the company's mailbox. Returns only once
   the mail server has accepted it and throws in every other case, so the form never claims more than that.

   enquiry: { name, email, need, company, service, tools, often, website }, all text. "website" is the trap for bots. */
export async function sendEnquiry(enquiry) {
  const answer = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enquiry),
    signal: AbortSignal.timeout(30_000), // longer than the function itself may take
  });
  // A host without the function may answer with a page, so "200" alone proves nothing.
  if (!answer.ok || (await answer.json()).ok !== true) throw new Error(`The enquiry was not sent (answer ${answer.status}).`);
}
