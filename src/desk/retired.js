/* Not part of the site: the words of the four pages that were retired on 2026-12-27 (Consulting, Automation, Software,
   Invoice), kept as they were for the files in pages/ that still read them. Nothing the site loads may import this. */
import { CONTACT, SERVICES } from "../data/deskPages.js";

const AUTOMATION = `${SERVICES}#automation`;
const INVOICE = AUTOMATION;
const DOCUMENTATION = "/#dental";

/* ==================== Consulting ==================== */
export const consulting = {
  title: "Know what’s worth building before you invest.",
  text: "We assess your workflow and compare the cost and effort of improving the process, buying a tool or building software. You can take the recommendation to your own engineers.",
  when: {
    title: "Where is the work getting stuck?",
    text: "If approvals stall, the cause could be a missing owner, a limit in your software or a handoff between systems. We trace a real request from start to finish before recommending a change.",
  },
  receive: {
    title: "What you take away",
    items: [
      { title: "Workflow map.", text: "See the current process, systems, handoffs and exceptions in one place." },
      {
        title: "A recommendation and its trade-offs.",
        text: "See why one option fits, what it takes to put in place and who will maintain it.",
      },
      {
        title: "A test plan if you need one.",
        text: "Choose a first test, define what stays out of scope and agree how to judge the result.",
      },
    ],
  },
  decisions: {
    title: "When would we recommend a simpler fix?",
    note: "Two fictional examples show how the recommendation changes with the evidence.",
    // in each, the smallest change comes first
    items: [
      {
        says: "Our approvals keep getting stuck.",
        options: [
          {
            title: "Use what you have.",
            text: "If nobody owns the next step, assign a reviewer and a due date in your current system.",
          },
          {
            title: "Buy a tool.",
            text: "If approval rules are standard, check whether an existing tool supports them and connects to your records.",
          },
          {
            title: "Build a solution.",
            text: "If approvals depend on several systems, test the hardest handoff before funding a custom build.",
          },
        ],
      },
      {
        says: "Users can’t find answers in our product documentation.",
        text: "Take a sample of questions people ask support. Can users find the right answer, and how long does it take?",
        options: [
          {
            title: "Reorganize the content.",
            text: "Start here if the answers exist, but people look for them in the wrong place.",
          },
          {
            title: "Improve search.",
            text: "Consider this if people only find the right page when they guess the right word.",
          },
          {
            title: "Add an AI assistant.",
            text: "Consider this once the content is in order, if answers are spread over several pages and people ask in their own words.",
          },
        ],
      },
    ],
    button: { label: "Discuss an assessment", href: `${CONTACT}?service=consulting` },
  },
};

/* ==================== Automation ==================== */
export const automation = {
  title: "Spend less time moving information by hand.",
  text: "We add AI search, drafting and document processing to the software your team already uses. You decide which steps can run automatically and which need someone to check them.",
  places: {
    title: "Where could automation help?",
    sides: [
      {
        title: "In your product",
        items: [
          {
            title: "Answers with sources.",
            text: "Let people open the relevant passage and check the wording before they rely on an answer.",
          },
          { title: "Voice to draft.", text: "Turn a spoken note into a structured draft that someone can correct." },
          {
            title: "Details that need attention.",
            text: "Flag missing or conflicting information and put the original text in front of the reviewer.",
          },
        ],
        link: { label: "See the healthcare documentation example", href: DOCUMENTATION },
      },
      {
        title: "In your team’s work",
        items: [
          {
            title: "Document intake.",
            text: "Extract information from recurring PDFs and emails so staff don’t have to re-enter it.",
          },
          { title: "Requests from email.", text: "Turn an incoming request into a draft record for the team that handles it." },
          {
            title: "Approval routing.",
            text: "Send a request to the right person with the details they need to make a decision.",
          },
        ],
        link: { label: "See the invoice example", href: INVOICE },
      },
    ],
  },
  checkable: {
    title: "Can your team verify an answer?",
    // something Axora has built, kept apart from the invented example below
    airrag: {
      title: "AirRAG · Document search prototype",
      text: "We built AirRAG to search uploaded documents and show relevant passages alongside an answer. For supported PDFs, readers can open the referenced page. We presented the prototype to a prospective client.",
      link: { label: "Discuss document search", href: `${CONTACT}?service=automation` },
    },
    // invented documents, prewritten answers; nobody is contacted and nothing is sent
    sample: {
      title: "What if the policy leaves something out?",
      note: "Fictional policy. Both questions and answers are prewritten.",
      text: "One customer question has a clear answer. The other needs a staff decision. Compare the wording in the policy with the proposed reply.",
      pick: "Choose a question",
      missing: "What is missing",
      questions: [
        {
          id: "covered",
          asks: "How long does a customer have to return a damaged item?",
          state: "Answered from the policy",
          answer: "30 days from delivery. They need to send a photo of the damage.",
          source: "Source: Returns policy, section 2",
          // [text] = the words the answer rests on
          quote: ["Damaged items can be returned ", ["within 30 days of delivery"], ". The customer ", ["sends a photo of the damage"], " with the request."],
        },
        {
          id: "missing",
          asks: "Can we refund an order that was paid in two currencies?",
          state: "Needs staff review",
          answer: "The documents don’t cover this.",
          source: "Closest passage: Returns policy, section 4",
          quote: ["Refunds are made in the currency of the original payment."],
          missing: "A rule for orders paid in more than one currency.",
        },
      ],
    },
  },
  how: {
    title: "Which decisions stay with people?",
    text: "A rule can check whether a reference is missing. AI can interpret a request written in an email. If the request is unclear, staff can open the original message and decide what to do.",
    nodes: ["Input", "Check", "Human review"],
    status: "The reference is missing. The original request is ready for review.",
  },
  pilot: {
    title: "Is the change worth rolling out?",
    text: "Test one workflow against past requests. Compare handling time, errors and how often staff need to step in. Use the results to decide whether to expand.",
    button: { label: "Discuss an automation project", href: `${CONTACT}?service=automation` },
  },
};

