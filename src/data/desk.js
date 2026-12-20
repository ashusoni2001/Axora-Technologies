/* All words of the Clear Desk design (src/desk), word for word from the owner's brief of 2026-12-19.
   Headings are lists of pieces: plain text, or [text, "hu"] = serif, for people, and [text, "ai"] = mono, for
   software. Short menu names approved on 2026-12-20. */

const AUTOMATION = "/services/ai-workflow-automation";
const SOFTWARE = "/services/custom-software-integrations";
const CONSULTING = "/services/ai-software-consulting";
const INVOICE = "/solutions/invoice-purchase-order-automation";

export const shared = {
  skip: "Skip to content",
  servicesMenu: "Services",
  services: [
    { label: "AI & Workflow Automation", short: "Automation", href: AUTOMATION },
    { label: "Custom Software & Integrations", short: "Software", href: SOFTWARE },
    { label: "AI & Software Consulting", short: "Consulting", href: CONSULTING },
  ],
  example: { label: "Invoice example", href: INVOICE },
  about: { label: "About", href: "/about" },
  contact: { label: "Contact", href: "/contact" },
  cta: { label: "Discuss your project", href: "/contact" },
  tagline: "AI automation, custom software, and consulting.",
  copyright: (year) => `© ${year} Axora Technologies.`,
};

export const home = {
  title: [["AI", "ai"], " and ", ["custom software", "hu"], " that improve how your business operates."],
  text: "Axora helps you decide what to automate, integrate the systems you already use, and build software for the workflows those systems don’t cover.",
  primary: shared.cta,
  secondary: { label: "Explore our services", href: "#services" },
  services: {
    title: [["Three ways", "hu"], " to work with Axora"],
    items: [
      {
        title: "AI & Workflow Automation",
        text: "Automate recurring work across documents, inboxes and business systems. Keep people in control of exceptions.",
        link: { label: "Explore workflow automation", href: AUTOMATION },
      },
      {
        title: "Custom Software & Integrations",
        text: "Connect existing tools or build the internal software your team needs to manage approvals, data and reporting.",
        link: { label: "Explore custom software", href: SOFTWARE },
      },
      {
        title: "AI & Software Consulting",
        text: "Identify what’s worth automating and get a recommendation on whether to use existing software, buy a tool or build.",
        link: { label: "Explore AI and software consulting", href: CONSULTING },
      },
    ],
  },
  examples: {
    title: ["See what this ", ["looks like", "hu"]],
    note: "Illustrative examples",
    items: [
      {
        title: "Catch an invoice discrepancy.",
        text: "Compare a supplier invoice with the purchase order and send mismatches for review.",
        link: { label: "See the invoice example", href: INVOICE },
      },
      {
        title: "Replace spreadsheet-based approvals.",
        text: "Give each request an owner, a status and a decision history.",
        link: { label: "See the approvals example", href: `${SOFTWARE}#approvals-example` },
      },
      {
        title: "Decide whether to build or buy.",
        text: "Compare three ways to solve the same workflow problem before committing to development.",
        link: { label: "See the assessment example", href: `${CONSULTING}#assessment-example` },
      },
    ],
  },
  how: {
    title: ["How we ", ["work", "hu"]],
    steps: [
      {
        title: "Map the workflow.",
        text: "Identify the systems involved, where work slows down, and how your team handles exceptions today.",
      },
      {
        title: "Agree on a first step.",
        text: "Choose an improvement you can evaluate. That might mean changing an existing tool, running a pilot or scoping a build.",
      },
      {
        title: "Test it before expanding.",
        text: "Use representative examples and compare the result with the process you have today.",
      },
    ],
  },
  close: {
    title: ["Let’s discuss the ", ["workflow", "ai"], " you want to ", ["improve", "hu"]],
    text: "Tell us what’s slowing your team down and which tools are involved. The first conversation is about understanding the problem and whether Axora is a fit.",
    button: shared.cta,
  },
};

