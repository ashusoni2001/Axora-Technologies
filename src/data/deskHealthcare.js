/* The words of the healthcare page. The other pages are in desk.js.

   The example is invented and prewritten, and the page says so. All of it is word for word from the owner's copy sheet of
   2026-12-26. The rules for changing it are in CLAUDE.md. */
import { CONTACT } from "./deskPages.js";

const cta = { label: "Discuss a healthcare project", href: `${CONTACT}?service=healthcare` };

/* The dental visit. It stands on this page only.

   Every sentence of a draft comes from the sentence of the visit in the same row. Nothing may stand in a draft that
   nobody said, and the date stays open in all three. */
const example = {
  title: "One dental visit, checked line by line",
  notice: "Fictional dental example. All text is prewritten. Nothing is recorded, uploaded or sent.",
  text: "A clinician needs a record of the visit. A referring dentist needs an update. A patient needs a clear summary. Compare each draft with what was said and see which details still need review.",
  said: "What was said",
  says: "What the draft says",
  // without `who`: nobody said it. `open`: still to be settled after the visit
  source: [
    { who: "Dentist", text: "The old filling in your upper right first molar is cracked, and there’s decay under it." },
    { who: "Patient", text: "It only hurts with cold drinks." },
    { who: "Dentist", text: "I’ve removed the decay and placed a composite filling." },
    { text: "Nobody mentioned the anaesthetic." },
    { who: "Dentist", text: "Let’s look at it again in two weeks.", open: true },
    { who: "Patient", text: "Afternoons work best for me." },
  ],
  open: "Still open",
  pick: "Choose a draft",
  review: "Draft for review",
  // one row per row of the source: what the draft says, a gap somebody has to fill, or (left) why it isn't in there
  drafts: [
    {
      id: "note",
      label: "Clinical note",
      rows: [
        { text: "Upper right first molar: cracked filling, decay underneath." },
        { text: "Pain with cold drinks." },
        { text: "Decay removed. Composite filling placed." },
        { gap: "Anaesthetic: not mentioned. The dentist needs to add it." },
        { text: "Review in two weeks. Not booked yet." },
        { left: "Kept for the coordinator, not part of the note." },
      ],
    },
    {
      id: "referral",
      label: "Referral update",
      rows: [
        { text: "The filling in the upper right first molar was cracked, with decay underneath." },
        { left: "Kept in the clinical note." },
        { text: "We removed the decay and placed a composite filling." },
        { left: "Not mentioned, so not in the letter." },
        { text: "We plan to look at the tooth again in two weeks. No date is confirmed yet." },
        { left: "Left out. The referring dentist doesn’t need it." },
      ],
    },
    {
      id: "patient",
      label: "Patient summary",
      rows: [
        { text: "The filling in your upper right back tooth was cracked, and there was decay under it." },
        { left: "Kept in the clinical note." },
        { text: "We removed the decay and placed a new filling." },
        { left: "Not mentioned, so not in the summary." },
        { text: "We’d like to look at it again in two weeks. Your appointment has not been booked yet." },
        { text: "You asked for an afternoon." },
      ],
    },
  ],
  caption: "An afternoon request is still an open task",
  task: {
    title: "Follow-up task",
    text: "The coordinator needs to call the patient. Afternoons are preferred. The appointment date is still open.",
  },
  link: { label: "Discuss this for your product or practice", href: cta.href },
};

export const healthcare = {
  title: "Give clinicians a draft they can check against the visit.",
  text: "We help dental practices and healthcare software teams turn recorded conversations into draft notes, referral updates and patient summaries. Clinicians can check the wording, correct details and decide what happens next.",
  primary: cta,
  secondary: { label: "See the dental example", href: "#documentation-example" },
  example,
  experience:
    "Our experience in dental technology spans AI-assisted clinical documentation, referral communications, practice analytics and operational planning. We bring that understanding to software design for dental practices, healthcare organizations and healthtech companies.",
  build: {
    title: "Where would a review step help?",
    items: [
      {
        title: "Software companies that serve clinics",
        text: "Let clinicians compare a draft with the original conversation inside your product. We plan how that review fits your existing access controls and follow-up process.",
      },
      {
        title: "Dental and medical groups",
        text: "Give each location a view of unfinished notes, letters and follow-ups, with a named person responsible for each next step.",
      },
      {
        title: "Single practices and clinics",
        text: "An existing note tool may cover what you need. Custom software makes sense when your review process or practice systems need a closer fit.",
      },
    ],
  },
  beyond: {
    title: "What happens after the visit?",
    text: "Two ways to help staff track what still needs attention.",
    items: [
      {
        title: "Referral tracking",
        text: "See which referrals need a response, who owns the next step and how long each item has been open.",
      },
      {
        title: "Practice analytics and planning",
        text: "Compare performance across locations, track progress against revenue goals and plan for available capacity.",
      },
    ],
  },
  begin: {
    title: "Test the workflow with a fictional visit",
    steps: [
      {
        title: "Map the current process",
        text: "Walk us through an invented case. We’ll map who needs each document and where it goes. No patient details are needed to start.",
      },
      {
        title: "Choose the review points",
        text: "Decide what each draft should contain, what stays blank if information is missing and who checks it before use.",
      },
      {
        title: "Agree how to judge the pilot",
        text: "Choose the data and access needed for the pilot. Track corrections, missing details and the time each review takes.",
      },
    ],
    button: cta,
  },
};
