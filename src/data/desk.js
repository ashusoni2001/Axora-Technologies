/* The words of the Clear Desk design (src/desk). Addresses, page titles and descriptions are in deskPages.js.

   Approved by the owner on 2026-12-27 for a local review; publishing is a separate decision. A company speaks here: no
   personal names, and nothing that sounds like hired hands or like the only thing Axora does. */
import { ABOUT, CONTACT, SERVICES } from "./deskPages.js";

/** The contact page with a service already chosen in the form: one of the `ask` values below. */
const ask = (service) => `${CONTACT}?service=${service}`;

const toHome = { label: "Home", href: "/" };
const toServices = { label: "Services", href: SERVICES };
const toWork = { label: "Our Work", href: "/#work" };
const toAbout = { label: "About", href: ABOUT };
const toContact = { label: "Contact", href: CONTACT };

export const shared = {
  skip: "Skip to content",
  /** The three services, from top to bottom: the rows on the services page and the layers of the box beside them
      (stage/solids.js, which needs these ids). The menus don't use this. */
  services: [
    { id: "consulting", label: "AI & Software Consulting" },
    { id: "automation", label: "AI Implementation & Automation" },
    { id: "software", label: "Custom Software & Integrations" },
  ],
  /** the bar and the sheet; the contact button stands beside them */
  menu: [toHome, toServices, toWork, toAbout],
  footer: [
    [toHome, toServices, toWork],
    [toAbout, toContact],
  ],
  contact: toContact,
  cta: { label: "Discuss your project", href: CONTACT },
  tagline: "AI consultancy and software engineering agency.",
  copyright: (year) => `© ${year} Axora Technologies.`,
};
const nameOf = Object.fromEntries(shared.services.map((s) => [s.id, s.label]));

/* ==================== Home ==================== */
export const home = {
  title: "AI consulting, automation and custom software",
  text: "Axora is an AI consultancy and software engineering agency. Bring us a business problem, a product idea or a technical requirement. We’ll help you identify the right solution and build it.",
  primary: shared.cta,
  secondary: { label: "See our work", href: "#work" },
  // below the buttons
  direct: {
    text: "The company that recommends your solution also builds it.",
    link: { label: "How we work", href: `${SERVICES}#how-we-work` },
  },
  what: {
    title: "What we do",
    text: "Start with advice, or come to us with a finished specification. We can take on the whole project or the part you need.",
    items: [
      {
        title: nameOf.consulting,
        text: "Find out where AI and software can help, what to build or buy, and what it will take.",
        href: `${SERVICES}#consulting`,
      },
      {
        title: nameOf.automation,
        text: "Bring AI into your operations and products through intelligent assistants, automated workflows, document search and new features in your existing software.",
        href: `${SERVICES}#automation`,
      },
      {
        title: nameOf.software,
        text: "SaaS products, MVPs, web applications and internal tools, connected to the systems you already use.",
        href: `${SERVICES}#software`,
      },
    ],
  },
  who: {
    title: "Who we work with",
    items: [
      {
        title: "Agencies",
        text: "Offer clients AI and software projects with an engineering partner. We can deliver the complete project or lead the technical part of yours.",
        href: `${SERVICES}#agency-partnerships`,
      },
      {
        title: "Startups and founders",
        text: "Turn a product idea into a working first version with a technical partner who helps you decide what to build first.",
        href: `${SERVICES}#software`,
      },
      {
        title: "Businesses and operations teams",
        text: "Replace repetitive work and disconnected tools with automation and software built around your processes.",
        href: `${SERVICES}#automation`,
      },
      {
        title: "Software companies",
        text: "Add AI to your product, develop new features or commission custom engineering.",
        href: `${SERVICES}#automation`,
      },
    ],
    note: "We work across industries, with specialist experience in dental and healthcare technology.",
  },
  /* Three projects, in this order. Nothing invented belongs here, and no client is named. */
  work: {
    title: "Selected work",
    // Axora's part (the owner, 2026-12-27) of a larger product that belongs to somebody else
    // `picture`: which one of components/drawings.js; `alt` says what it shows to those who can't see it
    assistant: {
      picture: "visit",
      alt: "A voice recording made of dots becomes three documents, each with a tick from a person.",
      title: "AI Assistant for Dental Professionals",
      status: "Healthcare · AI implementation",
      text: "Turns recorded dental consultations into clinical notes, referral letters and patient summaries, ready for the dentist to review.",
      // the whole case study; it names no client and no product
      more: {
        title: "Our contribution",
        text: "The assistant is part of a larger healthcare product. We developed the AI that drafts each document and contributed to the application’s frontend and backend.",
      },
      link: { label: "Discuss healthcare software", href: ask("healthcare") },
    },
    airrag: {
      picture: "search",
      alt: "A question, its answer, and a line from the answer to the passage in a document.",
      title: "AirRAG: AI Document Search",
      status: "Generative AI · Product demonstration",
      text: "Built by Axora to answer questions about documents and show the passages behind each answer.",
      link: { label: "Discuss document search", href: ask("automation") },
    },
    consultancy: {
      picture: "site",
      alt: "A website with a form on it that a person has filled in.",
      title: "Website for a Brand Consultancy",
      status: "Web development · Live",
      text: "Presents the consultancy’s services and collects client requirements before the first call.",
      link: { label: "Discuss a website project", href: ask("software") },
    },
  },
  why: {
    title: "Why work with Axora",
    items: [
      {
        title: "Advice grounded in engineering",
        text: "We combine AI expertise with software engineering, so our recommendations account for what it takes to build them.",
      },
      {
        title: "The plan carries into the build",
        text: "Consulting and implementation stay with us. You don’t have to brief a second supplier.",
      },
      {
        title: "Clear terms",
        text: "Scope, cost and deliverables are defined before work begins.",
      },
      {
        title: "A small first step",
        text: "Validate the solution with a small engagement before making a larger investment.",
      },
    ],
  },
  close: {
    title: "Tell us what you want to solve or build",
    text: "A few sentences are enough. We’ll review them and reply with a recommended next step.",
    button: shared.cta,
  },
};

