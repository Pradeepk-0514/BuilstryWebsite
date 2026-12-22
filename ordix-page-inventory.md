# Ordix.org — Page & Route Inventory

**Target URL:** `https://ordix.org/`  
**Audit Date:** 2026-12-18  
**Inspection Method:** Live headless Chromium via Playwright (1440×900, 1920×1080, 1024×768, 390×844), HTTP header checks, `sitemap.xml`, `robots.txt`, and PJAX fetch inspection.

---

## 1. Routing & Localization Architecture

Ordix.org operates as a **bilingual (English / Latvian) server-rendered PHP site enhanced with a custom client-side PJAX router** (`common.js?v=16`).

- **Canonical English Root:** `https://ordix.org/` (`hreflang="en"`, `hreflang="x-default"`).
- **Alias English Route:** `https://ordix.org/en/` (returns `200 OK`, identical HTML/EN copy, **not** listed in `sitemap.xml`).
- **Latvian Root:** `https://ordix.org/lv/` (`hreflang="lv"`).
- **Subpage Pattern:**
  - EN: `/<slug>/`
  - LV: `/lv/<slug>/`
- **PJAX Content Endpoint:** Clicking `.magic-link` anchors fetches partial HTML via `GET /index.php?ajaxRequest=true&url=<path>` and swaps `#siteContent` without full page reload, framed by a 3-layer SVG wave preloader.
- **Language Redirect Behavior Observed:**
  - Initial default Playwright request to `https://ordix.org/` returned `302` → `https://ordix.org/lv/`.
  - Request with `Accept-Language: en-US,en;q=0.9` on a later context returned `200` at `https://ordix.org/` (`lang="en"`), while another run with `Accept-Language: en-US,en;q=0.9` redirected `302` → `/lv/`. (Exact server-side geo/header/cookie precedence is inside `index.php` and cannot be verified black-box; see `ordix-inspection-gaps.md`.)
  - Clicking the language switcher sets cookie `ordix_lang` (`""` for EN, `"lv"` for LV, 365-day expiry, `path=/`) and performs a hard navigation (`window.location.href`).
  - **Live Defect Observed on `/en/`:** Because `/en/` is not `"/"`, `X("/en/")` in `common.js` returns `"en/"`, rewriting the `LV` switcher `href` to `/lv/en/`, which resolves to `404 – Ordix`.

---

## 2. Complete Page Inventory

