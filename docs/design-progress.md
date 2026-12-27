# Design Overhaul — Progress Log & Resume Handoff

> Last worked: **2026-12-23** (new texts for the Clear Desk design, a proposal — see the first section below; before that 2026-12-22, its final content, 2026-12-19, immersive 3D redesign, and 2026-07-18, Section 5 — Content phase §C) · Branch: **`dev-exp`**
> Companions: [`design-audit.md`](./design-audit.md) (overhaul analysis) ·
> [`polish-audit.md`](./polish-audit.md) (multi-agent polish audit + prioritized backlog).
> This file is the living build log — read it first when resuming.

---

## ⚠️ Ground rules (don't forget)
- **`dev` = production / auto-deploy.** Never push experimental work to `dev`. All design
  work lives on **`dev-exp`**.
- **The user does ALL git operations** — never run `git add` / `commit` / `push`. Leave the
  working tree dirty; the user commits when ready. (Read-only git is fine.)
- **Two hard constraints (locked):** the Frost · Aurora **palette stays unchanged**, and the
  **reactive-dot background (NeuralCanvas) stays**. The whole design works *with* the dots
  (glass refracts them).
- **Brand tone:** professional consultancy — **no fabricated stats**.

## How to resume
1. `npm run dev` (Vite picks a port — it was **5173** last session; check the terminal output).
2. You're on `dev-exp`. Committed so far: overhaul `2cc02f3 "re-design"` → polish quick-wins
   `66bfa2a`. **Uncommitted on top:** the feature phase — CHANGE-01/02/03 + 5s sector
   auto-rotation (see the Feature phase section below for the file list).
