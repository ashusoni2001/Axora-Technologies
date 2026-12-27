# Axora Technologies Portfolio

## Quick Reference
- **Stack:** React 19 + Vite 7 + Tailwind CSS 4 + Framer Motion 12 (+ Three.js for the immersive design)
- **Package:** `axora-portfolio@1.0.0`
- **Dev:** `npm run dev` | **Build:** `npm run build` | **Lint:** `npm run lint`
- **Deploy target:** Vercel (auto-detects Vite)
- **Three designs, two build switches** (`on`/`true`/`1`; anything else or unset = off):
  `VITE_CLEAR_DESK_DESIGN` → the Clear Desk design, eight pages (`src/desk/`, see below);
  `VITE_IMMERSIVE_DESIGN` → the dark immersive 3D design (`src/immersive/`); neither → the
  current light design (`src/main.jsx` → `App.jsx`). Both on → Clear Desk wins.
- **Current design:** Light, token-driven with a runtime theme switcher. Rebuilt on the
  `dev` branch from the `A:\ML_WORK\ML_WORK\Axora-Technologies` reference prototype.

## Project Structure
```
api/contact.js                          — server function on Vercel: emails the Clear Desk contact form
src/
├── components/
│   ├── background/NeuralCanvas.jsx      — full-page accent-reactive dot network
│   ├── layout/{Navbar, Footer, ThemeSwitcher}.jsx
│   └── ui/{Icon, Logo, Button, Reveal, SpotCard, SectionHeading}.jsx
├── sections/                           — Hero, Marquee, Expertise, About, Work, Contact
├── data/                               — navigation, hero, expertise, about, projects, contact
├── hooks/                              — useScrollSpy, useNavChrome, useAccents
├── lib/theme.js                        — runtime theme engine (bases × accents)
├── lib/animations.js                   — Framer Motion reveal presets
├── index.css                           — design tokens + bespoke component classes
├── App.jsx                             — bg layers + shell + sections + ThemeSwitcher
├── desk/                               — the Clear Desk design (only built when switched on)
│   ├── main.jsx · DeskApp.jsx · router.jsx · route.js · desk.css (standalone, no Tailwind)
│   ├── sendEnquiry.js · enquiry.js     — sends the contact form to api/contact.js · what both sides check
│   ├── stage/                          — own WebGL 2 engine: dots, 3D objects, hover and drag
│   └── components/ · pages/ · fonts/ · assets/
└── immersive/                          — the immersive design (only built when switched on)
    ├── main.jsx · ImmersiveApp.jsx · immersive.css (standalone, no Tailwind)
    ├── stage/{createBrainStage, shapes}.js — Three.js dot-brain engine (lazy-loaded)
    ├── components/                     — Stage, Section, Header, Footer, CaseModal, Counter…
    └── sections/                       — Hero, Expertise, Work, About, Contact
```

## Conventions
- JSX (not TypeScript) — @types packages installed but unused
- All section data lives in `src/data/` — edit there, not in components
- **Theming is runtime CSS variables** (`src/lib/theme.js`): 12 surface bases ×
  14 accents, 14 curated presets, persisted to `localStorage`, applied to `<html>`.
  Default = **Frost · Aurora** (light).
- **Theme palette is a developer build flag, OFF by default** (`src/config.js` reads
  `VITE_THEME_PALETTE`): the site ships locked on Frost · Aurora. Set `VITE_THEME_PALETTE=on`
  in `.env` (local) or the Vercel env vars and redeploy to expose the floating picker
  (`<ThemeSwitcher/>`, gated in `App.jsx`). `main.jsx` restores the saved theme only when the
  flag is on; otherwise it applies Frost · Aurora pre-paint. **Not a user-facing toggle.**
- Style via the semantic classes in `index.css` using the tokens
  (`--ink-*`, `--surface*`, `--line*`, `--accent*`, `--bg-*`) — **never hardcode colors**.
  Tailwind utilities are available for layout but the visual language lives in classes.
- Canvas backgrounds read live accent colors via `useAccents()` and re-tint on the
  `axora-theme-change` window event the theme engine dispatches.
- Icons: custom SVG set in `components/ui/Icon.jsx`, used by name string
  (`<Icon name="systemDesign" />`) — not lucide.
- Scroll reveals: `components/ui/Reveal.jsx` (Framer Motion, `variant` + `delay` ms);
  honours `prefers-reduced-motion`.
