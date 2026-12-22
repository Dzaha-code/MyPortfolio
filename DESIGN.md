---
version: 2.1
name: DZANX Void Orbit
description: Calm, museum-grade fullstack portfolio for Muhammad Dzakwan Hafizh Fadhilah (SMKN 13 Bandung). Warm void, editorial grotesk, self-hosted typography, Lenis studio inertia, restrained ASCII touchpoints, and a monumental footer stage with a real-time ASCII Jupiter. v2.1 = polish pass — sentence-case controls and titles, plain-language actions, mono kept for true readouts only, fake stats and repeated orbit decor removed.
colors:
  void: "#050505"
  surface: "#0B0B0D"
  ink: "#F2F0EC"
  ink-soft: "#9B9994"
  ink-faint: "#878580"
  ochre: "#C98E63"
  ochre-soft: "#E1BE9B"
  hairline: "rgba(242,240,236,0.08)"
  hairline-mid: "rgba(242,240,236,0.13)"
  hairline-dash: "rgba(242,240,236,0.10)"
  line-strong: "rgba(242,240,236,0.52)"
  focus-ring: "rgba(242,240,236,0.82)"
  inverse: "#050505"
typography:
  display:
    fontFamily: Inter Tight
    weights: 100–900 (variable, self-hosted)
    tracking: -0.025em to -0.055em on display sizes
  mono:
    fontFamily: JetBrains Mono
    weights: 400, 500 (self-hosted)
    minimumSize: 11px
    numerals: tabular on readouts/clocks
  display-xl:
    fontFamily: Inter Tight
    fontSize: clamp(88px, 16vw, 240px)
    fontWeight: 700
    lineHeight: 0.82
    letterSpacing: -0.05em
    color: "#F2F0EC (solid ink, no gradient)"
    usage: footer stage DZANX
  display-lg:
    fontFamily: Inter Tight
    fontSize: clamp(52px, 6.8vw, 108px)
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: -0.045em
    usage: hero title — the one uppercase display signature
  display-md:
    fontFamily: Inter Tight
    fontWeight: 600
    textTransform: none (sentence case)
    usage: section titles and menu titles (40–104px per section)
  control:
    fontFamily: Inter Tight
    fontSize: 13–15px
    fontWeight: 400–500
    textTransform: none (sentence case)
    letterSpacing: -0.01em…0
    usage: buttons, filters, links, nav items, menu toggle, field labels, footer column titles
  body-md:
    fontFamily: Inter Tight
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  utility-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 400–500
    lineHeight: 1.3
    letterSpacing: 0.05em–0.13em
    textTransform: uppercase
    usage: true readouts only — kickers (01 / 07), plate names, counts, status pills, log stamps, footer readouts, chips
rounded:
  controls: 0px
  media: 0px
  cards: 0px
  status-pill: 999px
  live-dot: 50%
spacing:
  gutter: clamp(24px, 4vw, 64px) / clamp(20px, 5vw, 28px) mobile
  max-width: 1440px
  header: 72px / 60px mobile
  section-pad: clamp(112px, 11vw, 180px)
  stage-min-height: clamp(440px, 60svh, 680px)
motion:
  lenis: 1.3.32 (lerp 0.085, smoothWheel, touchMultiplier 1.2, autoRaf false, single rAF)
  ease: cubic-bezier(0.16, 1, 0.3, 1)
  scramble: 140ms–340ms, hover/focus only
  reduced-motion: Lenis destroyed → native scroll; Jupiter static GRS frame; scramble no-op
---

# DZANX / VOID ORBIT

## Overview

DZANX is the one-page portfolio of **Muhammad Dzakwan Hafizh Fadhilah**, fullstack developer & UI/UX designer from Bandung, studying at **SMKN 13 Bandung**. It presents real project evidence and a direct channel, wrapped in a calm, nocturnal, museum-grade interface: warm void, oversized editorial typography, whisper hairlines, and a single orbital instrument per plate.

The system is bilingual (**EN / ID**), keyboard-complete, and accessible. Every meaningful label, project detail, form message and navigation target lives in normal DOM, independent of canvas or WebGL. Honest data only: no invented metrics, testimonials, certifications or demos.

