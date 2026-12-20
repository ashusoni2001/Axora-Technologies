# Axora Technologies Portfolio

## Quick Reference
- **Stack:** React 19 + Vite 7 + Tailwind CSS 4 + Framer Motion 12 (+ Three.js for the immersive design)
- **Package:** `axora-portfolio@1.0.0`
- **Dev:** `npm run dev` | **Build:** `npm run build` | **Lint:** `npm run lint`
- **Deploy target:** Vercel (auto-detects Vite)
- **Three designs, two build switches** (`on`/`true`/`1`; anything else or unset = off):
  `VITE_CLEAR_DESK_DESIGN` → the Clear Desk design, seven pages (`src/desk/`, see below);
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
Pale green, seven real pages, dots that turn into one 3D object per page. Chosen by the owner on
2026-12-20 (colors "Clear Desk", menu A "All open") out of `../portfolio-themes`.
- **Words** live in `src/data/desk.js`, word for word from the owner's brief; page addresses, titles
  and descriptions in `src/data/deskPages.js`. Contact details come from `src/data/contact.js`.
  Don't add headlines, numbers, testimonials or services that the owner hasn't approved.
- **Pages:** `vite.config.js` (`deskDesign`) writes one HTML file per page with its own title and
  description. A new page needs an entry in `deskPages.js` and in `DeskApp.jsx`.
  `npm run preview` answers `/about` with the home page's file (the app corrects it); a plain
  static host and `/about/` get the right file.
- **Colors:** page colors are the tokens at the top of `desk.css`; dots and 3D objects can't read
  CSS, theirs are in `stage/colours.js`. Green = software, plum = a person, in words, dots and
  objects alike. Raspberry is the main button and nothing else. Bands are lighter than the page.
- **Owner's rules:** dots always stay; at most one 3D object per page; scrolling tells the story;
  every picture can be pointed at and dragged, clicking does nothing; nothing overlaps anything;
  nothing is drawn while nothing moves. A section must not become a stacking context.
- **Reduced motion / no WebGL:** still pictures in `assets/stills/`; retake them if colors change.
- **Contact form:** `sendEnquiry` posts to `/api/contact` (`api/contact.js`), which emails the enquiry
  with Nodemailer through the company's own mailbox at GoDaddy: signed in as as@axoratechnologies.in, to
  the address in `src/data/contact.js` (support@); a reply goes to the visitor
  (owner, 2026-12-20; same way as Karmon and Axora Exports). GoDaddy can take 9 s, so keep the time
  limits (25 s in the function, 30 s in the browser). Needs one secret, `SMTP_PASS`, in Vercel and in `.env` (see `.env.example`). The form says
  "received" only after the mail server has accepted it; in every other case it shows the approved
  "wasn't sent" line, keeps all input, and the enquiry is written to the function's log. Hidden trap
  field against bots, 5 per visitor in 10 minutes, 30 an hour in total. `npm run dev` runs the same
  function (`contactApi` in `vite.config.js`), so with a real password it sends real email; `npm run
  preview` doesn't run it. The function is deployed with every design, but only Clear Desk calls it.
- **Not live-ready until:** `SMTP_PASS` is set and a real enquiry has arrived, and the Privacy Policy
  text is approved (the page and all links to it are left out until then).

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
- **LinkedIn:** https://www.linkedin.com/company/axora-technologies-exports/ (live in footer)
- **GitHub:** intentionally disabled ("coming soon")
- **Tone:** Professional consultancy (not freelancer) — no fabricated stats
