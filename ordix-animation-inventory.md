# Ordix.org — Animation & Motion Reverse Engineering Inventory

**Inspection Tools Used:** Live Chromium via Playwright, Chrome DevTools Protocol (`Animation.enable` / `Animation.animationStarted`, 143 events / 50 unique signatures captured), `style.css?v=11` keyframe/transition inspection, and `common.js?v=16` runtime motion analysis.

---

## 1. Motion Architecture & Physics Engine

Ordix.org uses a **hybrid 4-layer motion stack**:
1. **Custom Smooth-Scroll & Parallax Scrubbing Engine (`mt`, `ut`, `pt`, `gt`, `bt` in `common.js`)**:
   - Intercepts `wheel` and `touchmove` (`passive: false`), applies power-curve delta shaping (`Math.pow(absDelta, 0.9) * viewportFactor`, clamped at `0.16 * innerHeight`, accelerated by `1.8×` wheel / `4.5×` touch), and runs a `requestAnimationFrame` lerp (`scrollSpeed = 0.08`, anchor scroll `0.035`).
   - Computes normalized scroll progress `r ∈ [0, 1]` for all 89 `.prlx` / `.section-prlx` elements using `data-begin`, `data-end`, `data-someonesborders`, `data-reverse`, `data-beginfrombottom`, `data-enduptotop`, and `data-mirror`.
   - Applies direct style mutations (`transform`, `clipPath`, `opacity`, `width`, `height`, `borderRadius`, `textShadow`) and toggles `.come-in` class when an element enters its `[begin, end]` scroll window (optionally resetting via `data-recovery-comein="up"`).
2. **Anime.js v4.4.1 (`anime.animate`)**: Drives navbar morphing, SVG wave loader translation, dropdown item stagger, table row background sweeps, horizontal line draws, and modal fader fades.
3. **Snap.svg (`k` class)**: Morphs 3-keyframe cubic Bezier wave paths (`fromCubic` → `midCubic` → `toCubic`) on the page transition preloader.
4. **CSS Keyframes, CSS `linear()` Springs & Transitions**: Drives entrance bounces, button squishes, floating levitation, SVG stroke-dashoffset underlines, and card hover reveals.

---

## 2. Custom Spring & Easing Curves Observed (`:root` + CDP)

| Token / Curve | Exact Value | Used For |
| :--- | :--- | :--- |
| `--ease-spring` | 50-stop `linear(0 0%, ... 1.3034 12.24%, ... 1 100%)` | Hero / element spring bounces |
| `--ease-spring-mini` | 16-stop `linear(0, ... 1.163 20.3%, ... 1)` | Pill CTA squeeze, cookie modal (`1.7s`), testimonial & card hover (`0.6s`, `0.8s`, `2s`) |
| `--ease-spring-hard` | 30-stop `linear(0, ... 1.411 15.9%, ... 1)` | Card squeeze/unbounce (`0.9s`), letter pop-ins (`0.9s`, `1.9s`), Who It's For card pop (`1.4s`), input splash (`0.9s`) |
| `--ease-bounce` | 14-stop `linear(0, 1.422 3.8%, 1.661 5.2%, ... 1)` | Bounce keyframes (`card-unbounce`, `letter-comein`) |
| `--easing-f` | `cubic-bezier(0.51, 0.36, 0.7, 1)` | `letter-spacing` transition (`850ms`) |
| Section Radius/Scale | `cubic-bezier(0.31, 0.88, 0.52, 1)` | `border-top-left/right-radius` (`900ms` / `700ms`), `transform` (`700ms`) |
| Squiggle Draw / Erase | Draw: `cubic-bezier(0.65, 0, 0.35, 1)` (`500ms`) · Erase: `ease-in` (`350ms`) | Nav dropdown links & `.underlined-link` footer links |
| Anime.js Navbar Curves | `outElastic(1, 0.4)`, `outElastic(0.65, 0.6)`, `inOutCubic`, `inOutQuint`, `outQuad`, `inQuart` | `#nlNavbar`, `#nlEcho`, `#nlDropdown`, `.nl-nav-list li` |

---

## 3. Complete Observable Animation Inventory

### A. Preloader & Page Transition Animations

