/* Emails an enquiry from the contact form to the address shown on the site. Runs on Vercel as /api/contact, and in
   `npm run dev` through vite.config.js. It signs in to MAILBOX at GoDaddy to send; a reply goes to the visitor.

   Needs one secret: SMTP_PASS, the password of that mailbox. SMTP_USER, SMTP_HOST and SMTP_PORT are only for another
   mailbox or mail server (see .env.example).

   It answers { ok: true } only after the mail server has accepted the email. */
import process from "node:process";
import nodemailer from "nodemailer";
import { contact } from "../src/data/contact.js";
import { EMAIL, REQUIRED } from "../src/desk/enquiry.js";

const MAILBOX = "as@axoratechnologies.in"; // the owner's choice (2026-12-20); enquiries still go to contact.email

// Give up before Vercel stops the function and before the browser stops waiting (src/desk/sendEnquiry.js, 30 s).
// GoDaddy can be slow: the first real email took 9 s.
export const config = { maxDuration: 30 };
const DEADLINE = 25_000;

const LABELS = { name: "Name", email: "Work email", company: "Company", service: "Service", tools: "Tools", often: "How often", need: "What they want to improve" };
const MAX = { need: 20_000, other: 500 };

// A first line against floods. The counts live in this copy of the function and start again with a new one.
const PER_VISITOR = { max: 5, within: 10 * 60_000 };
const IN_TOTAL = { max: 30, within: 60 * 60_000 };
let sends = []; // { ip, at }

function tooMany(ip, now) {
  sends = sends.filter((s) => now - s.at < IN_TOTAL.within);
  const theirs = sends.filter((s) => s.ip === ip && now - s.at < PER_VISITOR.within);
  if (theirs.length >= PER_VISITOR.max || sends.length >= IN_TOTAL.max) return true;
  sends.push({ ip, at: now });
  return false;
}

/* Why an email wasn't sent, in our own words. The log gets one of these and nothing else: never the enquiry, an
   address, what the mail server said or anything about the login. */
const REASONS = {
  NOTSET: "not-configured",
  EAUTH: "login",
  EDEADLINE: "timeout",
  ETIMEDOUT: "timeout",
  ECONNECTION: "connection",
  ECONNREFUSED: "connection",
  ECONNRESET: "connection",
  ESOCKET: "connection",
  EDNS: "connection",
  ETLS: "connection",
  EENVELOPE: "refused",
  EMESSAGE: "refused",
};
const reason = (error) => (Object.hasOwn(REASONS, String(error?.code)) ? REASONS[error.code] : "other");
const because = (code) => Object.assign(new Error(code), { code });

/** The enquiry as clean text, or undefined if the form on the site can't have sent it. */
function read(req) {
  let body;
  try {
    body = req.body; // Vercel reads it here, and throws if it isn't valid JSON
  } catch {
    return undefined;
  }
  if (!body || typeof body !== "object" || body.website) return undefined; // people never see "website", bots fill it in
  const enquiry = {};
  for (const field of Object.keys(LABELS)) {
    const value = body[field] ?? "";
    if (typeof value !== "string") return undefined;
    // one line each, except the description
    enquiry[field] = field === "need" ? value.trim() : value.replace(/\s+/g, " ").trim();
    if (enquiry[field].length > (MAX[field] ?? MAX.other)) return undefined;
  }
  return REQUIRED.every((field) => enquiry[field]) && EMAIL.test(enquiry.email) ? enquiry : undefined;
}

async function send({ name, email, company, need, ...rest }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_PASS) throw because("NOTSET");
  const user = SMTP_USER || MAILBOX;
  const port = Number(SMTP_PORT || 465);
  const mailbox = nodemailer.createTransport({
    host: SMTP_HOST || "smtpout.secureserver.net",
    port,
    secure: port === 465,
    requireTLS: true, // never send the password or an enquiry unencrypted
    auth: { user, pass: SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  const lines = Object.entries({ name, email, company, ...rest }).filter(([, value]) => value);
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(because("EDEADLINE")), DEADLINE);
  });
  try {
    await Promise.race([
      mailbox.sendMail({
        from: { name: "Axora website", address: user },
        to: contact.email,
        replyTo: { name, address: email },
        subject: `New enquiry from ${name}${company && `, ${company}`}`,
        text: [...lines.map(([field, value]) => `${LABELS[field]}: ${value}`), "", `${LABELS.need}:`, need].join("\n"),
      }),
      deadline,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const answer = (status, headers) => res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers }).end(JSON.stringify({ ok: status === 200 }));

  if (req.method !== "POST") return answer(405, { Allow: "POST" });
  const enquiry = read(req);
  if (!enquiry) return answer(400);
  // Vercel sets this header itself, so a visitor can't make one up.
  if (tooMany(req.headers["x-real-ip"] ?? req.socket.remoteAddress, Date.now())) return answer(429);
  try {
    await send(enquiry);
  } catch (error) {
    // The visitor is told that it wasn't sent, keeps what they typed and can write to the address instead.
    console.error("contact_email_failed", reason(error));
    return answer(502);
  }
  return answer(200);
}