export const automation = {
  title: [["Automate", "ai"], " recurring workflows ", ["without losing control.", "hu"]],
  text: "Axora connects the tools your team already uses, automates routine steps, and routes exceptions to the people who can resolve them.",
  what: {
    title: "What we automate",
    items: [
      {
        title: "Document intake.",
        text: "Extract information from recurring PDFs and emails so staff don’t have to re-enter it.",
      },
      { title: "Inbox-to-system handoffs.", text: "Turn incoming requests into draft records for the right team." },
      {
        title: "Approval routing.",
        text: "Send a request to the right person with the details they need to make a decision.",
      },
    ],
  },
  how: {
    title: "How it works",
    text: "Use software rules for checks with a clear answer, such as whether a required reference is missing. Use AI where the input varies, such as an email written in plain language. When something is unclear, send it to a person with the original source.",
    nodes: ["Input", "Check", "Human review"],
    status: "The reference is missing. The original request is ready for review.",
  },
  pilot: {
    title: "What a pilot measures",
    text: "Start with one workflow and a sample of past requests. Compare handling time, how often the system gets the result right, and how often people need to step in. Use that evidence to decide whether to expand.",
  },
  example: {
    title: "Example: Check invoices against purchase orders",
    text: "See how a workflow can catch a quantity mismatch before it reaches accounting.",
    link: { label: "See the invoice example", href: INVOICE },
    button: { label: "Discuss an automation project", href: "/contact?service=automation" },
  },
};

export const software = {
  title: ["Build ", ["the software", "ai"], " your existing tools ", ["don’t provide.", "hu"]],
  text: "Axora builds internal applications and integrations around the way your team works, so you can improve a process without replacing systems that already work.",
  what: {
    title: "What we build",
    items: [
      { title: "Internal tools.", text: "Give your team a clear way to submit, track and approve work." },
      {
        title: "System integrations.",
        text: "Connect applications that don’t share data and reduce duplicate entry.",
      },
      {
        title: "Operational reporting.",
        text: "Bring the information for a specific decision into one view.",
      },
    ],
  },
  example: {
    title: "Example: Replace spreadsheet-based approvals",
    note: "Illustrative interface.",
    // [text, n] = the part of the sentence that mark n points out on the screen
    text: [
      "An approval request goes to its assigned reviewer. The requester can see ",
      ["who owns the next step", 1],
      ", ",
      ["when it’s due", 2],
      " and ",
      ["how it was resolved", 3],
      ".",
    ],
    request: { label: "Request", value: "Supplier change" },
    owner: { label: "Owner", value: "Operations" },
    due: { label: "Due", value: "Friday" },
    status: { label: "Status", value: "Awaiting review" },
    history: { label: "Decision history", items: ["Request submitted", "Assigned to Operations"] },
    show: "Show decision history",
    hide: "Hide decision history",
  },
  delivery: {
    title: "What delivery includes",
    text: "We agree what the first release must do, test it against representative tasks and hand over the documentation your team needs. Ongoing support is scoped separately. If an existing tool already fits, we’ll say so.",
    button: { label: "Discuss a software project", href: "/contact?service=software" },
  },
};

export const consulting = {
  title: [["Decide", "hu"], " what to ", ["automate", "ai"], " before you invest in building it."],
  text: "The Axora AI & Software Assessment maps how a workflow operates today, compares your options, and defines a first step you can evaluate.",
  when: {
    title: "When to start here",
    text: "You know what slows your team down, but not whether to change the process, buy a tool or build software. Start by comparing those options before committing to development.",
  },
  receive: {
    title: "What you receive",
    items: [
      {
        title: "Workflow map.",
        text: "See the current process, systems, handoffs and exceptions in one place.",
      },
      {
        title: "Build-vs-buy recommendation.",
        text: "Understand which option best fits the workflow, what it would take to implement, and who would maintain it.",
      },
      {
        title: "Proposed pilot, where warranted.",
        text: "Define what to test, what to leave out, and how to judge the result.",
      },
    ],
  },
  example: {
    title: "Example: Three ways to improve approvals",
    note: "Illustrative assessment. Recommendations depend on your workflow and software.",
    options: [
      {
        title: "Use what you have.",
        text: "Start here if your current tools can already route requests and keep a reliable record of decisions.",
      },
      {
        title: "Buy a tool.",
        text: "Consider this if a standard product covers the approval rules and connects to your existing systems.",
      },
      {
        title: "Build a solution.",
        text: "Consider this if the approval rules or integrations are specific enough that neither option fits.",
      },
    ],
    button: { label: "Discuss an assessment", href: "/contact?service=consulting" },
  },
};

