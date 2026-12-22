# Design System & Architecture — Ordix Recreation (`Builstry.com`)

A reference guide documenting the visual identity, design tokens, fluid grid, typography, components, motion choreography, responsive behavior, and performance/accessibility conventions used across this repository.

---

## 1. Visual Identity & Brand Tone

- **Aesthetic:** Editorial industrial warmth — high-contrast warm chocolate browns and pastel stone paired with vibrant logistics orange, bold condensed-feeling uppercase sans display headings, delicate editorial serif accents, and playful hand-drawn SVG strokes / character animations.
- **Rhythm:** Alternates full-bleed warm stone (`--pastel`) sections with rounded, corner-morphing dark chocolate (`--brown-bg`) anchor bands (*We Optimize What Already Works*, *Testimonials*, *Footer*).
- **Illustration & Media Language:** Flat warm-ink character animations (WebM/HEVC alpha + MP4 loops) integrated directly with typography, complemented by hand-drawn orange SVG flourishes, squiggle underlines, and brush-wipe masks.

---

## 2. Color Tokens (`src/styles/ordix.css`)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--pastel` | `#ede8e6` | Primary light warm-stone page background and inverted button text |
| `--brown` | `#47220e` | Primary display/body text, borders, and dark outlines on light surfaces |
| `--brown-bg` | `#3b1a14` | Dark chocolate section bands (`we-optimize`, `testimonials`, `mp-footer`), open navbar, and CTA pills |
| `--orange` | `#ffa125` | Primary accent, dark-band display headings, custom cursor dot, SVG arrows/underlines/wipes, and testimonial cards |
| `--white` | `#FFF` | Closed navbar pill, *Challenges* cards, *Who It's For* cards, audit form inputs, and dark-band body copy |
| `--grey` | `#d9d9d9` | Subtle neutral UI accent |
| `--black` | `#000` | Base fallback |

---

## 3. Typography (`src/styles/fonts.css`, `src/styles/ordix.css`)

Self-hosted WOFF2 fonts (`font-display: swap`, Latin + Latin-Ext for English and Latvian):

| Utility Class | Font Family | Weight | Transform / Tracking | Primary Usage |
| :--- | :--- | :--- | :--- | :--- |
| `.poppins-extrabold` | `'Poppins', sans-serif` | `800` | `uppercase`, `letter-spacing: -0.06em` | Hero H1, section display headings, buttons, nav links, uppercase copy |
| `.poppins-bold` | `'Poppins', sans-serif` | `700` | `uppercase`, `letter-spacing: -0.06em` | Bold UI/subheading accents |
| `.instrument-serif-regular` | `'Instrument Serif', serif` | `400` | `initial`, `letter-spacing: -0.01em` | Hero subheading, card titles, `.no-need` lines, *Why not internally?* header & conclusion, testimonial names/roles, footer section titles |

**Fluid Root Scaling (`* { font-size: var(--font-size); }`):**
- **Landscape (default):** `--font-size: 1.25vw` (`18px` @ `1440px`, `24px` @ `1920px`, `12.8px` @ `1024px`).
- **Portrait (`@media (orientation: portrait)`):** `--font-size: 3.5vw` (`13.65px` @ `390px`).
- **Small heading fix (`src/styles/overrides.css`):** `.cookies .wysiwyg-editor h2` relaxes tracking to `-0.02em` and `word-spacing: 0.08em` so uppercase words do not touch.

