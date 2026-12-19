/* Copy and stage settings used ONLY by the immersive design (src/immersive/,
   switched on with VITE_IMMERSIVE_DESIGN=on).

   Everything else is SHARED with the current design — edit these files and
   both designs update: hero.js (rotating words, subtitle, stats), expertise.js
   (domains, marquee), projects.js (cards + case studies), sectors.js
   (industry cards), about.js, contact.js, navigation.js.

   Rich headings are lists of pieces: a plain string, or [text, style] where
   style "hu" = warm serif italic (human) and "ai" = mint mono (machine). */

export const heroCopy = {
  lead: "We build",
  tail: "systems for modern business.",
  primary: "Start a project",
  secondary: "Explore our expertise",
  hint: "drag the brain · click it to fire a thought · scroll to reshape it",
  // Style per rotating word (hero.js). Unlisted words alternate hu / ai.
  wordStyles: {
    Intelligent: "hu",
    "AI-Driven": "ai",
    "Data-Driven": "ai",
    "Production-Grade": "hu",
  },
};

export const sectionCopy = {
  expertise: {
    eyebrow: "What we do",
    title: ["Core expertise, ", ["engineered", "hu"], " ", ["deep", "ai"], "."],
    sub: "Our expertise spans AI, data, analytics, cloud, and software development working together to deliver complete, production-ready solutions.",
  },
  work: {
    eyebrow: "Featured work",
    title: ["Builds that ", ["prove", "hu"], " the ", ["practice", "ai"], "."],
    sub: "Pick your industry — we'll show you the builds that fit.",
    featured: "Featured",
  },
  about: {
    eyebrow: "Why Axora",
    title: ["Applied AI, built like ", ["real", "hu"], " ", ["software", "ai"], "."],
  },
  contact: {
    eyebrow: "Let's talk",
    title: ["Let's build ", ["something", "hu"], " ", ["extraordinary", "ai"], "."],
    text: "Ready to turn an idea into a production AI or data system? Tell us what you're building — we'll bring the engineering.",
    primary: "Start a project",
    secondary: "View our work",
  },
};

export const caseCopy = {
  problem: "The problem",
  pipeline: "The pipeline",
  architecture: "The architecture",
  archChannels: "Channels",
  archTools: "Tools",
  archModels: "Runs on",
  serious: "What makes it serious",
  compare: "How it compares",
  numbers: "By the numbers",
  transfers: "Where it transfers",
  hood: "Under the hood",
  ctaTitle: "Want a system like this?",
  ctaText: "We can demo it live, walk the architecture, or scope a build for your use case.",
};

export const footerCopy = {
  blurb: "AI engineering & software consultancy. Building intelligent systems for modern business.",
};

/* The 3D stage behind the page. Each section names the form the dots take:
   0 brain · 1 split brain · 2 agent graph · 3 wave · 4 document sheets ·
   5 grid · 6 double helix · 7 globe · 8 neural net · 9 bar chart.
   The engine places every form in the free space beside the text and sizes it
   to fit; while any text block enters that space (e.g. the full-width Work
   cards) the dots fade out — they never sit over text. Optional: s = size
   multiplier, o = opacity (0 hides the dots), name = the bottom-left HUD label. */
export const stageForms = {
  hero: { shape: 0, name: "Brain · human + AI" },
  // One per expertise domain, in the order of expertise.js `domains`.
  expertise: [
    { shape: 2, name: "Agent graph · Generative AI" },
    { shape: 8, name: "Neural network · Core ML" },
    { shape: 4, name: "Data tables · Data engineering" },
    { shape: 9, name: "Bar chart · Business Intelligence" },
    { shape: 5, name: "Building blocks · Software" },
  ],
  // Full-width content: the globe is a backdrop in the middle of the window, big
  // enough (s) for its sides to show around the cards, and dimmed (o).
  work: { shape: 7, s: 2, o: 0.5, center: true, name: "Globe · featured work" },
  about: { shape: 6, name: "Double helix · why Axora" },
  contact: { shape: 0, name: "Brain · let's talk" },
};