Design lineage: EX8's sparse software-studio pacing, Resend's monumental closing stage, editorial poster-scale liesegang of type, and a restrained ASCII/telemetry motif (never Matrix rain, never glitch loops).

## Principles

1. **Quiet before loud.** Generous negative space and small type make the few large gestures (hero title, lens, DZANX × Jupiter stage) feel monumental.
2. **One accent, surgical.** Warm ochre appears only on the live dot, Jupiter's rust bands / Great Red Spot, and micro active states.
3. **Mono is for readouts.** JetBrains Mono, uppercase, tracked, tabular, never below 11px — reserved for plate kickers, indices, counts, stamps and instrument readouts. Everything a person clicks or reads as prose is Inter Tight, sentence case, weight 400–600.
4. **Motion is weight, not decoration.** Lenis inertia and short fades; no bounce, pulse, parallax, fake stats or repeated orbit decor between plates. Richness is concentrated in the hero (black hole) and the footer (Jupiter ASCII × DZANX).
5. **ASCII on demand.** Scramble resolves only on hover/focus; the footer Jupiter is the single signature ASCII artifact; no ASCII in the Hero.
6. **Evidence over claims.** Screen-verified geometry and behavior at 1440×900 and 390×844.

## Colors

- **Void `#050505`** — page field and footer stage; matte anodized black, never `#000`.
- **Surface `#0B0B0D`** — barely lifted planes: drawer, inputs, contained surfaces.
- **Ink `#F2F0EC`** — headings, active controls, essential copy.
- **Ink soft `#9B9994`** — supporting copy and secondary metadata.
- **Ink faint `#878580`** — quietest text token, kept above 4.5:1 on void so inactive 11px mono controls stay legible.
- **Ochre `#C98E63` / soft `#E1BE9B`** — live availability dot, Jupiter rust/GRS, micro active states only.
- **Hairlines** — `rgba(242,240,236,0.08)` for separators; `0.13` mid; `0.10` dashed reserved for technical diagrams/matrix cells; `0.52` strong borders; `0.82` focus ring.
- **Inverse `#050505`** — text on solid ink controls.
- **Film grain** — a fixed fractal-noise layer at `opacity: 0.025` unifies the field without banding.
- **Banned:** purple/indigo/cyan-pink glowing gradients, radial blobs, neon shadows, glassmorphism bento filler, fake metrics, buzzword copy, Matrix rain, glitch loops, bouncing/pulsing elements, emoji UI icons, inconsistent radii, low-contrast text.

## Typography

Only two self-hosted families are loaded (`@font-face`, `font-display: swap`, `font-synthesis: none`) — a pure neo-grotesk + mono pairing, with no editorial serif:

1. **Inter Tight** (variable 100–900, used at 400–700) — display, UI and prose. Hero uses weight 600, `-0.04em`, uppercase (the one uppercase display signature) with the designation line in mono; section titles (`projects__rail-title`, `about__title`, `stack-block__title`, `journey__title`, `contact__title`) are weight 600, sentence case, tracked `-0.02em…-0.04em`; the footer stage wordmark is weight 700, `clamp(88px, 16vw, 240px)`, `line-height: 0.82`, `-0.05em`, solid `#F2F0EC`. Controls (`.btn`, `.filter`, `.text-link`, `.header-nav__item`, `.menu-toggle`, `.menu-close`, `.drawer__close`, `.field__label`, `.footer__to-top`, `.footer__col-title`, `.fact`, menu captions) are Inter Tight 13–15px, weight 400–500, sentence case, no uppercase or letter-spacing.
2. **JetBrains Mono** (400/500) — the single monospace family, used only for true readouts: plate kickers (`03 / Projects`), plate readouts (`05 · Stack`), counts, status pills, log bar/stamp/status, chips, menu indices, telemetry HUD, footer status/fact/readouts, and the Jupiter canvas glyphs. Minimum 11px everywhere (including the compact mobile Jupiter grid), uppercase, tracked, `font-variant-numeric: tabular-nums` on numeric readouts.

No third family, no serif. Body remains 16px / 1.55.

## Layout