| Animation | Trigger | Target(s) | Engine | Duration / Delay / Easing / Behavior | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **First-Time Loader Character & Bar** | Initial site load (`I === true`) | `#loaderFirstTimeLoad`, `#lmProgressBar`, `#lm-video` (`running-loader.webm`), `#loading_progress2` | JS + `anime.animate` | Progress increments per `.magic-preload` asset (`0%→55%`); at `logoCurrentShift == 45`, `anime.animate` runs bar `→ 0%` over `1000ms` (`delay: 330ms`, `linear`), then slides `#lm-video` `translateX(0 → 75%)` over `400ms` (`linear`) and pauses video; hides `#loaderFirstTimeLoad` at `1800ms`. | **Observed Live** |
| **3-Layer SVG Wave Wipe (Open/Close)** | `.magic-link` route change / `Q("open"|"close")` | `.pbg-3`, `.pbg-2`, `.pbg-1` + `Snap` SVG paths `#preloaderBackground3/2/1` | `Snap.svg` + `anime.animate` | **Open:** `translateX` from `innerWidth + 0.501*innerHeight` to `-0.511*innerHeight`, `1070ms`, `outSine`, staggered `0ms / 90ms / 180ms`; SVG path morphs `1170ms` (`mina.easeout`). **Close:** reverse direction, `1070ms`, `inOutSine`, staggered `0ms / 100ms / 230ms`; SVG morphs backward (`mina.easeinout`). | **Verified in Code + Capture** |
| **Preloader Cursor Pulse** | While `.cursorPreloader` active | `.cursor-circle-regular`, `.cursor-circle-bg`, `#cursorLoadingText` | CSS `@keyframes` (`CDP`) | `cursorPreloaderAnim2`: `opacity` `1 → 0 → 1`, `400ms`, `linear`, `infinite`. | **Observed (CDP)** |

### B. Navigation & Header Animations

| Animation | Trigger | Target(s) | Engine | Duration / Delay / Easing / Behavior | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Navbar Intro Reveal** | `ee.introReveal()` after `dataLoaded` | `#nlNavbar`, `#nlMenuBtn`, `.nl-lang-wrap`, `.nl-audit-btn` | `anime.animate` | Width expands from `--w-x1` (`170px` desktop) / `--w-x3` (mobile) to natural width (`705px`) over `700ms` (`outQuint`); `gridTemplateColumns` restores at `450ms`; buttons fade `opacity: 0→1` over `350ms` (`linear`) at delays `450ms / 475ms / 500ms`. | **Observed Live** |
| **Navbar Menu Open** | Click `#nlMenuBtn` (`ee.open()`) | `#nlNavbar`, `#nlEcho`, `#nlDropdown`, `.nl-nav-list li`, `.mainmenu-fader-layout` | `anime.animate` | Desktop: `#nlEcho` width `→ --w-x6` (`800ms`, `inOutQuint`, `delay: 0`), `#nlNavbar` width & bg `#fff→#3b1a14` (`800ms`, `inOutQuint`, `delay: 19ms`); `#nlEcho` height (`1300ms`, `outElastic(1,0.4)`, `delay: 731ms`); `#nlDropdown` height (`1300ms`, `outElastic(1,0.4)`, `delay: 769ms`); items `opacity: 0→1`, `translateY(-25vw→0)` (`700ms`, `outElastic(0.65,0.6)`, `10ms` stagger from `769ms`); fader `opacity: 0→0.56` (`900ms`, `outQuad`). *(Mobile uses `1820ms` height & `980ms` item duration.)* | **Observed Live** |
| **Navbar Menu Close** | Click Close / outside / anchor | Same targets | `anime.animate` | Items exit `180ms` (`inQuart`); dropdown/echo collapse `500ms` (`inOutCubic`, mobile `600ms`); navbar narrows & colors invert back at `delay: 450ms` (`600ms`, `inOutQuint`); fader `900ms` (`outQuad`). | **Observed Live** |
| **Logo Hover Character Video** | `mouseenter` on `.nl-logo` (when closed) | `.head-logo`, `.logo-video-hover`, `#logo-video` | JS + Video | `.head-logo` sets `opacity: 0`, `.logo-video-hover` positions fixed around logo (`7.4em` × `height = w/1.71111`) and plays `/video/logo-animation.webm` once until `ended`. | **Observed Live** |
| **Nav & Footer Squiggle Underlines** | `mouseenter` / `mouseleave` (`pointer: fine`) | `#nlDropdown a`, `.underlined-link` (`oe` class) | CSS Transition + SVG | Selects non-repeating path from 4 hand-drawn `SQUIGGLE_VARIANTS`, draws `stroke-dashoffset: len → 0` (`500ms`, `cubic-bezier(0.65, 0, 0.35, 1)`); erases `0 → -len` (`350ms`, `ease-in`). | **Observed Live** |