- `Button` renders `<a>` when given `href`, else `<button>`; `icon` is an Icon name string.
- ESLint: `motion` is whitelisted in varsIgnorePattern.

## Clear Desk design (`VITE_CLEAR_DESK_DESIGN`)
Pale green, eight real pages, dots that turn into one 3D object per page. Colors ("Clear Desk") and
menu (A, "All open") chosen by the owner on 2026-12-20 out of `../portfolio-themes`, the content and the
version of every page on 2026-12-22 out of `../portfolio-content`.
- **Proposal, not final (2026-12-23):** built in so the owner can judge it on the real site; the state
  before is saved in `../portfolio-before-2026-12-23`. It covers Home (opening, the prompt about documents,
  examples shown before the services with a part of their page), Healthcare (opening, the dental visit, "What
  we can help you build", the last sentence of step 1), Automation (AirRAG and the sample policy under one
  heading), Invoice (the paragraph about PDFs), About (the headline), Contact (the text at the top, what
  happens next), the links to the form beside the dental visit, AirRAG and the approvals example, and the
  descriptions of Home and Healthcare in `deskPages.js`. The rest is the owner's choice of 2026-12-22.
- **What every text serves:** Axora builds AI that can be checked. Each result shows the page, sentence or
  rule behind it, a missing fact stays blank, and Axora says so when a ready-made tool is enough.
- **Words** live in `src/data/desk.js`, those of the healthcare page in `src/data/deskHealthcare.js`;
  page addresses, titles and descriptions in `src/data/deskPages.js`. Contact details come from
  `src/data/contact.js`. Don't add headlines, numbers, testimonials, clients or services that the owner
  hasn't approved.
- **Content rules (owner, 2026-12-22):** a company speaks, not a person: no careers, no founder, no lists
  of technologies. The paragraph about dental experience stands once, as it is; nothing is added to it.
  Every example is invented, written in advance and says so; none pretends to record, upload or send.
  AirRAG is a product demonstration and nothing more. No claims about medical results, legal compliance,
  savings or accuracy. Project texts and status labels in `src/data/projects.js` aren't used here.
- **The dental visit** (`deskHealthcare.js`): one row per line of the visit. A draft says nothing that
  wasn't said in the line beside it, so no date, no booking, no advice. One line is still open (coming back
  in two weeks); one was said by nobody and is the gap the dentist fills in. Home shows the rows in `onHome`.
- **Two kinds of proof, never mixed:** the green panel (`Built`) is for something Axora has really built,
  white cards are invented examples with their label. Headings are set in one font; the serif is for whole
  lines in a person's voice, never for a word inside a heading.
- **Pages:** `vite.config.js` (`deskDesign`) writes one HTML file per page with its own title and
  description. A new page needs an entry in `deskPages.js` and in `DeskApp.jsx`.
  `npm run preview` answers `/about` with the home page's file (the app corrects it); a plain
  static host and `/about/` get the right file.
- **Menu:** the lists in `shared` (`desk.js`) feed the bar, the sheet and the footer. Below 941px the
  sheet takes over (`desk.css` and `components/Header.jsx`). `shared.within`: a page without its own
  place marks the one it belongs to (invoice → Automation). "Examples" is `/#work` and is never marked.
- **Links that must keep working:** `#top #expertise #services #work #how-we-work #about #contact` on the
  home page; `#documentation-example`, `#document-answers`, `#airrag`, `#assessment-example`,
  `#approvals-example`, `#agency-partnerships`; `/contact?service=` with the `ask` values in `desk.js` (anything else: blank).
- **Colors:** page colors are the tokens at the top of `desk.css`; dots and 3D objects can't read
  CSS, theirs are in `stage/colours.js`. Green = software, plum = a person, in words, dots and
  objects alike. Raspberry is the main button and nothing else. Bands are lighter than the page.
- **Owner's rules:** dots always stay; at most one 3D object per page; scrolling tells the story;
  every picture can be pointed at and dragged, clicking does nothing; nothing overlaps anything;
  nothing is drawn while nothing moves. A section must not become a stacking context.
- **Reduced motion / no WebGL:** still pictures in `assets/stills/`; retake them if colors change, and
  `box` and the objects of the service pages also if a service is renamed or moved: its name is on them.