> **Important:** Because the base reset sets `font-size: var(--font-size)` globally on `*`, `em` units inside headings or nested elements resolve to `--font-size` (not the parent heading's `font-size`).

---

## 4. Fluid Grid & Layout System

Rather than fixed pixel breakpoints, layout uses orientation-driven fluid CSS grids:

| Mode | Columns | `--content-margins` | `--grid-col-gap` | Width / Offset Tokens |
| :--- | :--- | :--- | :--- | :--- |
| **Landscape (default)** | `8` | `0.781vw` | `0.546vw` | `--w-x1` .. `--w-x8`, `--lft-x1` .. `--lft-x8` |
| **Portrait** | `7` | `2.4vw` | `1.1vw` | Same tokens recalculated for 7 columns |

- Horizontal overflow is clipped globally at `html, body { overflow-x: clip; }` (`overrides.css`) so `position: sticky` continues working cleanly while eliminating mobile horizontal scroll (`0px` overflow verified at `390×844`).
- Section heights use `dvh` / `vh` with `--viewport-height: 100dvh` (`@supports` fallback to `100vh` / `--viewport-height-js`).

---

## 5. Page & Section Architecture

### Homepage (`/` and `/lv/`)
1. **Floating Pill Navbar (`FloatingNavbar.tsx`)** — Fixed centered white pill (`top: 7px`, `border-radius: 1.6rem`) with `MENU`/`CLOSE`, `LV`/`EN` language toggle, `Ordix` SVG logo (with hover video easter egg), and `REQUEST AN AUDIT` pill CTA. Expands smoothly into a dark `#3b1a14` dropdown (`--w-x6` desktop, full width mobile) with staggered `.nl-nav-list` links and SVG squiggle underlines.
2. **Hero (`HeroSection.tsx`)** — Sticky `100vh` editorial split on `--pastel`: bold uppercase `WE DELIVER LOGISTICS OPTIMIZATION`, Instrument Serif subcopy, `REQUEST AN AUDIT` pill CTA, vertical infinite `SCROLL` ticker, and right-hand hero character video handing off seamlessly to static `hero-img.avif`. Transitions out via two orange SVG brush-wipe layers (`.mp-hero-fader`).
3. **Logistics Challenges (`ChallengesSection.tsx`)** — Sticky section header followed by five tilted white cards (`+15°`, `-10°`, `+15°`, `-20°`, `+20°` → `0°`) stacking on scroll with alternating orange/brown SVG brush wipes and a centered summary statement.
4. **We Optimize What Already Works (`WeOptimizeSection.tsx`)** — Full-bleed `#3b1a14` pinned sticky section (`height: 330vh` landscape / `270vh` portrait, dynamic `--we-opt-sticky-top` keeping heading and lists framed). Orange heading with leaning character video, left Instrument Serif list (`.no-need`), right uppercase service list (`.optimize-services`), and a **two-stage scroll-synchronized SVG arrow** (see Section 6).
5. **How It Works (`HowItWorksSection.tsx`)** — Two-column sticky layout on `--pastel`: pinned `HOW IT WORKS` heading/copy on the left, four square `#3b1a14` cards (`01`–`04`) rotating into place on the right with orange SVG brush-wipe transitions (`.hiw-fader`). First card wipe tracks `.hiw-fader-tracker-1` anchored to the unpinned bottom edge of `.we-optimize-body`.
6. **Who It's For (`WhoItsForSection.tsx`)** — Giant staggered bouncy display letters (`WHO IT'S FOR`), centered intro paragraphs, and five fanned white industry cards popping in sequentially on scroll.
7. **Why Not Do It Internally? (`WhyNotInternallySection.tsx`)** — Centered Instrument Serif prompt, looping desk video (lazily played when in/near viewport), five bold stacked statements fading `0.7 → 1` with scroll-drawn orange SVG squiggle underlines, and closing serif note.
8. **Who We Are (`WhoWeAreSection.tsx`)** — Asymmetric editorial grid pairing giant orange `WHO WE ARE`, sepia CEO portrait (`ineta-photo.png`), scroll-drawn orange loop arrow (`.wa-path` / `.wa-arrow`), and Instrument Serif bio.
9. **Testimonials (`TestimonialsSection.tsx`)** — Corner-morphing dark `#3b1a14` band with levitating character (`yoga.png`) and horizontal free-mode `Swiper` carousel of orange cards. Hovering a card tilts it and paints in the client portrait (`member_1..4.jpg`) via a lazy-loaded native SVG `<image>` + animated `<mask>` brush path.
10. **Prefooter CTA (`PrefooterSection.tsx`)** — Jumping character video (`prefooter4.webm`, lazily preloaded near viewport and reset when scrolled back above) paired with oversized `REQUEST AN AUDIT` pill CTA.
11. **Footer (`Footer.tsx`)** — Rounded-top dark `#3b1a14` band with giant orange `Ordix` logo, CTA pill, orange SVG brush sweep (`.footer-bg`), 4-column info grid (*Contacts*, *Company details*, *Social networks*, *Cookies*), and squiggle-underlined links (including semantic `<button class="gdpr_settings">` for Cookie Settings).

### Subpages
- **Contacts (`/contacts/`, `/lv/contacts/`):** Centered looping desk video, `CONTACTS` heading, `mailto:`/`tel:` squiggle links, and `REQUEST AN AUDIT` CTA with staggered entrance.
- **Request an Audit (`/request-an-audit/`, `/lv/request-an-audit/`):** 2-column grid of rounded white inputs with client-side validation (`.error-field` icon indicator), submit fill button, and `.success-message` confirmation state.
- **Cookies Policy (`/cookies/`, `/lv/cookies/`):** Structured policy copy with relaxed heading tracking (`overrides.css`).
- **404 Error (`/nonexistent-page-404/`):** Minimal navbar (no Menu button), looping 404 video, error copy, and `GO HOME` pill CTA.

### Global Overlays
- **Wave Preloader (`WavePreloader.tsx`):** First-load runner video + progress bar followed by a 3-layer morphing SVG wave curtain transition for initial reveal and route switches.
- **Custom Cursor (`CustomCursor.tsx`):** Lerped trailing dot/circle (`pointer: fine` / non-touch only) with context modes (`default`, `accent`, `accent-hi`, `play`, `read`, `mouse-down`, `cursorPreloader`).
- **Cookie Banner (`CookieBanner.tsx`):** Deferred consent modal (`5900ms` desktop / `7000ms` mobile) with collapsed and expandable preference modes, persisted in `localStorage.cookieConsent` and re-openable via the footer `Cookie settings` button.

---

## 6. Motion & Scroll Choreography

### Core Easing Tokens (`ordix.css`)
- `--ease-spring`: 50-stop `linear(...)` spring bounce
- `--ease-spring-mini`: 16-stop `linear(...)` spring (line reveals `.line-animation`, pill/card hovers, cookie modal)
- `--ease-spring-hard`: 30-stop `linear(...)` hard spring (card squeeze/unbounce, staggered letter pop-ins, *Who It's For* fan-in)
- `--ease-bounce`: 14-stop `linear(...)` bounce (`card-unbounce`, `letter-comein`)
- **Squiggle underline:** draw `500ms cubic-bezier(0.65, 0, 0.35, 1)`, erase `350ms ease-in`
- **Navbar morph (`FloatingNavbar.tsx`):** GSAP timeline using `power4.inOut`, `power4.out`, `elastic.out(1, 0.4)`, `elastic.out(0.65, 0.6)`, `power2.inOut`, `power3.in`

### Scroll Engine (`src/hooks/useOrdixScrollEngine.ts`)
- Single smooth-scroll owner (`html, body { scroll-behavior: auto; }`) intercepting `wheel` and `touchmove` (`passive: false`, respecting `[data-custom-scroll-axis="horizontal"]` for the Swiper carousel) with power-curve delta shaping and rAF lerp (`0.08` wheel/touch, `0.035` anchor scroll).
- Uses `window.scrollTo({ top, behavior: "instant" })` and tracks the actual post-scroll `window.scrollY` so echo events are ignored while user scrollbar/keyboard jumps immediately cancel stale lerps and re-sync.
- Multi-pass batched `measureLayout()` (read viewport → reset transforms → read rects/heights → precompute `beginPx`/`endPx` and SVG path lengths) avoids interleaved forced reflows.
- Re-measures on debounced `resize` (ignoring mobile URL-bar height jitter), `document.fonts.ready`, route changes, and coalesced `ordix:relayout` events (e.g., when `--testimonials-outer-height` updates).
- `ScrollTrigger.config({ ignoreMobileResize: true })` (`src/lib/gsap.ts`).
- Elements with `data-recovery-comein="up"` / `"all"` reset `.come-in` both on upward scroll exit and whenever `scrollY <= beginPx` (handling `Home` jumps and EN/LV route switches).

### Two-Stage Pinned Arrow Timeline (`src/components/home/WeOptimizeSection.tsx`, `src/data/svgPaths.ts`)
Pinned via `position: sticky` inside `.we-optimize-body` (`330vh` desktop / `270vh` portrait) and driven by GSAP `ScrollTrigger` with `scrub: true` (no double-smoothing against the scroll engine):

- **Paths:** `viewBox="0 0 560 240"` landscape (`width: 42.3em; bottom: -15em; left: 6em;` EN, `left: 17em` LV), `viewBox="0 0 120 250"` portrait. Stroke `2.2` orange (`#ffa125`), round linecap when drawn, `visibility: hidden` when dash is `0`. Both stage segments join with `0.00°` C¹ continuity (`(108, 200)` desktop, `(10, 70)` portrait).
- **Arrowheads:** Dual-wing paths radiating outward from each tip vertex so wings never appear detached mid-draw.
- **Stage progression (`p ∈ [0, 1]`):**
  - `0.00 → 0.22`: Stage 1 draws left from `"WORKS"` to `"No need to change carriers."` (left list reveals at `p = 0.06`, `--start-delay: 0s`).
  - `0.22 → 0.26`: Left V arrowhead blooms outward pointing at left-side content.
  - `0.26 → 0.48`: **Complete stop** holding on left-side content (`right` list stays hidden).
  - `0.48 → 0.51`: Left arrowhead wings smoothly tuck back into the join tip.
  - `0.51 → 0.80`: Stage 2 resumes from the exact stop tip across into Ordix's tilted double-loop spiral and final swoop (right list reveals at `p = 0.58`, `--start-delay: 0.05s`).
  - `0.80 → 0.85`: Right V arrowhead blooms outward pointing into `"( Packaging efficiency )"` / `"( Pallet optimization )"`.
  - `0.85 → 1.00`: Full arrow and both lists hold steady before unpinning into *How It Works*.

---

## 7. Localization (`src/data/translations.ts`, `src/lib/router.ts`)

- Supports **English (`en`, `/`)** and **Latvian (`lv`, `/lv/`)**, synced to `<html lang>` and `body.en` / `body.lv`.
- Key language-specific layout adjustments exist in `ordix.css` and `overrides.css` (e.g., `body.lv` shifts `.we-opt-path` / `.we-opt-path-arrow` to `left: 17em` to clear the wider 4-line Latvian heading `"DARBOJAS"`, and adjusts heading sizes/line-heights across *How It Works*, *Who It's For*, and *Why Not Internally?*).

---

## 8. Accessibility & Performance Standards

### Accessibility (`src/styles/overrides.css`, components)
- Visible `:focus-visible` outlines: `2px solid var(--orange)` globally; `2px solid var(--brown-bg)` on `.audit-input`.
- Semantic `<button type="button">` for footer `Cookie settings` (`.gdpr_settings`), `aria-expanded` / `aria-controls` on `#nlMenuBtn`, `aria-hidden` on decorative SVGs/tickers/dropdown when closed, `role="dialog"` / `aria-modal="true"` on `#cookieBanner`, and `Escape` key handler closing the navbar menu.

### Performance Conventions
- **Media gating:** Below-the-fold videos use `preload="metadata"` or `preload="none"` (upgrading to `auto` within `1200px` for `prefooter4.webm`), omit `.magic-preload` so they never stall initial loading, and pause via `IntersectionObserver` when scrolled off-screen.
- **Lazy portraits:** `TestimonialsSection` renders native SVG `<image>` (avoiding `<foreignObject>` CPU mask re-rasterization) and loads `member_1..4.jpg` (~4.8 MB) only within `1000px` of `#testimonials`.
- **Ambient animation pausing:** `.is-offscreen .yoga` and `.is-offscreen .mp-hero-scroll-track` set `animation-play-state: paused` when scrolled out of view (`HeroSection` observes non-sticky `.mp-hero-placeholder`).
- **Compositor hygiene:** Redundant micro-filter removed on `.wndii-block video`; `backface-visibility: hidden` applied to sticky panels `.mp-hero-body` and `.we-optimize`.
- **Cleanup:** All GSAP contexts/tweens, `IntersectionObserver`s, `ResizeObserver`s, `requestAnimationFrame` loops, event listeners, and navigation timeouts are cleaned up on unmount.

---

## 9. Related Documentation

Detailed reverse-engineering inventories from the reference site live alongside this file:
- `ordix-section-inventory.md`
- `ordix-animation-inventory.md`
- `ordix-interaction-inventory.md`
- `ordix-responsive-inventory.md`
- `ordix-asset-inventory.md`
- `ordix-page-inventory.md`
- `ordix-technology-inventory.md`
- `ordix-inspection-gaps.md`
