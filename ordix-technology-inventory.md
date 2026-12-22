# Ordix.org — Technology Stack & Infrastructure Inventory

**Inspection Method:** HTTP response headers, `<head>` / `<body>` script & link inspection, global JS namespace checks, `robots.txt`, `sitemap.xml`, `manifest.json`, and runtime network trace.

---

## 1. Hosting, CDN & Backend Stack

| Layer | Observed Technology | Evidence |
| :--- | :--- | :--- |
| **CDN / Edge Proxy** | **Cloudflare** | `server: cloudflare` on HTML, CSS, JS, images, and videos; `robots.txt` includes `# BEGIN Cloudflare Managed content`; Cloudflare RUM beacon (`https://ordix.org/cdn-cgi/rum?`, `204`). |
| **Server Runtime / Routing** | **PHP** (Custom lightweight template / PJAX router) | PJAX partial fetches hit `/index.php?ajaxRequest=true&url=...`; form handler posts to `/ajax_contact_form.php`; dynamic inline server timestamp `let serverDate = new Date('2026-12-18T15:56:27');`. |
| **CMS / Framework** | **None detected (Custom Bespoke Build)** | No WordPress, Webflow, Next.js, Nuxt, Astro, React, Vue, or jQuery globals (`window.jQuery` / `window.$` is actually a function named `$` defined in `common.js` for preloader progress!). |

---

## 2. Frontend Libraries & Custom Engines

| Dependency | Version / Source | Purpose |
| :--- | :--- | :--- |
| **Anime.js** | `4.4.1` (`https://cdnjs.cloudflare.com/ajax/libs/animejs/4.4.1/anime.umd.min.js`) | Primary imperative animation engine (`anime.animate`, `anime.stagger`, `anime.round`, `anime.remove`) for navbar, loader waves, table/footer line draws, text scramble counter. |
| **Swiper** | `11.x` (`https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js` & `.min.css`) | Horizontal free-mode drag carousel for `.testimonials-container`. |
| **Snap.svg** | Local `/js/snap.svg-min.js` | Cubic-Bezier SVG path morphing (`Snap.path.toCubic`) for the 3-layer preloader wave wipe (`k` class). |
| **bezier-easing** | Local `/js/bezier-easing.min.js` | Custom Bezier timing curve utility loaded before `common.js`. |
| **Custom Core Runtime** | Local `/js/common.js?v=16` (`83,468` bytes minified) | Houses custom smooth-scroll physics (`mt`), `.prlx` scroll-choreography engine (`ut`/`pt`/`gt`/`bt`), PJAX router (`N`/`z`/`Q`), navbar morph (`te`), SVG mask brush reveal (`ae`), SVG stroke painter (`ne`), squiggle underlines (`oe`), line/word/char splitters (`w`/`S`/`E`), ASCII scramble (`f`), canvas pixelation (`b`), custom cursor (`Jt`), cookie consent manager (`B`), and form validator (`Ft`/`Nt`). |
| **Custom Stylesheet** | Local `/css/style.css?v=11` (`105,930` bytes minified, `858` CSS rules) | Complete fluid `vw`/aspect-ratio grid, CSS `linear()` springs, `@keyframes`, and responsive layouts. |

---

## 3. Analytics, Consent & Metadata Integrations

| Service / Spec | Configuration Observed |
| :--- | :--- |
| **Google Analytics 4 (GA4) + Consent Mode v2** | Tag `G-J8H7D3NDJ1` via `gtag.js`. Initializes `gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 })` with `anonymize_ip: true`. Updated live by `B.updateGoogleConsent()` and strips `_ga`/`GA1.*` cookies when denied. |
| **Cloudflare Web Analytics** | `https://static.cloudflareinsights.com/beacon.min.js/...` (`type="module"`, `data-cf-beacon` token `4f785965c7d744f4a9386d6cb17b84e2`). |
| **Google Fonts** | `Instrument Serif` (400) & `Poppins` (700, 800) with `preconnect` hints to `fonts.googleapis.com` and `fonts.gstatic.com`. |
| **SEO & PWA** | OpenGraph (`og:image`, `og:video`), `hreflang` (`en`, `lv`, `x-default`), `sitemap.xml`, `manifest.json` (`display: "fullscreen"`, `theme_color: "#ffa125"`). |
| **Unused / Stubbed Integrations in Code** | Inline script defines `office_coord = [56.9490714, 24.1280162]` (Riga, Latvia); `common.js` references `initializeMap()`, `window.banAnalytics`, and `window.banSentryEnableReplay`, none of which are loaded or active on live pages. |