- **Contact form:** the chosen service decides the example above the description and, with `recurs`, asks
  how often the task comes up. `sendEnquiry` posts to `/api/contact` (`api/contact.js`), which emails the
  enquiry with Nodemailer through the company's own mailbox at GoDaddy: signed in as
  as@axoratechnologies.in, to the address in `src/data/contact.js` (support@); a reply goes to the visitor
  (owner, 2026-12-20; same way as Karmon). GoDaddy can take 9 s, so keep the time
  limits (25 s in the function, 30 s in the browser). Needs one secret, `SMTP_PASS`, in Vercel and in
  `.env` (see `.env.example`). The form says "received" only after the mail server has accepted it; in every other case it shows the approved
  "wasn't sent" line, keeps all input, and the enquiry is written to the function's log. Hidden trap
  field against bots, 5 per visitor in 10 minutes, 30 an hour in total. `npm run dev` runs the same
  function (`contactApi` in `vite.config.js`), so with a real password it sends real email; `npm run
  preview` doesn't run it. The function is deployed with every design, but only Clear Desk calls it.
- **Not live-ready until:** the owner has approved the texts of 2026-12-23 and confirmed that AirRAG shows a
  page for every answer and says so when it finds nothing (Home promises both); a dentist has read the sample
  visit; `SMTP_PASS` is set and a real enquiry has arrived; and the Privacy Policy text is approved (the page
  and all links to it are left out until then).

## Immersive design (`VITE_IMMERSIVE_DESIGN`)
Dark "one brain, two halves" design: a fixed Three.js canvas of ~16k dots (7k on phones) —
amber organic human half + mint lattice AI half — that morphs per section as you scroll.
Ported from the approved prototype (`Downloads/axora-immersive-site`, incl. its brief).
- **The switch is build-time.** `vite.config.js` (`designSwitch` plugin) swaps index.html's
  entry `/src/main.jsx` → `/src/immersive/main.jsx`, swaps the font link, and adds a dark
  pre-paint. Only the chosen design is bundled. Restart `npm run dev` / redeploy after changing.
  With the switch off, the build is byte-identical to the pre-immersive build (verified).
- **The designs never share CSS.** `immersive.css` is standalone (tokens in its `:root`, never
  hardcode colours). `index.css` has `@source not "./immersive"` + `"./data/immersive.js"` so
  Tailwind never scans them. Only `components/ui/ErrorBoundary` (+ the `Icon` fallback) is
  shared — immersive.css defines the token aliases it reads.
- **Content is shared.** Both designs read the same `src/data/*` (projects, sectors, expertise,
  hero, about, contact, navigation) — edit once, both update. Immersive-only copy (eyebrows,
  hu/ai accented headings, hint line) and the 3D stage forms live in `src/data/immersive.js`.
- **Stage contract:** each `<Section form={…}>` writes `data-shape/s/o/center/name`, which the
  engine reads every frame — just change the form, the dots travel there by themselves;
  `useStage().fire()` for a pulse (visitor's own clicks only). No WebGL 2 → quiet fallback.
- **Rule: dots never overlap content (owner, 2026-12-14).** The shader fades EACH DOT by its own
  distance to the nearest text block (side panels, every Work block, footer, HUD label, header),
  so a form dissolves softly where text passes and closes again behind it. Never switch the whole
  form off — that was the first version and it looked sudden (owner, 2026-12-19).
  New full-width content: give its section `center: true` so each text block is cleared separately.
- **Placement:** each form is measured on screen and fitted: right of the widest side panel on wide
  screens (side panels are capped at 58% of the column for this); on phones into the gap above its
  section's card (`section` padding-top makes the room), scrolling with the page.
  **Work's globe** is the one backdrop (`center`): big enough for its sides to show round the cards.
- **Motion:** every dot is on its own damped spring, so scroll jumps, menu links and tabs all ease.
  Reduced motion: fade out → swap form → fade in, no flying dots.
- After touching the stage or section layout, re-check on MOVING frames (load, tabs, industry swaps,
  scroll both ways) at 390–2560px: lit canvas pixels inside text boxes must be 0.
- **Hero:** no eyebrow line; the capability ticker sits in its place, inside the text column.
- Owner decisions (2026-12-14): phone menu button added (not in the prototype); the Work
  industry chips keep the 5s auto-rotation (silent — no brain pulse on auto-advance).

## Brand
- **Company:** Axora Technologies
- **Email:** support@axoratechnologies.in
- **Phone:** +91 9654252335
- **LinkedIn:** the address is in `src/data/contact.js` and linked in the two older designs. Clear Desk leaves
  the link out until that page has its new address; the old one carries another company's name.
- **GitHub:** intentionally disabled ("coming soon")
- **Tone:** Professional consultancy (not freelancer) — no fabricated stats