export const invoice = {
  title: ["Catch invoice and purchase order ", ["discrepancies", "hu"], " before posting."],
  text: "Compare supplier invoices with purchase orders, flag missing references or pricing and quantity differences, and send exceptions to the right person for review.",
  checked: {
    title: "What gets checked",
    text: "Check supplier details, purchase order references, quantities and prices against the rules agreed for your workflow. Flag anything unclear for review rather than guessing. This example does not post invoices or make payments.",
  },
  example: {
    title: "Try an example",
    note: "Sample data.",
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
    title: "Start with one supplier or invoice format",
    text: "Test a sample of invoices and purchase orders, including known mismatches. Measure what gets flagged, what still needs a person, and how long review takes. Use the findings to decide whether to expand.",
    link: { label: "Explore other automation workflows", href: AUTOMATION },
    button: { label: "Discuss an invoice-matching pilot", href: "/contact?service=invoice-po" },
  },
};

export const about = {
  title: ["An ", ["AI", "ai"], " and software consultancy focused on ", ["practical delivery.", "hu"]],
  text: "Axora Technologies helps businesses assess where AI and software make sense, build what they need, and integrate it into the way their teams work.",
  who: {
    title: "Who you’ll work with",
    text: "Ashu Soni founded Axora Technologies. His work spans applied AI, software engineering and integrations. Axora works remotely with businesses that need advice, a software build or help connecting existing systems.",
  },
  how: {
    title: "How we work",
    text: "We agree what needs to improve, choose the smallest useful scope, and test it with the people who do the work. We document how the solution works and what your team needs to maintain it.",
  },
  before: {
    title: "What we agree before a pilot",
    text: "We agree what data is needed, who can access it, which decisions stay with your team and how we’ll measure whether the pilot helped.",
    button: shared.cta,
  },
};

const OPTION = {
  automation: "AI & Workflow Automation",
  software: "Custom Software & Integrations",
  consulting: "AI & Software Consulting",
  invoice: "Invoice & Purchase Order Automation",
  unsure: "Not sure",
};

export const contact = {
  title: ["Tell us what you want to ", ["improve.", "hu"]],
  text: "Share the workflow or software need, the tools involved and what a better outcome would look like. You don’t need a finished brief.",
  form: {
    title: "Tell us about your project",
    name: "Name",
    email: "Work email",
    need: "What do you want to improve?",
    needExample:
      "Example: Our team copies supplier invoices into our accounting software and checks them against purchase orders.",
    company: "Company (optional)",
    service: "Service (optional)",
    tools: "Which tools are involved? (optional)",
    often: "How often does this happen? (optional)",
    serviceEmpty: "Select a service",
    services: Object.values(OPTION),
    oftenEmpty: "Select a frequency",
    frequencies: ["Daily", "Weekly", "Monthly", "Less often", "Not sure"],
    help: "Please don’t include passwords, customer records or confidential documents.",
    button: "Send enquiry",
    sending: "Sending…",
    sent: "Thanks. We’ve received your enquiry.",
    failed: (address) => ["Your enquiry wasn’t sent. Try again or email ", address, "."],
    required: "Please complete this field.",
    badEmail: "Enter a valid email address.",
  },
  // the only ?service= values that fill in the form
  prefill: new Map([
    ["automation", OPTION.automation],
    ["software", OPTION.software],
    ["consulting", OPTION.consulting],
    ["invoice-po", OPTION.invoice],
  ]),
  next: {
    title: "What happens next",
    text: "We review your enquiry to understand your workflow, the tools involved and whether Axora is a fit. If we need more information, we’ll follow up by email.",
    email: (address) => ["Prefer email? Write to ", address, "."],
  },
};

/* The Privacy Policy page of the brief is left out until the owner has approved its text: no page, no links. */