### C. Hero Entrance & Persistent Loop Animations

| Animation | Trigger | Target(s) | Engine | Duration / Delay / Easing / Behavior | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Video → Static Image Handoff** | Page reveal (`se.play()`) | `#hero-video` (`hero2-hi.webm`), `.mp-hero-img`, `.hero-optimization-word` | JS (`timeupdate` at 24fps) | Plays `/video/hero2-hi.webm` from `t=0`. At frame `60` (`~2.5s`, landscape) or frame `41` (`~1.71s` portrait, where video pauses), adds `.hero-optimization-word-ready`. On `ended` (or portrait frame 41), sets `.mp-hero-img` `opacity: 1`. | **Observed Live** |
| **Hero CTA Squeeze & Burst** | Hover / entrance | `.mp-hero-cta`, `.burst-line` | CSS `@keyframes` (`CDP`) | `mp-cta-squeeze`: `900ms`, `var(--ease-spring-mini)`, `scale3d(1,1,1) → (1.15,0.84,1) at 18% → (1,1,1)`. `.burst-line` triggers `line-snake` (`250ms`, `cubic-bezier(0.52,0.28,0.94,0.53)`). | **Observed (CDP)** |
| **Vertical Scroll Ticker** | Continuous loop | `.mp-hero-scroll-track` | CSS `@keyframes` (`CDP`) | `mp-scroll-down`: `translate3d(0, -33.333%, 0) → translate3d(0,0,0)`, `6000ms`, `linear`, `infinite`. | **Observed (CDP)** |

### D. Scroll-Driven & Section Animations (`.prlx` Engine & CSS Triggers)