| Route | Language | HTTP Status | Page Title | Purpose & Key Elements | Inspection Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | EN | `200` (or `302` → `/lv/` depending on request state) | `Ordix™ — We deliver logistics optimization` | Canonical English homepage; 10-band scrollytelling landing experience | **Inspected (Verified)** |
| `/en/` | EN | `200` | `Ordix™ — We deliver logistics optimization` | Direct English homepage alias (breaks navbar `LV` link to `/lv/en/`) | **Inspected (Verified)** |
| `/lv/` | LV | `200` | `Ordix™ — Mēs nodrošinām loģistikas optimizāciju` | Canonical Latvian homepage; full LV copy & metrics | **Inspected (Verified)** |
| `/contacts/` | EN | `200` | `Contacts` | Contact intro with `/video/contacts.mp4` illustration, email `info@ordix.org`, phone `+371 26816446`, CTA to `/request-an-audit/`, footer | **Inspected (Verified)** |
| `/lv/contacts/` | LV | `200` | `Kontakti` | Latvian Contacts page (`info@ordix.org`, `+371 26816446`, CTA to `/lv/request-an-audit/`) | **Inspected (Verified)** |
| `/request-an-audit/` | EN | `200` | `Request an audit` | Lead capture form (`#formaAudit`) posting to `/ajax_contact_form.php`, success overlay (`.success-message`), footer | **Inspected (Verified)** |
| `/lv/request-an-audit/` | LV | `200` | `Pasūtīt auditu` | Latvian audit request form (`VĀRDS`, `UZVĀRDS`, `E-PASTS`, `TELEFONS`, `UZŅĒMUMA NOSAUKUMS`, `PIEZĪMES`, `NOSŪTĪT PIEPRASĪJUMU`) | **Inspected (Verified)** |
| `/cookies/` | EN | `200` | `Cookies policy` | Full GDPR / Cookies Policy text (`WHAT ARE COOKIES?`, `WHY DO WE USE COOKIES?`, `TYPES OF COOKIES WE USE`, `YOUR RIGHTS TO CONTROL COOKIES`, `CHANGES TO THIS COOKIES POLICY`, `CONTACT US`) + footer | **Inspected (Verified)** |
| `/lv/cookies/` | LV | `200` | `Sīkdatņu informācija` | Latvian Cookies Policy page + footer | **Inspected (Verified)** |
| `/nonexistent-page-404/` | EN | `404` | `404 – Ordix` | Custom 404 error page: minimal navbar (no Menu button), `/video/404.mp4`, `ERROR` heading, `GO HOME` pill CTA | **Inspected (Verified)** |
| `/sitemap.xml` | Meta | `200` | XML Sitemap | Lists 4 canonical URLs (`/`, `/contacts/`, `/request-an-audit/`, `/cookies/`) with `lv`, `en`, `x-default` `xhtml:link` alternates | **Inspected (Verified)** |
| `/robots.txt` | Meta | `200` | Robots & Content Signals | Cloudflare managed AI crawler disallows + `Disallow: /admin/` + `Sitemap: https://ordix.org/sitemap.xml` | **Inspected (Verified)** |
| `/manifest.json` | Meta | `200` | Web App Manifest | `name`, `short_name: "Ordix"`, Android icons (48/192/512), `theme_color: "#ffa125"`, `display: "fullscreen"` | **Inspected (Verified)** |
| `/admin/` | N/A | Not probed | N/A | Listed in `robots.txt` `Disallow: /admin/`; private backend route intentionally not accessed | **Excluded (Private)** |
| `/ajax_contact_form.php` | API | Not submitted | N/A | POST endpoint used by `#formaAudit`; not invoked with live submission to avoid polluting production leads | **Observed in JS Only** |
| `/index.php?ajaxRequest=true&url=*` | API | `200` | Partial HTML | Internal PJAX endpoint observed in network waterfall on page hydration & route transitions | **Observed Live** |

---

## 3. Global Persistent Chrome (Shared Across Standard Pages)

Every standard page (`/`, `/lv/`, `/contacts/`, `/request-an-audit/`, `/cookies/` and LV equivalents) shares:
1. `#mainMenuOverlay` — Legacy/dormant full-screen overlay markup (`invisible`, bound to non-existent `#mainMenuBtn` in `common.js`).
2. `.navi-lang` (`#nlEcho` + `nav#nlNavbar`) — Floating centered pill navbar + expandable dropdown (`#nlDropdown`).
3. `.mainmenu-fader-layout` — Fullscreen dark scrim (`opacity: 0` → `0.56`) behind open dropdown.
4. `.cookie-banner-container` (`#cookieBanner`) — Centered GDPR cookie modal & preferences panel.
5. `#loaderLayout` — Dual-mode preloader (first-visit running character + 3-layer SVG wave wipe for route transitions).
6. `#cursor_containter` — Custom smooth-lerped orange dot / contextual label cursor.
7. `.grid-grid` — Hidden 8-column layout reference grid + `.measure-elem-xyz` (`1vw`/`1vh` probe) + `#scroll_width_catcher_element` (`--scrollbar-width` probe).
8. `.page-layout` → `#pageScroll` → `#siteContent` — Swapped content container.

**404 Page Difference:** `/nonexistent-page-404/` renders a standalone template without `#mainMenuBtn`, `#nlDropdown`, `#loaderLayout`, `#cursor_containter`, `#cookieBanner`, or `.mp-footer`.