- Max width `1440px`; gutter `clamp(24px, 4vw, 64px)` (mobile `clamp(20px, 5vw, 28px)`); header `72px` (mobile `60px`); section rhythm `clamp(112px, 11vw, 180px)`.
- **One plate naming system, 01–07** — `plates` in `src/data/portfolio.ts` is the single source used by the menu indices, the dock stops, the stack kicker and the footer meta:
  `01 Lens / Lensa` · `02 Home / Beranda` · `03 Projects / Proyek` · `04 About / Tentang` · `05 Stack / Stack` · `06 Journey / Perjalanan` · `07 Contact / Kontak`. Section kickers render `{no} / {Name}` (e.g. `03 / Projects`).
- **Header:** wordmark (Home) · view links `Calibrate` (opens Lens Gate), `Projects` (glides to Projects), `Telemetry` (HUD toggle) · `EN / ID` · `Menu`. All targets ≥44px; each link has one crisp active dot on its plate.
- **Hero:** variant 3 — oversized left editorial title, calm identity line, primary/secondary actions, and the WebGL black-hole/lensing scene on the right (lazy-loaded GLB, credit preserved in footer). No ASCII in the hero. No live stat counters.
- **Projects:** editorial rows with project preview (pointer-follow reticle on hover), catalog index (`MSN-01`…), category line, title, context, description, icon metadata (Role, Stack, Type, Status), and "Open case study" + honest live/GitHub links where real. Filters are square text controls with `aria-pressed`. No parallax rail meta, no ghost numerals, no foot-note.
- **About / Stack:** narrative approach, real facts, orbit artwork (Plate 04); stack matrix with one plate readout (Plate 05). No fake stats grid, no second orbit graphic.
- **Journey:** honest education/project log with mono bar/stamp/status readouts; no signal-wave decoration.
- **Contact:** direct email, copy-email affordance, honest CV request (meta `PDF · on request`), and a short message form with inline text validation. Stacks to one column at ≤980px.
- **Dock (`ModeScrubber`):** one fixed solid strip (top hairline, `rgba(5,5,5,0.92)` + blur) with current plate readout (`02 / 07 · Home`), a seven-stop scrubber (`01 Lens … 07 Contact`) and a `Scroll ↓` control that glides to the next section in `SECTION_ORDER` (`home → projects → about → stack → journey → contact`, wrapping). Names hide at ≤1320px (numbers only), the right control hides at ≤980px, and the whole dock is hidden at ≤720px where the menu overlay is the navigator. Retires (`is-hidden`) once the footer top crosses 94% of the viewport so the footer ends clean.
- **Responsive:** below 768px, hero object becomes a deliberate lower region, project media stacks above metadata, contact stacks to one column, drawer becomes full-width panel, footer stage stacks Jupiter above DZANX, dock is hidden. Never horizontal overflow.

## Motion & Smooth Scroll (Lenis)

- Official **`lenis` 1.3.32** only, owned by `SmoothScrollProvider`: `lerp: 0.085`, `smoothWheel: true`, `touchMultiplier: 1.2`, `autoRaf: false`, **one** rAF loop. `lenis.destroy()` on cleanup.
- Context API: `{ reducedMotion, scrollTo, scrollToId, lock, unlock, subscribe, getVelocity, getProgress }`.
- **Lock-counted stop/start:** `useDialog` calls `lock()` when Menu, Lens Gate or Case Study Drawer opens and `unlock()` on cleanup; nested overlays (menu → Lens Gate) unwind correctly. Navigation requested while stopped is remembered and replayed on `unlock()` (menu navigation waits for exit animation).
- Same-page `<a href="#…">` clicks are intercepted and routed through `scrollToId` with measured header offset; the dock uses the same API.
- **GPU-only scroll progress:** `ScrollProgress` writes `transform: scaleX()` only. No scroll-linked parallax or drift on rails, titles or decor.
- **`prefers-reduced-motion: reduce`:** Lenis is destroyed (or never instantiated) and `lenis`/`lenis-smooth`/`lenis-stopped` classes removed; native scroll works; Lens Gate does not auto-open; Jupiter draws one static frame with the GRS visible; scramble is a no-op; reveals are static.
- Easing token `cubic-bezier(0.16, 1, 0.3, 1)`; hover feedback is small (2px `↗` shift, magnetic primary CTA), never bouncing or pulsing.

## Restrained ASCII Touchpoints