| Section / Element | Trigger | Property / Class Animated | Observed Parameters | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Hero Wrapper Zoom** | Scroll through `.mp-hero-placeholder` (`begin: 100%`) | `transform: scale3d` | `1,1,1` → `1.05, 1.05, 1` | **Verified in DOM/JS** |
| **Hero → Challenges Brush Wipe** | Scroll through `.mp-hero-placeholder` (`100%` & `110%–120%`) | SVG `stroke-dasharray` + `stroke-width` (`ne`) | 2 `.mp-hero-fader` SVGs: `stroke-width` `10 → 40` / `10 → 210` | **Observed Live** |
| **Challenge Cards (×5)** | Scroll through `.mss-span-1..5` (`begin: 20%`, `end: 0`, `reverse: true`) | `transform: rotate3d(0,0,1, deg)` + `.come-in` | Angles `+15°`, `-10°`, `+15°`, `-20°`, `+20°` flatten to `0°`; `.mss-card-hover` SVG brush wipes `0→1` between cards. | **Observed Live** |
| **We Optimize Dark Band** | Scroll entry (`enduptotop: true`, `end: 70%`) & exit (`beginfrombottom: true`) | `border-radius`, `transform: scale3d` (desktop only, `data-portrait="false"`) | `border-radius: 5em ↔ 0em`, `scale3d(0.98, 0.98, 1) ↔ (1,1,1)` (`700–900ms` CSS transitions observed in CDP: `cubic-bezier(0.31,0.88,0.52,1)`). Inner wraps apply inverse `scale3d(1.0204)` to prevent text scaling. | **Observed (CDP + Visual)** |
| **"No Need" & "Services" Lines** | Scroll into `.no-need` / `.optimize-services` (`begin: 10%`) | `.come-in` CSS `transform` + `opacity` | Staggered line reveal (`delays: 300ms–1000ms`, `opacity 400ms ease-in-out`, `transform 2000ms --ease-spring-mini` observed in CDP) + orange SVG `.we-opt-path` & `.we-opt-path-arrow` stroke draw (`2px`). | **Observed (CDP)** |
| **How It Works Cards (×4)** | Scroll through `.hiw-tracker-1..3` (`end: 0`) & `.hiw-fader-tracker-1..4` (`10%→0%`) | `rotate3d`, `.come-in` (`card-squeeze` / `card-unbounce`), SVG `pathPaint` | Cards rotate `+20°`, `-20°`, `+20°`; `.come-in` triggers `card-squeeze` / `card-unbounce` (`900ms`, `--ease-spring-hard`); `.hiw-fader` paints orange stroke (`12→100`). | **Observed (CDP + Visual)** |
| **Who It's For Letters & Cards** | Scroll (`begin: 50%` on letters; `.wif-card-tracker-1..5` on cards) | `.come-in` on `.wif-letter` & `.wif-ctc-1..5` | Letters bounce via `letter-comein` (`900ms`, `--ease-spring-hard`). Cards 1–5 pop into view with `1400ms` `--ease-spring-hard` staggered delays (`100/200/300/400ms` in CDP). | **Observed (CDP)** |
| **Why Not Internally Items (×5)** | Scroll (`0%→10%` opacity; `10%→40%` underline) | `opacity`, SVG `pathPaint` | Each `.wndii-item-text` fades `0.7 → 1`; `.wndii-underline` draws `2px` orange squiggle (`0→1`). | **Observed Live** |
| **Who We Are** | Scroll into `.who-we-are-h3-tracker` & lines trackers | `letter-whoWeAre-comein`, SVG `pathPaint` | Words/letters animate `1900ms` (`--ease-spring-hard`, staggered `100/150/175ms` in CDP); `.wa-path` & `.wa-arrow` draw `3px` orange loop arrow. | **Observed (CDP + Visual)** |
| **Testimonials Section & Cards** | Scroll + continuous + drag + card hover | `border-radius`/`scale` (`0.98↔1`), `levitate`, Swiper drag, `ae` SVG `<mask>` | `yoga.png` floats via `levitate` (`10s`, `cubic-bezier(0.45,0,0.55,1)`, `infinite`). Cards reveal via `.swiper-wrapper.come-in`. Hovering card tilts/lifts it (`0.6s --ease-spring-mini`) and `ae` animates `<mask>` path (`stroke-width: 1→109/150/170`, `stroke-dasharray: 0→len`) over `600ms` (`easeOutCubic`). | **Observed (CDP + Visual)** |
| **Prefooter Jumping Man** | Scroll down into `.prefooter-guy-tracker` | `video.play()` / reset on scroll up | `#prefooter-guy` (`prefooter4.webm`) plays on downward entry and pauses/resets (`currentTime = 0`) when scrolling back up past `.prefooter-guy`. | **Verified in Code + Visual** |
| **Footer Entrance & Lines** | Scroll into `.mp-footer` (`enduptotop: true`, `end: 70%`) | `border-radius`, `.footer-line` `scaleX`, `.footer-bg` SVG paint | `border-radius: 3.5em ↔ 0em`; `.footer-line` scales `0→1` (`anime.animate`, `1500ms`, `outQuart`, `150ms` stagger); `.footer-bg` orange wave stroke `10→130` (`begin: 10%`, `end: -5%`). | **Observed Live** |

### E. Custom Cursor (`#cursor_containter`)

- **Tracking:** `mousemove` updates target `(clientX - 47, clientY - 46)`; `requestAnimationFrame` (`Jt`) lerps position by `(target - cur) / 4` (`translate3d`).
- **Context States:** `.cursor-accent` (`.cursor-pointer` hover, scales `.cursor-circle-regular` to `0.5`), `.cursor-accent-hi` (`.cursor-pointer-hi`), `.cursor-playbtn` (`.cursor-play`), `.cursor-readbtn` (`.cursor-read`), `.mouse-down` (`mousedown`), `.cursorPreloader` (displays `"Loading..."` during transitions).

### F. Dormant / Unmounted Animations Found in `common.js` (Not Active on Live DOM)
- `.table-with-hint` / `.mpst-subrow` (`Wt`, `zt` floating video cursor) — `0` matching elements in live DOM.
- `[data-texttyping]` (`f` ASCII scramble), `[data-pixelation]` (`b` canvas pixelate), `[data-spriteloadingtracker]` (`T` canvas frame sequences) — classes implemented in `common.js`, `0` active elements observed on live pages.
