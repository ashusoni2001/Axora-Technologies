/* The four pages of the Clear Desk design: address, page title and description. vite.config.js reads this too and makes
   one real HTML file per page. src/desk/DeskApp.jsx says which component shows a page. `name` is what the page is called
   when visits are counted (src/desk/analytics.js). */
export const SERVICES = "/services";
export const ABOUT = "/about";
export const CONTACT = "/contact";

export const PAGES = [
  {
    path: "/",
    name: "home",
    title: "AI Consultancy & Software Engineering | Axora Technologies",
    description:
      "Axora helps businesses adopt AI, automate operations and build custom software, from choosing the right solution to delivering it.",
  },
  {
    path: SERVICES,
    name: "services",
    title: "AI Consulting, Automation & Software Services | Axora Technologies",
    description:
      "AI consulting, implementation, automation and custom software development for agencies, startups, businesses and software companies.",
  },
  {
    path: ABOUT,
    name: "about",
    title: "About Axora Technologies | AI Consultancy & Software Agency",
    description:
      "Axora Technologies is an AI consultancy and software engineering agency that advises, designs, develops and implements.",
  },
  {
    path: CONTACT,
    name: "contact",
    title: "Discuss Your Project | Axora Technologies",
    description: "Share a short project brief with Axora. We’ll review your requirements and suggest an approach.",
  },
];

/* Addresses from before 2026-12-27 and where each leads now: by the part after "#", with "" for everything else. The
   router uses this once the app runs. On a live site the host has to redirect these pages as well: they have no file. */
export const MOVED = {
  "/": { "#services": SERVICES, "#expertise": SERVICES, "#how-we-work": `${SERVICES}#how-we-work` },
  "/services/ai-software-consulting": { "": `${SERVICES}#consulting` },
  "/services/ai-workflow-automation": {
    "": `${SERVICES}#automation`,
    "#airrag": "/#airrag",
    "#document-answers": "/#airrag",
  },
  "/services/custom-software-integrations": {
    "": `${SERVICES}#software`,
    "#agency-partnerships": `${SERVICES}#agency-partnerships`,
  },
  "/solutions/invoice-purchase-order-automation": { "": `${SERVICES}#automation` },
  "/industries/healthcare": { "": "/#dental" },
};
