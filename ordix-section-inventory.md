# Ordix.org — Section-by-Section Visual & DOM Inventory

**Reference Viewport:** `1440×900` Desktop (`--font-size: 1.25vw` = `18px`, `--content-margins: 0.781vw` = `11.25px`, `--grid-col-gap: 0.546vw` = `7.86px`, 8-column grid).  
**Total Homepage `scrollHeight`:** `21,097px`–`21,398px` (EN) / `21,768px` (LV) at `1440×900`.

---

## 1. Design Tokens & Color Palette (from `:root` & Computed Styles)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--pastel` | `#ede8e6` (`rgb(237, 232, 230)`) | Primary light warm-stone page background & inverted light text |
| `--brown` | `#47220e` (`rgb(71, 34, 14)`) | Primary display typography, body text, borders, button text |
| `--brown-bg` | `#3b1a14` (`rgb(59, 26, 20)`) | Dark chocolate section backgrounds (`we-optimize`, `testimonials`, `mp-footer`, open navbar, buttons) |
| `--orange` | `#ffa125` (`rgb(255, 161, 37)`) | Brand accent, dark-section display headings, cursor dot, SVG wave/brush reveals, testimonial cards |
| `--white` | `#FFF` | Navbar closed pill, challenge cards, Who It's For cards, audit form inputs |
| `--black` | `#000` | Base fallback |
| `--grey` | `#d9d9d9` | Subtle UI accent |

**Typography:**
- **Display / UI / Body Bold:** `'Poppins', sans-serif` (weights loaded: `700`, `800`; body fallback `400` inherits). Headlines use `800` uppercase with tight tracking (`-0.06em`, e.g., Hero H1 `89.1px`, `line-height: 78.4px`, `letter-spacing: -5.346px`).
- **Editorial Serif Accent:** `'Instrument Serif', serif` (weight `400`), used for hero subheading, card titles, "No need to..." lines, "Why not do it internally?" header/conclusion, testimonial names/roles, and footer section titles.

---

## 2. Homepage Section Inventory (`/`, `/en/`, `/lv/`)