/* ==================== Software ==================== */
export const software = {
  title: "Launch a product or add the feature your users need.",
  text: "We build customer applications, internal tools and integrations. Start with a new brief or bring us one part of an existing product. We agree how your team will test and take over the work.",
  what: {
    title: "What should your software let people do?",
    items: [
      {
        title: "Try the first release.",
        text: "Give early users one complete task they can finish, then use their feedback to plan the next release.",
      },
      {
        title: "Book or track a request.",
        text: "Let customers book, place an order or track a request without waiting for an email.",
      },
      {
        title: "Follow a request through approval.",
        text: "Give staff a place to submit work, check its status and see who needs to act.",
      },
      {
        title: "Enter details once.",
        text: "Connect the tools that need the same customer or order details so staff don’t have to retype them.",
      },
    ],
  },
  example: {
    title: "See who needs to approve a request",
    note: "Fictional example. The request and its history are prewritten.",
    text: "When an approval sits in a spreadsheet, the requester may have to chase updates. Here they can see the owner, due date and decisions in one place.",
    request: { label: "Request", value: "Supplier change" },
    owner: { label: "Owner", value: "Operations" },
    due: { label: "Due", value: "Friday" },
    status: { label: "Status", value: "Awaiting review" },
    history: { label: "Decision history", items: ["Request submitted", "Assigned to Operations"] },
    show: "Show decision history",
    hide: "Hide decision history",
    link: { label: "Discuss an approvals tool", href: `${CONTACT}?service=software` },
  },
  agency: {
    title: "Deliver a client project with your agency in the lead.",
    text: "You keep the client relationship. We take responsibility for an agreed part of the build, such as a search feature or an integration, and hand it back to your team.",
    button: { label: "Discuss a client project", href: `${CONTACT}?service=agency` },
    agree: "What we agree before work begins",
    items: [
      { title: "Scope.", text: "Which part is ours, and what counts as finished." },
      { title: "Communication.", text: "We agree who leads communication and when Axora interacts with your client." },
      { title: "Testing.", text: "What we check before the work reaches you." },
      {
        title: "Handover.",
        text: "We define which source code, documentation and access your team receives as part of the engagement.",
      },
    ],
  },
  delivery: {
    title: "What your team receives at handover",
    text: "We agree in advance which code, access and documentation your team will receive. We test the release against the tasks you chose and document how to run and maintain it. We scope ongoing support separately.",
    button: { label: "Discuss a software project", href: `${CONTACT}?service=software` },
  },
};

/* ==================== Invoice example ==================== */
export const invoice = {
  title: "Catch invoice mismatches before posting.",
  text: "Compare supplier invoices with purchase orders. Give reviewers the exact quantity, price or reference that needs attention, alongside the original values.",
  checked: {
    title: "What goes to a reviewer?",
    text: [
      "Check the supplier, order number, quantities and prices against your purchasing rules. Flag missing references and conflicting values for a person to review.",
      "If an invoice arrives as a PDF, software can extract the fields for staff to confirm. This example uses sample data and makes no payments.",
    ],
  },
  example: {
    title: "The order says 80 units. The invoice says 100.",
    note: "Fictional example with sample data.",
    columns: ["Field", "Purchase order", "Invoice"],
    fields: [
      { label: "Supplier", order: "Sample Supplier", invoice: "Sample Supplier" },
      { label: "Reference", order: "PO-1042", invoice: "PO-1042" },
      { label: "Quantity", order: "80", invoice: "100" },
      { label: "Unit price", order: "5.00", invoice: "5.00" },
    ],
    result: [
      "Quantity mismatch: 20 units over the order.",
      "Review required. No data was sent to an accounting system.",
    ],
  },
  start: {
    title: "Start with one supplier’s invoices",
    text: "Test a sample that includes known mismatches. Count the errors caught, the issues missed and the correct invoices flagged by mistake. Then compare review time with your current process.",
    link: { label: "Explore other automation workflows", href: AUTOMATION },
    button: { label: "Discuss an invoice-matching pilot", href: `${CONTACT}?service=invoice-po` },
  },
};
