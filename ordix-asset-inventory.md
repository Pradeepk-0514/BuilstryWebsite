# Ordix.org — Asset Forensics & Inventory

**Inspection Scope:** All publicly accessible network requests, HTML `<head>` / `<body>` media tags, CSS `url(...)` references, `manifest.json`, and inline SVG components observed during live Playwright sessions.  
**Reuse Policy Note:** All brand illustrations, photography, videos, and custom logos belong to Ordix / SIA ARC Transport (and Vahrushev Branding & Design) and are inventoried for reference only. Do not reuse proprietary media assets without explicit permission.

---

## 1. Video Assets

Alpha-channel character animations ship dual codecs: `.mov` (`video/mp4; codecs="hvc1"` for Safari/iOS/macOS) + `.webm` (VP9/VP8 alpha for Chromium/Firefox).

| Asset URL | Format / Codecs | Observed Resolution | Size (Bytes) | Usage & Placement | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `https://ordix.org/video/running-loader.webm` (+ `.mov`) | `video/webm` / `hvc1` | `700×782` (rendered `457×450`) | `375,345` (`webm`) | First-time preloader running character with briefcase & laptop (`#lm-video`), `autoplay loop muted` | **Observed Live** |
| `https://ordix.org/video/logo-animation.webm` (+ `.mov`) | `video/webm` / `hvc1` | `770×450` (rendered `133×78`) | `312,868` (`webm`) | Navbar `.nl-logo` hover Easter egg (`#logo-video`), plays once on hover | **Observed Live** |
| `https://ordix.org/video/hero2-hi.webm` | `video/webm` | `1170×1426` (rendered `658×802`) | `860,230` | Hero entrance illustration (`#hero-video`, `.magic-preload`), fades into `hero-img.avif` on end / frame 41 portrait | **Observed Live** |
| `https://ordix.org/video/guy-pointing.webm` (+ `.mov`) | `video/webm` / `hvc1` | `1100×578` (rendered `360×189`) | `101,490` (`webm`) | Leaning character over `"ALREADY"` in *We optimize what already works* (`autoplay loop muted`) | **Observed Live** |
| `https://ordix.org/video/why-not-do-it.mp4` | `video/mp4` | `1600×1024` (rendered `705×451`) | `1,022,447` | Overwhelmed worker at desk buried in papers in *So, why not do it internally?* (`autoplay loop muted`, `.magic-preload`) | **Observed Live** |
| `https://ordix.org/video/prefooter4.webm` (+ `.mov`) | `video/webm` / `hvc1` | `929×1672` (rendered `390×702`) | `924,203` (`webm`) | Celebratory jumping character with briefcase above prefooter CTA (`#prefooter-guy`, `.magic-preload`, plays on downward scroll) | **Observed Live** |
| `https://ordix.org/video/contacts.mp4` | `video/mp4` | Rendered centered above H1 | Not size-logged | Worker at desk with lamp on `/contacts/` & `/lv/contacts/` (`autoplay loop muted`, `.magic-preload`) | **Observed Live** |
| `https://ordix.org/video/404.mp4` | `video/mp4` | Rendered left of 404 copy | Not size-logged | Looping character video on 404 error page (`autoplay loop muted`, `.magic-preload`) | **Observed in DOM** |
| `https://ordix.org/video/og-video.mp4` | `video/mp4` | Declared `1920×1080` (`og:video`) | Not fetched | OpenGraph social share video metadata | **Observed in `<meta>`** |

---

## 2. Raster Images & Illustrations

