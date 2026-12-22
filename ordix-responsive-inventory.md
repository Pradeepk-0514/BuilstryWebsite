# Ordix.org — Responsive & Viewport Inventory

**Inspection Scope:** Live viewport tests at `1920×1080` (Wide Desktop), `1440×900` (Standard Desktop), `1024×768` (Landscape Tablet), and `390×844` (Mobile Portrait), plus complete extraction of all 25 unique `@media` rules in `style.css?v=11`.

---

## 1. Fluid Scaling & Grid Architecture

Ordix.org does **not** use fixed pixel breakpoints for layout sizing. Instead, it combines **orientation-based** and **aspect-ratio-based** `@media` queries with `vw`-driven root typography and an 8-column (landscape) / 7-column (portrait) fluid CSS grid:

| Mode | `:root` `--font-size` | `--content-margins` | `--grid-col-gap` | Grid Columns |
| :--- | :--- | :--- | :--- | :--- |
| **Landscape (Default)** | `1.25vw` (`18px` @ `1440px`, `24px` @ `1920px`, `12.8px` @ `1024px`) | `0.781vw` | `0.546vw` | `8` columns (`--w-x1` .. `--w-x8`) |
| **Portrait (`@media (orientation: portrait)`)** | `3.5vw` (`13.65px` @ `390px`) | `2.4vw` | `1.1vw` | `7` columns |

---

## 2. Observed Viewport Measurements

| Viewport | `scrollWidth` | `scrollHeight` (EN Home) | Root `font-size` | Navbar Width | Key Layout & Visual Observations |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`1920×1080` (Wide)** | `1920px` (0px overflow) | `26,992px` | `24px` | `939.75px` | Identical 8-column proportions scaled up via `1.25vw`; hero headline, serif subheading, CTA, and `SCROLL` ticker scale cleanly. |
| **`1440×900` (Desktop)** | `1440px` (0px overflow) | `21,097–21,398px` | `18px` | `705px` (closed) / `1061px` (open) | Reference design viewport; sticky stacks, 5-card fanned "Who It's For" horizontal spread, 4-column footer grid, full cursor & hover effects active. |
| **`1024×768` (Tablet Landscape)** | `1024px` (0px overflow) | `17,051px` | `12.8px` | `501.2px` | Aspect ratio `4:3` triggers `@media (max-aspect-ratio: 4/3) and (orientation: landscape)` (`.mp-hero-media` `translate3d(0,-50%,0)`, `.mp-hero-text-block` `padding-top: 2em`). |
| **`390×844` (Mobile Portrait)** | **`450px` (`60px` horizontal overflow!)** | `17,744px` | `13.65px` | `157px` (closed) / `386.25px` (open) | Portrait layout reorders hero vertically: character media (`390×582px`) at top (`order: 1`), `REQUEST AN AUDIT` pill overlapping left edge (`translate(0,-120%)`), headline & serif sub below (`order: 2/3`), `SCROLL` ticker moved to bottom-right. |

---

## 3. All 25 CSS Media Queries Observed in `style.css?v=11`

### Orientation & Pointer Queries
- `@media (orientation: landscape)`
- `@media (orientation: portrait)`
- `@media (pointer: fine)` — Enables hover states (`.mpf-footer-cta:hover`, squiggle link hovers `oe`, etc.).
- `@media (hover: none) and (pointer: coarse)` — Touch devices; suppresses desktop hover animations & custom cursor.

### Width Breakpoints
- `@media (min-width: 550px)`
- `@media (orientation: portrait) and (min-width: 550px)`
- `@media (orientation: portrait) and (min-width: 600px)`
- `@media (min-width: 1300px)`
- `@media (min-width: 1600px)`
- `@media (min-width: 1800px)`

### Aspect-Ratio Breakpoints (Fine-Tuning Hero, HIW Cards, & Section Proportions)
- `@media (max-aspect-ratio: 1000/610) and (orientation: landscape)`
- `@media (max-aspect-ratio: 1036/560) and (orientation: landscape)`
- `@media (max-aspect-ratio: 4/3) and (orientation: landscape)`
- `@media (min-aspect-ratio: 16/12) and (orientation: landscape)`
- `@media (min-aspect-ratio: 16/8) and (orientation: landscape)`
- `@media (min-aspect-ratio: 1000/420) and (orientation: landscape)`
- `@media (min-aspect-ratio: 1036/460) and (orientation: landscape)`
- `@media (min-aspect-ratio: 1220/520) and (orientation: landscape)`
- `@media (min-aspect-ratio: 1494/620) and (orientation: landscape)`
- `@media (max-aspect-ratio: 366/517) and (orientation: portrait)`
- `@media (max-aspect-ratio: 415/590) and (orientation: portrait)`
- `@media (max-aspect-ratio: 650/1100) and (orientation: portrait)`
- `@media (max-aspect-ratio: 665/1139) and (orientation: portrait)`
- `@media (min-aspect-ratio: 650/980) and (orientation: portrait)`

---

## 4. Key Responsive Behavioral Differences (Desktop vs. Mobile Portrait)

1. **Navbar (`#nlNavbar`):**
   - Desktop: Closed width `~705px` (`--w-x4`), open width `1061px` (`--w-x6`), dropdown opens in `750ms` + `1300ms` elastic height.
   - Mobile (`orientation: portrait`): Full-width open (`386.25px` at `390px` viewport), `1820ms` height animation, items `980ms`, `TRAVEL_VW` multiplied `3×` for vertical dropdown travel.
2. **Hero Video Pause Point (`se` in `common.js`):**
   - Landscape: Plays `#hero-video` past frame `60` (`~2.5s`) to `ended`, then fades `.mp-hero-img` to `opacity: 1`.
   - Portrait: Pauses `#hero-video` early at frame `41` (`~1.71s`), reveals `.mp-hero-img` and `.hero-optimization-word-ready` immediately.
3. **Section Corner Morphing (`data-portrait="false"`):**
   - `.we-optimize`, `.we-optimize-2`, `.testimonials-outer`, `.testimonials-outer-2`, and `.mp-footer` disable their `border-radius` & `scale3d(0.98)` scroll morphing in portrait mode (`!tt[t][lt]` resets `style.cssText = ""`).
4. **How It Works Cards (`--hiw-card-height`):**
   - Desktop: `--w-x3` (`527px` at `1440px`) centered vertically (`--hiw-card-top`), sticky right column alongside left-column heading/copy.
   - Mobile Portrait: Stacks beneath `HOW IT WORKS` heading & copy; card height switches to `--w-x6` / `--w-x7` (`371×371px` at `390px`) anchored near bottom (`--hiw-card-top: calc(100vh - cardH - margins)`), with orange `.hiw-fader` brushstrokes painting directly over the previous card as the next card rises.
5. **Custom Smooth Scroll (`mt`) & Cursor (`Jt`):**
   - Mobile (`l === true`): `at = 2` (vs `20`), `touchAcceleration = 4.5` with axis-lock threshold `6px`. Custom cursor & `.table-with-hint` hover bindings are suppressed on touch/mobile (`l || t.initAll()`).
6. **Footer Grid (`.mp-footer-grid`):**
   - Desktop: Multi-column layout (`Ordix` + `Request an audit` top row, `Contacts` / `Company details` / `Social networks` / `Cookies` below).
   - Mobile: Single-column vertical stack (`1029px` tall).
7. **Horizontal Overflow Defect on Mobile:**
   - Measured `scrollWidth: 450px` on a `390px` viewport (`+60px` overflow), likely caused by rotated/off-canvas `.prlx` containers or `.wif-cards` not clipped at `html`/`body`.