/* ==================== Services ==================== */
export const services = {
  title: "AI and software services, from strategy to implementation",
  text: "Engage us for one stage or the entire project. We start with what your business needs, then recommend, design and build around it.",
  items: [
    {
      id: "consulting",
      title: nameOf.consulting,
      text: "Know what to build, what to buy and what to leave alone before you spend on development. We assess how your business works today and give you a practical plan.",
      includes: [
        "AI adoption strategy",
        "Business process assessment",
        "Technology recommendations",
        "Solution architecture and implementation roadmaps",
      ],
      link: { label: "Discuss consulting", href: ask("consulting") },
    },
    {
      id: "automation",
      title: nameOf.automation,
      text: "Move from an AI idea to a system your team or customers can use. We build it into your operations or existing product.",
      includes: [
        "AI agents and intelligent assistants",
        "Business workflow automation",
        "Document intelligence and RAG systems (AI that answers from your documents)",
        "AI integration into existing software",
      ],
      link: { label: "Discuss automation", href: ask("automation") },
    },
    {
      id: "software",
      title: nameOf.software,
      text: "Launch a new product, replace a manual process or extend the software you already have. We handle design, development and integration.",
      includes: [
        "SaaS products and MVPs",
        "Web applications and internal tools",
        "Backend and frontend development",
        "API and third-party integrations",
      ],
      link: { label: "Discuss a software project", href: ask("software") },
    },
  ],
  how: {
    title: "How we work",
    steps: [
      {
        title: "Identify the right solution",
        text: "We discuss your goals, systems and constraints, then recommend an approach.",
      },
      {
        title: "Define the work",
        text: "We agree what will be delivered and what it will cost. Where it makes sense, we start with a small engagement.",
      },
      {
        title: "Design and build",
        text: "We develop the solution and share working versions for your review.",
      },
      {
        title: "Put it into use",
        text: "We implement it and connect it to your existing systems.",
      },
    ],
  },
  agency: {
    title: "An engineering partner for agencies",
    text: "Take on AI and software projects with confidence in the technical side. We work with you from planning to delivery, with responsibilities agreed at the start.",
    button: { label: "Discuss a partnership", href: ask("agency") },
  },
};

/* ==================== About ==================== */
export const about = {
  title: "About Axora Technologies",
  text: "Axora Technologies is an AI consultancy and software engineering agency. We help businesses adopt AI, automate operations, develop custom software and integrate technology into their existing products and processes.",
  why: {
    title: "Why we advise and build",
    text: "Advice is hard to act on when nobody is responsible for building it. Software is wasted when it solves the wrong problem. We take responsibility for both: finding the right solution, then designing, developing and implementing it.",
    button: shared.cta,
  },
};

/* ==================== Contact ==================== */
export const contact = {
  title: "Discuss your project",
  text: "Tell us what you want to solve, build or improve. General terms are fine.",
  form: {
    title: "Your project",
    name: "Name",
    email: "Work email",
    service: "Service (optional)",
    serviceEmpty: "Select a service",
    /* `ask` is the ?service= value that fills it in, `was` an older one that still does. The example above the
       description follows the choice, and only for work that recurs the form asks how often it comes up. */
    services: [
      {
        ask: "consulting",
        label: nameOf.consulting,
        example: "For example, our support team needs better search. Should we buy a tool or build one?",
      },
      {
        ask: "automation",
        was: "invoice-po",
        label: nameOf.automation,
        example: "For example, requests arrive by email and someone types them into our system by hand.",
        recurs: true,
      },
      {
        ask: "software",
        label: nameOf.software,
        example: "For example, we have designs for a booking app and need someone to build the first release.",
      },
      {
        ask: "healthcare",
        label: "Healthcare & Dental Software",
        example: "For example, we want to add a review step to our clinical documentation product.",
      },
      {
        ask: "agency",
        label: "Agency Partnership",
        example: "For example, our client wants an AI assistant in their platform, and we need an engineering partner to build it.",
      },
      { label: "Not sure" },
    ],
    need: "What do you need help with?",
    example: "For example, customers keep emailing us for order updates, and we want to give them a portal.",
    help: "Describe the process in general terms. Please leave out patient details, recordings, medical records, passwords and confidential documents.",
    company: "Company (optional)",
    tools: "Which tools are involved? (optional)",
    often: "How often does this task come up? (optional)",
    oftenEmpty: "Select a frequency",
    frequencies: ["Daily", "Weekly", "Monthly", "Less often", "Not sure"],
    button: "Send enquiry",
    sending: "Sending…",
    sent: "Thanks. We’ve received your enquiry.",
    failed: (address) => ["Your enquiry wasn’t sent. Try again or email ", address, "."],
    required: "Please complete this field.",
    badEmail: "Enter a valid email address.",
  },
  next: {
    title: "What happens next",
    text: "We’ll review your enquiry and reply with a recommended next step.",
    email: (address) => ["Prefer email? Write to ", address, "."],
  },
};

/* The privacy policy is left out until the owner has approved its text: no page, no links. */