| Asset URL | Format | Natural Size | Rendered Size (`1440×900`) | Size (Bytes) | Usage & Placement | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `https://ordix.org/img/hero-img.avif` | AVIF | `1755×2139` | `658×802` | `43,449` | Static final pose of hero character (`.mp-hero-img`) | **Observed Live** |
| `https://ordix.org/img/problem1_2.avif` | AVIF | `1300×966` | Inside `499×630` card | `37,515` | Challenge 1 illustration (*Trucks leave partially empty*) | **Observed Live** |
| `https://ordix.org/img/problem2_2.avif` | AVIF | `1300×966` | Inside `499×630` card | `28,457` | Challenge 2 illustration (*Overpayment for packaging*) | **Observed Live** |
| `https://ordix.org/img/problem3_3.avif` | AVIF | `1300×966` | Inside `499×630` card | `20,963` | Challenge 3 illustration (*Inefficent pallet usage*) | **Observed Live** |
| `https://ordix.org/img/problem4_2.avif` | AVIF | `1300×966` | Inside `499×630` card | `16,492` | Challenge 4 illustration (*Excess printed materials*) | **Observed Live** |
| `https://ordix.org/img/problem5_2.avif` | AVIF | `1300×966` | Inside `499×630` card | `32,403` | Challenge 5 illustration (*Manual, paperbased processes*) | **Observed Live** |
| `https://ordix.org/img/how-it-works1.png` | PNG | `935×924` | Inside `527×527` card | `31,756` | How It Works Step 01 (*Analysis*) | **Observed Live** |
| `https://ordix.org/img/how-it-works2.png` | PNG | `935×924` | Inside `527×527` card | `18,226` | How It Works Step 02 (*Loss identification*) | **Observed Live** |
| `https://ordix.org/img/how-it-works3.png` | PNG | `935×924` | Inside `527×527` card | `35,899` | How It Works Step 03 (*Optimization plan*) | **Observed Live** |
| `https://ordix.org/img/how-it-works4.png` | PNG | `935×924` | Inside `527×527` card | `18,762` | How It Works Step 04 (*Implementation*) | **Observed Live** |
| `https://ordix.org/img/icon1.avif` | AVIF | Icon | Inside `17vw` card | `6,381` | Who It's For: *Cosmetics producers* (lipstick) | **Observed Live** |
| `https://ordix.org/img/icon2.avif` | AVIF | Icon | Inside `17vw` card | `8,437` | Who It's For: *Medicne & Pharmaceutical* (pill) | **Observed Live** |
| `https://ordix.org/img/icon3.avif` | AVIF | Icon | Inside `17vw` card | `9,109` | Who It's For: *Furniture Manufacturers* (armchair) | **Observed Live** |
| `https://ordix.org/img/icon4.avif` | AVIF | Icon | Inside `17vw` card | `7,781` | Who It's For: *Building Material Suppliers* | **Observed Live** |
| `https://ordix.org/img/icon5.avif` | AVIF | Icon | Inside `17vw` card | `9,159` | Who It's For: *Food Producers* | **Observed Live** |
| `https://ordix.org/img/ineta-photo.png` | PNG | Portrait | Section right column | `308,299` | Sepia portrait of CEO *Ineta Pelše* (*Who we are*) | **Observed Live** |
| `https://ordix.org/img/yoga.png` | PNG | Floating cutout | Centered over heading | `68,919` | Levitating lotus-pose character in *Testimonials* | **Observed Live** |
| `https://ordix.org/img/cat_586/member_1.jpg` | JPEG | Portrait | `395×457` card mask | `1,157,626` | Testimonial #1 portrait (*Marcus Heide*) | **Observed Live** |
| `https://ordix.org/img/cat_586/member_2.jpg` | JPEG | Portrait | `395×457` card mask | `1,223,349` | Testimonial #2 portrait (*Elena Makinen*) | **Observed Live** |
| `https://ordix.org/img/cat_586/member_3.jpg` | JPEG | Portrait | `395×457` card mask | `1,259,950` | Testimonial #3 portrait (*Andrei Volkov*) | **Observed Live** |
| `https://ordix.org/img/cat_586/member_4.jpg` | JPEG | Portrait | `395×457` card mask | `1,256,937` | Testimonial #4 portrait (*Tomáš Brůžek*) | **Observed Live** |
| `https://ordix.org/img/button-guy.png` | PNG | CSS bg | `13em` (portrait) / prefooter | Not size-logged | Character graphic adjacent to prefooter CTA (`.button-guy`) | **Observed in CSS/HTML** |
| `https://ordix.org/img/shader-offset2.webp` | WebP | Texture | Full-section overlay | Not size-logged | Paper/grain shader texture in CSS (`style.css` lines 2483, 3011) | **Observed in CSS** |
| `https://ordix.org/img/success.jpg` | JPEG | Success banner | Audit form overlay | Not size-logged | Background image for `.success-message` on `/request-an-audit/` | **Observed in CSS** |
| `https://ordix.org/img/ordix-logo.jpg` | JPEG | `1200×630` | Meta only | Not fetched | `og:image` / `image_src` social preview | **Observed in `<meta>`** |
| `https://ordix.org/img/businessman.avif` | AVIF | N/A | Commented out | Not fetched | Legacy commented-out image in `section-internally` | **Commented Out in HTML** |
| `https://ordix.org/img/error404.png` | PNG | N/A | Commented out | Not fetched | Legacy commented-out image on 404 page | **Commented Out in HTML** |

---

## 3. SVG Assets, Logos, & Icons

- **Inline SVGs on Homepage:** `55` `<svg>` elements total:
  - Navbar logo wordmark (`#head_logo svg`, `viewBox="0 0 94 28"`, rendered `100×30px`, `fill: currentcolor`).
  - Footer giant logo wordmark (`.mpf-logo svg`).
  - Preloader 3-layer morphing wave SVGs (`#preloaderBackground`, `#preloaderBackground2`, `#preloaderBackground3`, `viewBox="0 0 3000 1000"`).
  - Scroll-painted orange brush wipes: `.mp-hero-fader` (×2), `.mss-card-hover` (×4), `.hiw-fader` (×4), `.footer-bg` (×1).
  - Scroll-drawn line paths & arrows: `.we-opt-path`, `.we-opt-path-arrow`, `.wndii-underline` (×5), `.wa-path`, `.wa-arrow`.
  - Hover squiggle underline SVGs (`.squiggle path` inside `#nlDropdown a` and `.underlined-link`).
  - Testimonial hover `<mask>` + `<foreignObject>` SVGs dynamically generated by `ae` class (cards 2–5, `viewBox="0 0 400 462"`).
- **External SVG & Icon Files:**
  - `/img/ordix-logo.svg` (`94×28`, `.magic-preload`)
  - `/img/error-ico.svg` (`.error-field::after` validation icon)
  - `/img/icons/safari-tab.svg`, `/favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `android-48x48.png`, `android-192x192.png`, `android-512x512.png`.

---

## 4. Font Assets (Google Fonts)

Loaded via `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Poppins:wght@700;800&display=swap">`:
- **Poppins 700** (`pxiByp8kv8JHgFVrLCz7Z1xlFQ.woff2` Latin `7,816 B`; `pxiByp8kv8JHgFVrLCz7Z1JlFc-K.woff2` Latin-ext `5,432 B`)
- **Poppins 800** (`pxiByp8kv8JHgFVrLDD4Z1xlFQ.woff2` Latin `7,824 B`; `pxiByp8kv8JHgFVrLDD4Z1JlFc-K.woff2` Latin-ext `5,492 B`)
- **Instrument Serif 400** (`jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjg.woff2` Latin `21,032 B`; `jizBRFtNs2ka5fXjeivQ4LroWlx-6zsTjmbI.woff2` Latin-ext `11,604 B`)