| # | Section / Band | Selector(s) | Desktop Bounds (`1440×900`) | Visual & DOM Structure | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **Floating Pill Navbar** | `.navi-lang` → `nav#nlNavbar` + `#nlEcho` + `#nlDropdown` | `top: 7px`, closed `w: 705px` (`--w-x4` natural) / intro `170px` (`--w-x1`), open `w: 1061px` (`--w-x6`), `h: 56px`, `border-radius: 28.8px` (`1.6em`) | Fixed centered white pill (`z-index` floating above page). Left: `#nlMenuBtn` (`MENU`/`CLOSE`) + `.nl-lang-wrap` (`LV` / `EN`). Center: `#head_logo` SVG `94×28` + `.logo-video-hover`. Right: `.nl-audit-btn` (`REQUEST AN AUDIT`). Dropdown `#nlDropdown` holds 6 `.nl-nav-list` links with SVG `.squiggle` underlines. | **Inspected (Verified)** |
| **02** | **Hero Section** | `.section-prlx.mainpage-hero` → `.mp-hero-placeholder` + `.mp-hero-body` → `.mp-hero-inner` | `top: 0`, pinned via `.mp-hero-body` (`100vh` sticky over `.mp-hero-placeholder`), overall `.mainpage-hero` spans `h: 11,728px` | Left column: `h1.mp-hero-heading` (`WE DELIVER LOGISTICS OPTIMIZATION`, `89.1px` Poppins 800), `.mp-hero-sub` (`Where hidden costs become visible savings`, Instrument Serif), `.mp-hero-btn` → `a.mp-hero-cta` (`REQUEST AN AUDIT` dark brown pill). Right column: `#hero-video` (`/video/hero2-hi.webm`, `658×802`) fading seamlessly into static `img.mp-hero-img` (`/img/hero-img.avif`, `1755×2139` nat → `658×802`). Bottom-left: `.mp-hero-scroll` vertical infinite ticker (`SCROLL — SCROLL —`). | **Inspected (Verified)** |
| **03** | **Hero-to-Challenges Transition & Header** | `.mp-hero-fader` (×2 SVG path-paint layers) + `.sub-section.section-pastel_` + `.mss-header` | `y ≈ 900–1600px`; `.mss-header` `w: 1061px`, `h: 513px`, `position: sticky`, `padding-top: 360px` | Two orange SVG stroke-expansion layers (`min-stroke: 10`, `max-stroke: 210`) wipe diagonally across viewport on scroll. Sticky header reveals `LOGISTICS COSTS ARE RISING` (Poppins 800) + `But you don't clearly see where the losses occur` (Instrument Serif). | **Inspected (Verified)** |
| **04** | **Logistics Challenges (5 Sticky Cards)** | `.mss-1`..`.mss-5` trackers + `.prlx.mss-card` + `.mss-card-wrap` + `.mss-card-hover` | Sticky stack `y ≈ 1800–6422px`; each card `w: 499px`, `h: 630px` | Five white rounded cards slide up into center and un-tilt on scroll (`+15°`, `-10°`, `+15°`, `-20°`, `+20°` → `0°`), separated by `.mss-card-hover` orange SVG brush wipes: (1) *Trucks leave partially empty* (`problem1_2.avif`), (2) *Overpayment for packaging* (`problem2_2.avif`), (3) *Inefficent pallet usage* (`problem3_3.avif`), (4) *Excess printed materials* (`problem4_2.avif`), (5) *Manual, paperbased processes* (`problem5_2.avif`). *(Note: "Inefficent" & "paperbased" spellings exist on live site.)* | **Inspected (Verified)** |
| **05** | **How Can We Help — "We Optimize What Already Works"** | `#how-can-we-help.prlx.we-optimize-body` → `.we-optimize` + `.we-optimize-2` | `top: 7140px` (anchor), dark brown container `#3b1a14` | Full-bleed dark `#3b1a14` band whose top & bottom corners morph `border-radius: 0em` ↔ `5em` and `scale: 0.98` ↔ `1` at scroll entry/exit. Orange Poppins 800 heading `WE OPTIMIZE WHAT ALREADY WORKS` with `/video/guy-pointing.webm` (`360×189`, leaning man) resting atop `ALREADY`, drawn orange SVG path & arrow (`.we-opt-path`, `.we-opt-path-arrow`), 3 Instrument Serif lines (`.no-need`: *No need to change carriers / No complex IT implementation / No disruption to your business*), and 6 parenthesized service items (`.optimize-services`). | **Inspected (Verified)** |
| **06** | **How It Works (4-Step Sticky Stack)** | `.hiw-tracker-1`..`4` + `.hiw-card` (`w: 527px`, `h: 527px`) + `.hiw-fader` | `top: 7572px` through `~11,700px` | Two-column sticky layout on `#ede8e6`: Left column pins `HOW IT WORKS` (Poppins 800) + summary paragraph *(contains live typo `IDENVTIFY`)*. Right column stacks 4 square dark-brown cards (`527×527px`) rotating in (`±20°` → `0°`), each containing a PNG illustration (`how-it-works1..4.png`), orange Instrument Serif title, uppercase description, and index `(01)`–`(04)`: *Analysis*, *Loss identification*, *Optimization plan*, *Implementation*. Between cards, `.hiw-fader` paints an orange SVG brush (`stroke-width: 12`→`100`). | **Inspected (Verified)** |
| **07** | **Who It's For** | `.section-prlx.section-pastel.bb2` → `.who-its-for-section` + `.wif-cards-tracker` + `.wif-cards-track-catcher` | `top: 11,728px`, header `1418×1080`, sticky cards fan out across `y ≈ 12,800–15,300px` | Large spaced display title `WHO IT'S FOR` where each `.wif-letter` bounces in (`letter-comein`), centered two-paragraph uppercase intro, followed by 5 horizontal fanned white cards (`--wif-card-width: 17vw`, ratio `1:1.2822`, `icon1..5.avif`, Instrument Serif title, uppercase body) that spring-pop sequentially as scroll hits `.wif-ctc-1`..`5`: *Cosmetics producers*, *Medicne & Pharmaceutical Companies* *(live typo `Medicne`)*, *Furniture Manufacturers*, *Building Material Suppliers*, *Food Producers*. | **Inspected (Verified)** |
| **08** | **Why Not Do It Internally?** | `.section-prlx.section-pastel.section-internally` | `top: 15,328px`, `1440×1862`, `padding-top: 90px` | Centered Instrument Serif question `So, why not do it internally?`, looping `/video/why-not-do-it.mp4` (`705×451`, overwhelmed man at desk buried in papers), 5 stacked bold uppercase statements (`.wndii-item`: *NO TIME*, *NO OUTSIDE BENCHMARK*, *TOO CLOSE TO THE PROCESS*, *URGENT WORK ALWAYS WINS*, *HIDDEN INEFFICIENCIES STAY HIDDEN*) that fade `opacity: 0.7→1` with scroll-painted orange SVG underlines (`.wndii-underline`), and closing Instrument Serif note *That is why an external perspective often finds savings internal teams miss.* | **Inspected (Verified)** |
| **09** | **Who We Are** | `.sub-section.section-pastel.section-we-are` (`#who-we-are`) | `top: 17,190px`, `1440×998`, `position: sticky` | Asymmetric editorial grid: giant orange `WHO WE ARE` (words animated via `E` splitter + `letter-whoWeAre-comein`), caption `CEO, INETA PELŠE`, sepia duotone portrait (`/img/ineta-photo.png`), scroll-drawn orange loop-arrow SVG (`.wa-path` + `.wa-arrow`), and team bio paragraph *(contains live typo `efficency`)*. | **Inspected (Verified)** |
| **10** | **Testimonials** | `#testimonials.prlx.testimonials-body` → `.testimonials-outer` + `.testimonials-container` (Swiper) | `top: 18,242px`, `1440×1126` | Rounded dark brown `#3b1a14` container (`border-radius: 0em↔5em`, `scale: 0.98↔1`). Orange `WHAT CLIENTS SAY ABOUT WORKING WITH US` behind levitating lotus-pose businessman (`/img/yoga.png`, CSS `levitate` `10s`). Below: horizontal free-mode `Swiper` of 4 orange cards (`395×457px`) for *Marcus Heide* (Kühne AG), *Elena Makinen* (ABC logistics — live typo `first audi`), *Andrei Volkov* (Asstra AT), *Tomáš Brůžek* (LGSM). Hovering reveals halftone portraits (`member_1..4.jpg`) via dynamic SVG `<mask>` brush strokes. | **Inspected (Verified)** |
| **11** | **Prefooter CTA** | `.prefooter-button-body.sub-section.section-pastel` | `top: 19,367px`, `1440×900` | Centered celebratory jumping businessman with orange briefcase (`/video/prefooter4.webm`, `390×702`) triggered on downward scroll, paired with giant `REQUEST AN AUDIT` pill CTA (`.prefooter-cta`) and `.button-guy` (`/img/button-guy.png`). | **Inspected (Verified)** |
| **12** | **Footer** | `.section-prlx.section-brown.mp-footer.prlx` | `top: 20,357px`, `1440×740`, `border-top-left/right-radius: 0→3.5em` | Dark `#3b1a14` rounded-top footer with `.footer-bg` orange SVG brush sweep behind giant orange `Ordix` SVG logo (`mpf-logo`), orange `REQUEST AN AUDIT` CTA pill, 4-column info grid (`Contacts`, `Company details` for *SIA ARC Transport*, `Social networks`, `Cookies`), animated horizontal `.footer-line` rules, copyright `© 2026 ORDIX`, and `MADE BY VAHRUSHEV BRANDING & DESIGN`. Links use `.underlined-link` SVG squiggles. | **Inspected (Verified)** |