1. **`AsciiScramble` (`src/components/AsciiScramble.tsx`)** — hover/focus only, never auto-runs. 140–340ms (default 260ms; header nav 260ms via `triggerRef` on the whole button, mission index 280ms via the row `triggerRef`, menu indices 240ms) left-to-right resolve over the calm alphabet `· : - = + / #`. Visual glyphs are `aria-hidden`; the real text lives in a `.sr-only` sibling. No-op under reduced motion.
2. **`JupiterAscii` (`src/components/JupiterAscii.tsx`)** — the footer signature, detailed below.
3. No other ASCII: no ASCII in the Hero, no rain, no idle animations, no spam.

## Footer & Jupiter Stage

Rebuilt in `src/components/footer/Footer.jsx` + `src/styles/footer.css` as a two-part ending.

### Top zone
- **Brand block:** `DZANX` (Inter Tight 700), two-line positioning note, live status pill `● Available for collaboration · WIB HH:MM` (ochre live dot with soft ring, real Asia/Jakarta clock).
- **Four columns**, real links only, column titles in Inter Tight 13/500 sentence case:
  - **Sections** — Home, Projects, About, Stack, Journey, Contact (same-page anchors through Lenis).
  - **Connect** — `GitHub ↗` (Dzaha-Code → https://github.com/Dzaha-Code), `LinkedIn ↗`, `Email` (zyexyro@gmail.com), `Request CV ↗` (mailto with subject; meta `PDF · on request`).
  - **Colophon** — `Language` (shows next locale), `Replay lens ↗` (Plate 01 → opens Lens Gate), `Telemetry HUD` (Off/On, `aria-pressed`).
  - **Availability** — Local time, Zone `WIB · UTC+7`, Base `Bandung, Indonesia`.
- **Legal strip:** hairline rule; left `© 2026 Muhammad Dzakwan Hafizh Fadhilah · SMKN 13 Bandung`; right square hairline GitHub/LinkedIn icon buttons (accessible names, hover→ink).
- **Credit strip:** hairline; verbatim `This work is based on "Black Hole" by NestaEric licensed under CC-BY-4.0.` with links to the Sketchfab model (`e410da98b1e5445eae2acafaaa53587d`), `https://sketchfab.com/Nestaeric`, and `https://creativecommons.org/licenses/by/4.0/`; right-aligned `Back to top ↑` (Inter Tight 13.5/500).

### Monumental stage
- `min-height: clamp(440px, 60svh, 680px)`, background `#050505`, separated from the top zone by a plain hairline only (no gradient overlay).
- **Giant `DZANX`** lower-left: Inter Tight 700, `clamp(88px, 16vw, 240px)`, `line-height: 0.82`, `letter-spacing: -0.05em`, solid ink `#F2F0EC` (no gradient, no text clipping). Non-interactive.
- **Jupiter** slot right-center/upper-right: `width: min(44vw, 620px)`, `min-width: 300px`, full stage height on desktop; never obscures `DZANX` or callouts. Drag to spin.
- **Callout A (upper-right):** `JOVIAN ORBIT · 5.2 AU` / `TILT 3.13° · ASCII RAY-CAST`.
- **Callout B (lower-right):** `BANDUNG · 06°54′S 107°36′E` / `SYS 200 OK · LIVE`.
- **Readout (bottom-left):** 11px mono `200 OK — SIGNAL LOCKED · BANDUNG, ID`.
- **Leader lines:** exactly two, 1px, `rgba(242,240,236,0.24)`, SVG `vector-effect: non-scaling-stroke`. Endpoints are computed each frame from `JupiterAscii`'s `onProject` projection (sphere centre, radius, rotated limb anchor) and written imperatively to the two `<line>` nodes — no React re-renders. Anchors on the callout side are stage-local.
- **Span:** below 768px, Jupiter stacks **above** `DZANX`; stage inner uses `--jup-h: clamp(316px, 82vw, 368px)`; leader SVG hidden; callouts sit inside the 20px gutter; readout wraps to its own row; dock is hidden at footer.

### JupiterAscii renderer
- Single DPR-scaled `<canvas>`; grid step based on `ctx.measureText('M').width` so rows/columns share one advance → the projected sphere is circular. ~8–10px CSS cells.
- 3D tilted sphere (`z = sqrt(1 − x² − y²)`), rotating; sinusoidal latitude bands distorted by 2–3 octave value noise; elliptical Great Red Spot near −22° latitude; sun from upper-right-front; Lambert + soft day factor; Fresnel limb scatter fading into the void; anti-aliased edge using smoothstep on radius.
- Ramp `"  .:-=+*#%@"`; ash→bone glyph palette with ochre/terracotta only on rust/GRS; sparse `.`/`:` drifting specks; two Galilean moons z-sorted against the disk, kept inside the canvas.
- ~60 FPS single rAF; paused off-screen via `IntersectionObserver`; `prefers-reduced-motion` paints one static GRS frame.
- Canvas `aria-hidden`; adjacent `.sr-only` summary describes the scene.

## Components (quick contract)

- **Lens Gate (`01 Lens`):** full-screen calibration overlay with focus ruler, starfield, opt-in audio, scroll-to-focus, lock chime, explicit Enter and Skip. Locks Lenis; completing/skipping unlocks and replays pending `#home`. Not auto-opened under reduced motion.
- **Case Study Drawer:** right-side dialog with scrim, close, metadata, story sections numbered `01`–`04` in mono beside Inter Tight 600 labels, stack chips; `data-lenis-prevent` so the panel scrolls under Lenis (verified panel `scrollTop` moves while page stays put).
- **Menu:** full-screen six-anchor overlay with live status/time/aside; mono index `02`…`07` sourced from `plates`, weight-600 sentence-case titles, Inter Tight 400 captions; Escape and Close; focus trap and restoration.
- **ModeScrubber dock:** plate readout, seven stops from `plates` with click-to-glide, drag/scrub support, `Scroll ↓` next-section control; `is-hidden` when `footer.top < innerHeight * 0.94`; hidden at ≤720px.
- **ProjectRow:** pointer-tracked reticle with rAF CSS variables; row-level scramble; open-case button.
- **AsciiScramble:** re-syncs its visible glyph box when `text` changes so EN/ID switching updates header/menu labels immediately.
- **Reveal / Magnetic:** small, reduced-motion aware, GPU transforms only.

## Accessibility

- Semantic landmarks, skip link, `:focus-visible` rings using `--focus-ring` / `--line-strong` at 2px offset.
- Dialogs use `aria-modal`, labelled headings, focus trap, Escape close, focus restore (Menu, Lens Gate, Drawer).
- Decorative canvases/SVGs `aria-hidden`; real text twins in `.sr-only`; icons paired with visible text or aria-labels.
- Inline form errors are text, not color-only; `aria-invalid`/`aria-describedby` wired.
- Status available in text (`WIB HH:MM`, `SYS 200 OK · LIVE`), not color alone.
- `prefers-reduced-motion: reduce` removes Lenis, animation, scramble and Jupiter motion without losing content or functionality.

## Do's and Don'ts

- Do keep the warm void, enormous calm whitespace, hairline rules and single ochre accent.
- Do keep the pairing to Inter Tight + JetBrains Mono only; never add a serif or third family, and never set mono below 11px.
- Do keep mono for true readouts only; buttons, links, nav, field labels, captions and section titles stay Inter Tight sentence case (only the hero title is uppercase display).
- Do take plate numbers and names from `plates` so header, menu, dock, section kickers and footer never drift.
- Do keep every link, email, CV request, credit and EN/ID string real and bilingual.
- Do route anchors, menu, dock and pending navigation through `scrollToId`/Lenis lock counts.
- Do keep ASCII limited to hover/focus scramble and the footer Jupiter.
- Do verify geometry against rendered measurements (rects, projection, overflow) at 1440×900 and 390×844.
- Don't add gradients (none at all), glows, blobs, glass cards, bento filler, emoji icons, Matrix rain, glitch loops, pulsing dots, fake stats, decorative orbit/wave graphics between plates, or scroll parallax.
- Don't auto-run scramble, put ASCII in the Hero, or let Jupiter/leaders/callouts overlap the wordmark or each other.
- Don't print `is-hidden` mistakes: footer legal, credit and stage must stay legible in both locales.
- Don't ship without: `npm run build`, functional QA (menu/drawer/Lens stop-start), reduced-motion pass, and bottom-of-page dock-fade check.
