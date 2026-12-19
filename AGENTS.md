# Axora Technologies Portfolio

## Quick Reference
- **Stack:** React 19 + Vite 7 + Tailwind CSS 4 + Framer Motion 12 (+ Three.js for the immersive design)
- **Package:** `axora-portfolio@1.0.0`
- **Dev:** `npm run dev` | **Build:** `npm run build` | **Lint:** `npm run lint`
- **Deploy target:** Vercel (auto-detects Vite)
- **Two designs, one build switch — `VITE_IMMERSIVE_DESIGN`** (see "Immersive design" below):
  `on`/`true`/`1` → the dark immersive 3D design (`src/immersive/`); anything else or unset →
  the current light design (`src/main.jsx` → `App.jsx`). Default = current design.
- **Current design:** Light, token-driven with a runtime theme switcher. Rebuilt on the
  `dev` branch from the `A:\ML_WORK\ML_WORK\Axora-Technologies` reference prototype.

## Project Structure
```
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
- **Stage contract:** each `<Section form={…}>` writes `data-shape/s/o/name`, which the engine
  reads every frame; `useStage().morph()` before changing a form (expertise tabs),
  `useStage().fire()` for a pulse (visitor's own clicks only). No WebGL 2 → quiet fallback.
- **Rule: dots never overlap content (owner, 2026-12-14).** The engine fits every form into the
  FREE SPACE — right of the widest side panel on wide screens (side panels are capped at 58% of
  the column for this), the band above the hero card on phones — sized from each shape's measured
  footprint (sample points projected at every resting orientation, so perspective is included).
  Whenever a text panel or the footer enters that space (the full-width Work cards, phone cards
  sliding up), the dots fade out. The shader also makes dots invisible left of the text column,
  under the header and (phones) below the hero card — covers the load fly-in, drags and pulses.
  The HUD label hides while content is in its corner. Verified by a pixel test (text hidden,
  dots counted inside every text box) at 390–2560px widths: zero overlap.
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