---

## 3. Subpage Section Inventories

### A. Contacts (`/contacts/`, `/lv/contacts/`) — `scrollHeight: 1544px`
1. **Shared Navbar** (`.navi-lang`)
2. **Contacts Intro** (`.section-contacts-intro`, `#ede8e6`): Centered looping `/video/contacts.mp4` (businessman at desk with lamp), `h1` `CONTACTS`, email (`info@ordix.org`) & phone (`+371 26816446`) links, `OR YOU CAN:` + `REQUEST AN AUDIT` pill CTA. *(Note: Inline script defines `office_coord = [56.9490714, 24.1280162]` and `common.js` checks `#map_canvas`, but no map element is rendered in DOM.)*
3. **Shared Footer** (`.mp-footer`)

### B. Request an Audit (`/request-an-audit/`, `/lv/request-an-audit/`) — `scrollHeight: 1730px`
1. **Shared Navbar** (`.nl-audit-btn.act` visually dimmed/active)
2. **Audit Form Section** (`.section-r-a-u-intro` → `.audit-form-block`, `#ede8e6`): `h1.audit-form-title` (`REQUEST AN AUDIT`), `#formaAudit` 2-column grid of white pill inputs (`audit_name*`, `audit_surname*`, `audit_email*`, `audit_phone*`, full-width `audit_company`, full-width rounded `audit_notes` textarea, hidden `lang`), centered `#submitForm` (`SEND REQUEST`) pill button. Includes hidden `.success-message` overlay (`YOUR REQUEST HAS BEEN SUCCESSFULLY SENT` / `WE WILL GET IN TOUCH WITH YOU SHORTLY`) with `/img/success.jpg`.
3. **Shared Footer** (`.mp-footer`)

### C. Cookies Policy (`/cookies/`, `/lv/cookies/`)
1. **Shared Navbar**
2. **Cookies Content Section** (`#ede8e6`): `h1` `COOKIES POLICY` followed by 6 `h3` subsections (`font-size: 54px`, `letter-spacing: -3.24px` on `h3`; smaller body headings appear tightly tracked) and explanatory paragraphs/lists.
3. **Shared Footer** (`.mp-footer`)

### D. 404 Error Page (`/nonexistent-page-404/`)
1. **Minimal Navbar** (Language toggle, `Ordix` logo, `Request an audit` CTA — no Menu button)
2. **404 Main** (`main.e404-main`): Left `.e404-img-wrap` with `/video/404.mp4`, right `.e404-content` (`h1` `ERROR`, Instrument Serif description, `GO HOME` pill button).