3. **Polish phase is PAUSED** (owner's call, 2026-07-07) — backlog stays parked in
   [`polish-audit.md`](./polish-audit.md); don't push polish items proactively. Current focus:
   bug fixes + new features, specs arriving via
   [`portfolio-required-changes.md`](./portfolio-required-changes.md).
4. Verify in a real browser (Chrome) — the user works this way. Mind the screenshot quirk noted
   under "Verification quirk" below.

---

## Clear Desk: texts from the identity review (2026-12-23, uncommitted on `dev-exp`, PROPOSAL)
Built in so the owner can judge them on the site; not approved yet. Which parts are a proposal and the rules
for them: `CLAUDE.md` → "Clear Desk design". The state before: `../portfolio-before-2026-12-23`.
- **Home:** new headline and text with AirRAG right below them, a fifth starting point, and the examples
  before the services, each shown with a part of the page it leads to.
- **Healthcare:** new opening; the example is now a dental visit with tooth, finding and treatment, every line
  of a draft beside the sentence it came from; software companies that serve clinics come first.
- **Other pages:** AirRAG (`#airrag`) and the sample policy under one heading on Automation, a paragraph about
  PDFs on Invoice, a new headline on About, clearer text above the form.
- **Both older designs:** "Live pilot" and "Your data never leaves your walls." are gone from the AirRAG texts
  in `projects.js`. Nothing else in them changed (built with those texts put back: byte-identical). The live
  site shows the old claims until this is pushed.
- **Router:** an address with a #target that is opened directly now also lands right on a first visit, when the
  fonts arrive after the jump.
- **Checked** in a hidden browser on the local site: all pages from 320 to 2560px, every state of the examples,
  every link, pointing and dragging, less motion. **Not checked:** real phones, Safari, Firefox, a real email.
- **Left out until the owner has given the facts:** who is responsible, price and length of the assessment,
  who owns the source code. The LinkedIn link comes back when that page has its new address.

## Clear Desk: final content and page versions (2026-12-22, uncommitted on `dev-exp`)
The owner picked one version per page out of the mockups in `../portfolio-content`; they are now in the
site. Rules for further changes: `CLAUDE.md` → "Clear Desk design".
- **New:** the page `/industries/healthcare` with an example to try (one consultation, three documents);
  on Home four short prompts and a compact preview of that example; two decisions on Consulting; product
  features next to internal work, two questions to documents and AirRAG on Automation; terms for agencies
  on Software; five criteria instead of the founder text on About.
- **Changed:** menu Consulting, Automation, Software, Healthcare, Examples, About, with the menu button
  from 940px down; three lists in the footer; the three layers of the box in the new order (still pictures
  `box` and `automation` replaced); the form asks for the service first and for the frequency only when it
  fits. How the form sends, checks and reports is unchanged.
- Looked at on a screen for the first time on 2026-12-23, together with the texts above.

## Clear Desk design behind its own switch (2026-12-20, committed `0823b1b`)
The site from the owner's first brief, in the colors and with the menu the owner picked.
Architecture + rules: `CLAUDE.md` → "Clear Desk design". Mockups stay outside the repo
(`../portfolio-themes`, `../portfolio-exploded`).
- **Switch:** `VITE_CLEAR_DESK_DESIGN=on`. Off → both other designs build byte-identical to `fb6e892`.
- **Owner decisions:** menu A; own switch; short menu names; the form example stands below its label
  instead of inside the field; no privacy page or links until its text is approved; the form sends
  directly, through the company's own mailbox with Nodemailer (`api/contact.js`), no form service.
- **Open:** set `SMTP_PASS` in Vercel and see a real enquiry arrive, approve the privacy policy, try it on
  a real phone and in Safari and Firefox, and check `/about` and an unknown address on a Vercel preview.

## Immersive redesign behind a switch (2026-12-14, uncommitted on `dev-exp`)
New dark 3D design ported from the approved prototype (`Downloads/axora-immersive-site`) with the
immersive-web skill. Architecture + rules are in `CLAUDE.md` → "Immersive design".
- **Switch:** `VITE_IMMERSIVE_DESIGN=on` (also true/1, any case) → new design; off/false/unset → current
  design. Build-time (vite.config.js swaps the page entry). Switch-off build verified **byte-identical**
  to the pre-change build (all of off/false/False/0/unset).
- **Code:** `src/immersive/` (React port; Three.js engine lazy-loaded) + `src/data/immersive.js`
  (immersive-only copy + 3D stage forms). Shared data files feed both designs. `three@0.187` added.
  `index.css` got 2 `@source not` lines so Tailwind never scans the new design (output unchanged).
- **Owner decisions:** phone menu button added (prototype had none); Work chips keep the 5s
  auto-rotation (silent — the brain pulses only on a visitor's own click).
- **Beyond the prototype (phone/robustness only):** hero card starts mid-screen on phones so the
  brain shows first; stats stay one row; HUD label sits under content + hides over the footer;
  drag ends cleanly on scroll/cancel; canvas ignores address-bar resizes; quiet no-WebGL fallback;
  focus trap + arrow-key tabs; GLSL `smoothstep` edge-order fix.
- **Verified** (Chromium, real GPU): all 5 sections + shapes, tab morphs, chips + rotation, case
  studies (pipeline modes, Esc, focus return), phone layout + menu, reduced motion, no-WebGL. Frame
  JS ≈3 ms desktop; ≈16 ms at 4× CPU slowdown on a big screen (same cost as the prototype).
- **Owner follow-ups (same day):** hero eyebrow "AI · Data · Software Engineering" REMOVED; the
  capability ticker moved from the hero's bottom edge to that spot (contained to the text column).
  **No-overlap rule:** shapes are now fitted into the free space beside the text (never a fixed
  offset).
- **Owner follow-ups (2026-12-19):** Work's globe is BACK (the first no-overlap version hid it) and
  the dots no longer appear/vanish suddenly. Each dot now fades by its distance to text instead of
  the whole shape switching off; dots move on springs; the globe is bigger so it shows round the
  cards; the brain rises above the footer; on phones every section has its own shape above its card
  (sections got more top room; menu links stop higher). Same 900 px/s scroll, before → after:
  biggest brightness change in 0.1 s 89% → 27% (laptop), 96% → 59% (phone); share of the page with no
  dots 43% → 5%, 96% → 46%. ~85 fps, engine ≈3–4 ms a frame. 0 dots over text on every checked
  moving frame, 9 sizes (390–2560px) + the production build; switch-off build still byte-identical.
- **To see it locally:** add `VITE_IMMERSIVE_DESIGN=on` to `.env`, restart `npm run dev`.
- ⚠️ Playwright tip: the test Chrome profile has **25% zoom saved for `localhost`** — open
  `http://[::1]:<port>/` instead (screenshots then work fine).

## Content phase (2026-07-14) — Work redesign + Section 5 rewrite (IN PROGRESS, uncommitted)

> **Update 2026-07-18 — Section 5 is now WIRED, curated, and refined in code (see §C below).** The
> [`section5-rewrite.md`](./section5-rewrite.md) draft is **SUPERSEDED** (it was the lead/support/set-aside
> model; the shipped approach is *curated genuine-fit per industry*). Remaining: finalise per-industry card
> copy for 5 industries (judge-panel), a few owner decisions, and the non-Section-5 doc items — see
> "Open for next session" below.

### A. Work section — CHANGE-03 revision "Variant B" (implemented, uncommitted; lint clean, DOM-verified)
Owner reviewed a browser mockup and picked **Variant B**. Work now has **two clean modes**:
- **Removed everywhere:** `SectorPlaybook` (import + render), the "Why it matters here" `.angle` strip,
  and the status badges (Live demo / In production hardening / Live pilot). Dead CSS (`.angle`, `.status`)
  deleted. `SectorPlaybook.jsx` + `sectors.js` playbook fields LEFT unused (reversible).
- **Featured mode** = explore proof: centred cards, Watch (JAAGI only) + Case study, cards openable →
  modal. **Industry mode** = convert: each mapped card shows ONE full-width primary CTA
  `Discuss a <industry> build` → `#contact` (label = `name.split(" &")[0].split(" (")[0]`); no
  Watch/Case-study, card not openable, no `.pcard-hit`.
- **Both views centred** (`.pcard text-align:center`, `.tags`/`.foot` centred, topline = centred dash);
  added `.cta-full`. Chip 5s auto-rotation + adaptive `.pgrid.n1/.n2` KEPT.
- Files: `src/sections/Work.jsx`, `src/index.css`. Sub-copy → "Pick your industry — we'll show you the
  builds that fit." (**placeholder**, owner to finalise).

### B. Section 5 (industry × project matrix) — code-grounded audit + neuromarketing rewrite
Owner's aim: make Section 5 **easy for a NON-TECHNICAL visitor** and grab attention via neuromarketing —
without overclaiming. Done via two multi-agent workflows (Opus, xhigh).

**B1 — Ground-truth audit** (10 agents read the ACTUAL code of `A:\ML_WORK\ML_WORK\{AirRag-v2, JAAGI,
SafeRide-V2}`; principal-architect + adversarial honesty pass). Verdict: current Section 5 is
systematically **overclaimed**. Fit across 18 cells: **2 strong / 8 plausible / 7 stretch / 1 misfit.**
Leads: **AirRAG × Real Estate** (real M3M pilot), **SafeRide × Mobility**, **JAAGI × LegalTech**.
Misfit: **JAAGI × Mobility**. Strategy call: **curate, don't blanket** — the shipped `proof`-map
curation is the honest structure; the docx's "all 3 in all 6" grid is a regression.
- ⚠️ **P0 overclaims are LIVE in the code** (not just the docx): `src/data/projects.js` + `src/data/sectors.js`
  carry "air-gapped by default / zero outbound calls", "fully air-gapped", SafeRide "SMS to emergency
  contacts", "12 languages", "0 false positives". **Fix these when wiring the rewrite in.**
- **Audit artifact (private):** https://claude.ai/code/artifact/45cbe49b-8661-4207-ab67-496b454c5945

**B2 — Marketing-maturity rule (owner, this session):** projects ARE prototypes but we **never market
them as prototypes** ("MVP / v0.2 / ~55% ready" is banned). Honesty = don't CLAIM maturity we lack; it
does NOT mean volunteering immaturity. Use attractive-but-true status framing ("in live pilot with an
NCR developer", "in early access"). Saved to memory `feedback_marketing_maturity.md`.

**B3 — Rewrite** (7 agents: 3 neuromarketing registers → judge panel [clarity / persuasion / honesty] →
synthesis). Output = non-technical, benefit-led, honesty-clean (verified **0** banned terms),
plain-English product labels ("Ask-Your-Documents Assistant", "In-Cab Safety Guardian", "Your Private AI
Copilot"), curated **lead / support / set-aside** per industry. Full copy → [`section5-rewrite.md`](./section5-rewrite.md).
- **Rewrite artifact (private):** https://claude.ai/code/artifact/4e556fb5-80cc-42d8-af29-25832c509bf5
- Notable call: **SaaS/GCC leads AirRAG, not JAAGI** (differs from the shipped proof-map) — headlining a
  single-user desktop tool to a GCC would breach the honesty wall. **Owner to confirm.**

### C. Section 5 WIRED + CURATED + refined (2026-07-18, uncommitted; lint/build clean, browser-verified)
Re-ran 3 code-reading agents for fresh capability sheets (`AirRag-v2` / `JAAGI` / `SafeRide-V2`). Key
correction: **M3M is DEMO/PROPOSAL stage, NOT a live pilot** (no M3M docs indexed) → M3M left OUT of the copy.

1. **All-3-per-industry wired first** (the docx Section-5 layout): `sectors.js` rewritten to `cards:[{id,desc}]`
   (fit-ordered); old `challenges/useCases/outcomes/headline/proof` fields removed. `Work.jsx` sector mode
   renders the cards with sector-specific copy (module-level `byId` lookup; dropped the old `proof`-filter).
2. **Then CURATED — owner chose the "Balanced" filter** (each industry shows only genuine fits, from the
   capability sheets' STRONG/PLAUSIBLE/WEAK ratings): RE=AirRAG+JAAGI · Healthcare=AirRAG+SafeRide ·
   Legal=AirRAG+JAAGI · Logistics=SafeRide+AirRAG · SaaS/GCC=all 3 · Mobility=SafeRide+AirRAG. Dropped
   misfits: JAAGI×{Healthcare,Logistics,Mobility}, SafeRide×{Legal,RealEstate}. Grid `.n2` centres 2-product sectors.
3. **P0 overclaims FIXED in `projects.js`** (Featured descs + case-study modals): AirRAG "fully air-gapped"
   → "runs on your own hardware", dropped "zero outbound"/knowledge-graph highlight/"and chapter"; "12 languages"
   → "Multilingual"; proof tile 12-Languages → 4-Channels; tag "Knowledge Graph" → "ReAct Agent". SafeRide
   "SMS to emergency contacts" → "connects to your alert system"; dropped "0 false positives" + "12/12 Hindi" tiles.
4. **Reveal bug fixed:** 3 persistent-keyed cards + `viewport.once:true` + `whileInView` + `AnimatePresence`
   reorder left non-first cards stuck at `opacity:0` on sector switch ("only AirRAG shows"). Fix = key each grid
   `motion.div` by `` `${sector ?? "featured"}-${p.id}` `` → clean remount, reveal re-fires.
5. **Intro lines** (per-sector felt-pain line) added, then **REMOVED at owner's request** (render + `intro` data
   + `.sector-intro` CSS gone; `.schips` margin back to 30px).
6. **Language terms genericized site-wide** (broader-audience call): all "English / Hinglish / Hindi" removed
   from cards + modals (→ "Multilingual"); grep=0 in `src`. Also removed "Built for internal know-how, not
   patient records." from the Healthcare AirRAG card.
7. **COPY RULE — no negative words in cards** (not/no/never/won't/nothing/…): swept all 15 cards (8 rewritten,
   e.g. SaaS JAAGI "not a company-wide rollout" → "for one engineer's own machine… each pausing for your okay
   first"). **Applies to ALL future card copy.**
8. **Sector cards made clickable → the same `ProjectModal` as Featured:** `openable = !!p.caseStudy`; the card
   `.foot` (Watch / Case study →) + whole-card `.pcard-hit` now render in both modes; shared "Discuss a
   <industry> build" CTA kept below the grid. Both click paths verified opening the modal across sectors.
9. **Copy finalisation IN PROGRESS (ultracode judge-panel workflows):** Real Estate done (5 angles → 3 judges
   [all ranked "felt-pain" #1] → synth; honesty-clean). RE final = AirRAG + JAAGI. The other 5 industries still
   carry the first-pass blurbs — run the same pass per industry.

Files this session: `src/data/sectors.js` (rewritten + curated), `src/data/projects.js` (overclaim fixes +
language genericized), `src/sections/Work.jsx` (curated render, clickable cards, reveal-key fix, intro removed),
`src/index.css` (`.sector-cta`; `.sector-intro` added then removed). `SectorPlaybook.jsx` still dead/unimported.

### Open for next session (updated 2026-07-18)
1. **Finalise per-industry card copy** for the remaining 5 industries (Healthcare, Legal, Logistics, SaaS,
   Mobility) — run the Real-Estate judge-panel pass per industry; honour the **no-negative-words** rule and the
   no-specific-languages rule.
2. **Owner decisions still open:** M3M framing (currently omitted; AirRAG case-study modal kicker + `statusLabel`
   still say "Live pilot" — reconcile); keep SafeRide case-study "women's safety **in India**" or broaden it;
   keep or drop the generic "Multilingual" / "3 Languages" stat.
3. **Work sub-copy** (SectionHeading `sub` = "Pick your industry — we'll show you the builds that fit.") — finalise.
4. **Non-Section-5 doc items still pending** (owner-driven, one at a time): Hero H1 swap (kills the rotating word),
   Expertise title, Expertise card1/card5 titles, JAAGI/AirRAG Featured `desc`s, About (item 7), Contact form
   (item 8 — no form exists), Footer tagline (item 9).
5. **`section5-rewrite.md` is SUPERSEDED** — the live copy lives in `sectors.js`; keep the doc only as history.

---

## Feature phase (2026-07-07) — CHANGE-01/02/03 shipped (uncommitted)

Polish phase paused (quick-wins committed at `66bfa2a`); implemented the three finalized changes
from [`portfolio-required-changes.md`](./portfolio-required-changes.md):

- **CHANGE-01 — Expertise:** 3 clusters / 9 tiles → **5 domain cards** (2×2 `.dgrid` + full-width
  horizontal anchor). `expertise.js` now exports `domains` (+ `marqueeItems`); `.cluster`/`.bento`/
  `.sp-*` CSS deleted. Cards reuse `.xtile` with `.dcard` overrides — **the override block must stay
  AFTER `.xtile` in `index.css`** (equal specificity; source order decides — this bit us once).
- **CHANGE-02 — Order:** Hero → Marquee → Expertise → **Work → About** → Contact. `navigation.js`
  + Navbar scroll-spy ids reordered to match.
- **CHANGE-03 — Work personalization:** sector chip bar (`.schip`, Featured + 6 sectors from new
  `data/sectors.js`), per-sector card filtering (AnimatePresence `popLayout`, keys = `p.id`),
  "Why it matters here" `.angle` strip between tags/foot, `SectorPlaybook` panel (`.pbk-*`),
  adaptive grid via **classes** `.pgrid.n2`/`.n1` (NOT inline styles — inline would kill the
  ≤980px auto-fit media query). `.pgrid.n1` is exempt from the auto-fit override on purpose
  (its centered 720px track shrinks naturally).

**Ripple decisions (owner, 2026-07-07):** hero stat → **"5 Expertise domains"**; Marquee →
**curated 12-capability ribbon** (`marqueeItems`); Work sub-copy = the personalization invite
**always** (replaces the old proof line in both states).

**Sector auto-rotation (added same day, owner-specced):** chips auto-advance every **5s**
(Featured → the 6 sectors → Featured…). Owner decisions: Featured **included** in the loop;
hover **anywhere in the Work section** pauses (resumes on leave with a fresh 5s);
**any manual pick / case-study open / touch inside the section stops it permanently**.
Also gated: only while the section is ≥15% in view (IntersectionObserver), disabled under
`prefers-reduced-motion`, ticks skipped in hidden tabs, keyboard focus-within pauses like hover.
All in `Work.jsx` (`auto`/`hovered`/`focused`/`inView` state + one interval effect).

**Verified:** lint + build clean; real-browser pass — desktop, ≤700px, `prefers-reduced-motion`
(hero word frozen, marquee static, filter swaps instant), all 6 sectors (card counts, CTA labels,
playbook copy), Featured restore, case-study modal, no horizontal overflow, zero console errors.
`sectors.js` strings diffed 93/93 verbatim against the spec doc.

**Verification quirk (extends the modal note):** headless-Playwright *viewport* screenshots can
render a stale compositor frame (~offset scroll) on this stack — trust **full-page screenshots +
DOM/computed-style checks**, and step-scroll slowly (~350ms/step) so `whileInView` reveals fire.

**Feature-phase working tree (uncommitted):**
- Modified: `src/App.jsx`, `src/components/layout/Navbar.jsx`, `src/data/expertise.js`,
  `src/data/hero.js`, `src/data/navigation.js`, `src/index.css`, `src/sections/Expertise.jsx`,
  `src/sections/Marquee.jsx`, `src/sections/Work.jsx`, `docs/design-progress.md`
- New: `src/data/sectors.js`, `src/components/ui/SectorPlaybook.jsx`,
  `docs/portfolio-required-changes.md`
- Suggested commit: `CHANGE-01..03: 5-domain expertise, About after Work, sector
  personalization + 5s auto-rotation` (single commit is simplest — `index.css` carries
  hunks from both CHANGE-01 and CHANGE-03).

## Polish phase (2026-06-28)

The overhaul is committed (`2cc02f3`). This phase = **audit → fix → polish**, design moves
prototyped as mockups first. Full findings + prioritized backlog: [`polish-audit.md`](./polish-audit.md).

**Audit:** multi-agent (principal-architect + senior-fullstack + security + frontend-design lenses,
judge-verified). Verdict — genuinely senior-grade, **no critical / no security issues** (static SPA,
no backend/forms/data). Judge downgraded inflated finds (e.g. security headers high→low); the one
real **HIGH** is shareability (blank LinkedIn/Slack unfurls).

**Quick-wins batch — DONE (uncommitted; lint + build clean; browser-verified on :5176):**
- `NeuralCanvas.jsx` — `prefers-reduced-motion` (paints one static frame), `getContext` null-guard,
  hidden-tab pause, live preference listener. Closes the only real crash vector + the biggest a11y gap.
- `Hero.jsx` — rotating-word `useReducedMotion` guard (freezes on the first word).
- `index.css` — global `:focus-visible` ring (accent outline + offset + halo, visible over glass).
- `--ink-3` contrast `#93a3bb` → `#66768e` (2.56:1 → **4.62:1** on white) in `index.css :root` **and**
  `theme.js` frost (the applied value). Caveat: 4.14:1 on the tinted footer bg — nudge darker if AA-everywhere is required.
- `useScrollSpy.js` — seed `null` (nav no longer lit at page top).
- `ErrorBoundary.jsx` (new) wrapping the whole app in `App.jsx` — branded fallback, no white screen.
- Removed dead `lucide-react`; rewrote the stale `README.md`.

**Deferred (user reassessing — priority order):**
1. **Shareability (HIGH):** OG/Twitter/canonical/JSON-LD + 1200×630 share image + favicon set /
   manifest / theme-color / robots / sitemap. (One `index.html` + `public/` pass.)
2. `vercel.json` security headers + immutable caching; `npm audit fix` (3 high *build-dep* advisories).
3. Self-host fonts (woff2) — kills hero-swap CLS + Google IP egress.
4. Oversized `axora-mark.png` (~320 KB); purge dead `src/assets/` media (mp4 + ~197 frames + AI-named PNGs).
5. Minor React/a11y nits: modal focus-trap + `aria-labelledby`, mobile-menu dialog semantics +
   desktop-resize close, scroll-lock-on-exit, Marquee keys, `SectionHeading` split, `SpotCard` tilt, Drive demo.

**Design = MOCK-UP-FIRST (user's call):** bold standout moves — hero self-demonstrating entrance
(headline drives the dot field), one material/gradient hierarchy, asymmetric editorial About,
dots-causal-to-UI, card→modal architecture thread — prototype in `mockups/` for browser review
BEFORE touching live components. Not started. (See `polish-audit.md` for all 10.)

---

## Locked design decisions
| # | Decision | Choice |
|---|---|---|
| 1 | **Type** | **A** — Bricolage Grotesque (display/headings) + Hanken Grotesk (body), JetBrains Mono kept (mono/kickers/stats). Space Grotesk fully replaced. |
| 2 | **Hero layout** | Originally picked **2B** (centered + glass panel below) and built it — **then the user removed the panel**. Hero now = clean centered copy + CTAs + a plain stat row (9 / 24+ / 3). **No glass panel in the hero.** |
| 3 | **Modal glass** | **3B** — live-dots glass (dots show through the popup). Later **pushed more transparent** at user request: 56% surface + 20px blur. 3A (frosted/dim) remains a one-line fallback if readability ever suffers. |
| — | **Glass style** | Upgraded flat-frosted → **liquid glass** (luminous specular rim on all edges, brighter "lensed" backdrop, top sheen). Tokenized in `:root` as `--glass-*`. |
| — | **Nav** | Floating glass **island pill** + **real SVG displacement refraction** (Chromium) that warps the dots behind it. |

---

## Phases completed (all lint-clean, browser-verified)

**Phase 1 — Foundation**
- Fonts swapped in `index.html`; added `--display`/`--font-display` tokens, pointed
  `--sans`/`--font-sans` at Hanken; attached `var(--display)` to all heading classes
  (`.h-display`, `.h-section`, `.hero h1`, `.contact-card h2`, `.pm-hook`, `.cluster-head h3`).
- **Tokenized glass** added to `:root`: `--glass-bg`, `--glass-border`, `--glass-blur`,
  `--glass-shadow` (+ later `--glass-rim`, `--glass-filter`). Built with `color-mix` so they
  retint across all themes.
- **Grain turned on**: `frost` base `--noise-op` 0 → **0.4** (in `src/lib/theme.js` — it's
  applied inline by `applyTheme`, so `:root` alone wouldn't work).
- **Gradient tamed**: hero stat numbers now solid ink (removed `grad`); the rotating hero
  word keeps the gradient as the one signature moment.

**Phase 2 — Hero glass panel (BUILT, THEN REMOVED)**
- Built a "Production Pipeline" glass readout panel below the hero copy. **User asked to
  remove it** → reverted to the plain `.hero-meta` stat row. `heroPipeline` data removed from
  `src/data/hero.js`. (Kept here for history; the panel CSS/JSX is gone.)

**Phase 3 — Glass nav island**
- `.nav` → floating pill: `.nav-inner` is always-glass, `width: min(1120px, …)`, `top:14px`,
  `border-radius:999px`. Reused `useNavChrome` (`solid` tightens shadow on scroll; `hidden`
  hides on scroll-down). `pointer-events:none` on `.nav`, `auto` on `.nav-inner`.

**Phase 4 — Modal glass (3B)**
- `.pm-overlay`: dropped its own `backdrop-filter`, lightened scrim to `ink-0 20%` so the
  panel's glass reaches the live dots. `.pm-panel`: frosted glass (now 56% surface + 20px blur).
- Note: viewport screenshots of the open modal blank out in headless Playwright (fixed
  element + scroll-lock); use **full-page** screenshots or DOM hit-testing to verify.

**Phase 5 — Bento + neumorphism + claymorphism**
- **Bento Expertise**: `src/sections/Expertise.jsx` + `src/data/expertise.js` (added `span`
  per item). 6-col bento (`.bento`, `.sp-2/3/4/6`), collapses to 2→1 cols. Tiles are
  **neumorphic** (`.xtile`, soft-extruded, inset icon wells) using `--neu-hi`/`--neu-lo`.
  Spans: cluster1 `[4,2,2,4]`, cluster2 `[4,2,6]`, cluster3 `[4,2]`. (Dropped SpotCard/tilt
  here; hover is box-shadow-only to avoid fighting Framer Motion's transform.)
- **Neumorphic StatBand**: `.statband.sb-band .statband-item` now soft-extruded chips.
- **Claymorphic agent core**: `.fa-core` (the "ReAct Agent" hub in the agent-pipeline diagram)
  is puffy clay (24px radius, accent glow + inner highlights). Core only — channels/tools stay flat.

**Post-phase tweaks**
- **Hero panel removed** (see Phase 2).
- **Modal pushed more transparent** (72% → 56% surface, 20px blur).
- **Liquid glass** upgrade across nav / modal / case-study button (rim light, sheen, brightness).
- **Nav real refraction**: `src/components/layout/Navbar.jsx` renders a hidden `<svg>` filter
  `#liquid-glass` (`feTurbulence` + `feGaussianBlur` + `feDisplacementMap`, scale **42**,
  slow 20s `baseFrequency` animation, **omitted under `prefers-reduced-motion`**). Wired via
  `@supports (backdrop-filter: url(...))` so Chromium gets refraction; Safari/Firefox fall
  back to frosted glass. Confirmed working in Chrome.

---

## Files changed (overhaul batch — since committed in `2cc02f3 "re-design"`)
- `index.html` — font links (Bricolage + Hanken + JetBrains Mono)
- `src/index.css` — tokens, type wiring, liquid glass, nav island, modal 3B, bento, neu, clay
- `src/lib/theme.js` — `frost --noise-op` 0 → 0.4
- `src/sections/Hero.jsx` — panel removed, stat row restored, `m-num` no `grad`
- `src/sections/Expertise.jsx` — bento markup (SpotCard removed)
- `src/data/expertise.js` — `span` per item
- `src/components/layout/Navbar.jsx` — SVG liquid-glass filter
- `mockups/design-options.html` — untracked; the A/B/C decision mockups (type / hero / modal)

Already committed earlier on `dev-exp` (commit `93f5824`, the "preserve" commit):
ProjectModal, PipelineFlow, StatBand components, Work.jsx, projects.js, the first index.css
pass, and `docs/design-audit.md`.

## Design-system quick reference (new bits)
- **Fonts:** `--display` = Bricolage Grotesque, `--sans` = Hanken Grotesk, `--mono` = JetBrains Mono.
- **Glass tokens (`:root`):** `--glass-bg` (surface 44%), `--glass-border` (luminous),
  `--glass-blur` (16px), `--glass-rim` (4-edge specular insets), `--glass-shadow`,
  `--glass-filter` (blur+saturate+brightness). Nav adds `url(#liquid-glass)` refraction on top.
- **Neu tokens:** `--neu-hi` / `--neu-lo` (light-tuned; need a `[data-theme-dark]` override if
  the palette flag is ever enabled — not required while shipping Frost-locked).

---

## Outstanding dials & open decisions (for tomorrow)
- **Phase 6 (optional) — motion polish:** orchestrated hero entrance + light scroll-driven
  reveals. **Recommend SKIP the View-Transitions modal morph** (fights Framer's `AnimatePresence`;
  low payoff — flagged in the architecture review).
- **Tunable now:** modal glass transparency (56%), nav refraction `scale` (42). One-number tweaks.
- **Offered, not done:** apply the same real SVG refraction to the **modal / case-study** glass.
- **Browser caveat:** the nav refraction is Chromium-only; Safari/Firefox get frosted-glass fallback.
- **Not yet decided:** when to merge `dev-exp` → `dev` (production) — the user's call, and a
  push to `dev` triggers deploy.
