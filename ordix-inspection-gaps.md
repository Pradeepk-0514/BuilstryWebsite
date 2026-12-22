# Ordix.org — Inspection Gaps, Unverified Behaviors & Live Defects

This document strictly distinguishes what was directly observed from what remains unavailable or unverified in a black-box audit, and records live defects discovered during Playwright inspection.

---

## 1. Unavailable / Intentionally Unprobed Areas

| Item | Reason Unavailable / Not Tested | Impact on Recreation |
| :--- | :--- | :--- |
| **Server-Side PHP Source (`index.php`, `/ajax_contact_form.php`)** | Private backend code is not accessible in black-box browser inspection. | Client-side PJAX contract (`GET /index.php?ajaxRequest=true&url=<path>`) and form `FormData` `POST` contract (`{ success: boolean, message: string }`) are fully documented; backend email/CRM/redirect logic must be re-implemented cleanly. |
| **Root `/` Redirect Precedence (`302` → `/lv/` vs `200` EN)** | Observed both `302` → `/lv/` (with default headers & one `en-US` run) and `200` EN (with `en-US` header on another run). Exact Cloudflare geo/IP/cookie/Accept-Language rule on origin is server-side. | Recreation should implement explicit deterministic `Accept-Language` + `ordix_lang` cookie routing. |
| **Live Audit Form Submission Success Response** | Intentionally did **not** submit a real lead to `/ajax_contact_form.php` to avoid spamming production contacts. | Client-side validation (`.error-field` / `Nt`), `FormData` fields, and `.success-message.successful` DOM/CSS state were verified; live server JSON response payload was not observed. |
| **Admin Route (`/admin/`)** | Explicitly disallowed in `robots.txt` and excluded per ethical black-box boundaries. | Out of scope. |
| **Google Maps (`#map_canvas` / `initializeMap`) & Sentry/BanAnalytics Hooks** | Referenced in `common.js` / inline script (`office_coord`), plus commented-out placeholder `<script type="text/plain">` tags in HTML, but absent from live `/contacts/` DOM and runtime globals. | Dead/disabled features on current production build. |
| **Unused JS Animation Modules (`Wt`, `zt`, `f`, `b`, `T`)** | Implemented in `common.js` (`.table-with-hint`, `[data-texttyping]`, `[data-pixelation]`, `[data-spriteloadingtracker]`), but `0` DOM elements on live pages use them. | Documented from JS source; not observable in live UI. |

---

## 2. Live Production Bugs & Reliability Observations Found

1. **Cold-Cache Preloader Stall Risk (`U(M)` in `common.js`):**
   - On cold browser cache, `U(M)` attaches `loadeddata` listeners to `.magic-preload` `<video>` elements—including below-the-fold `prefooter4.webm` (`y = 19,659px`). During multiple cold Playwright runs, `prefooter4.webm` stalled at `readyState: 1` (`HAVE_METADATA`) or fired `loadeddata` before listener attachment, preventing `body.classList.add('dataLoaded')` and leaving the preloader overlay stuck at `28%`–`35%` until reload.
   - *Recreation fix:* Bind preload promises with `readyState >= 2` checks, `canplay`/`loadeddata` race protection, and a safety timeout so the preloader never deadlocks.
2. **Broken `LV` Language Switcher on `/en/` Alias (`j()` / `X()` in `common.js`):**
   - Visiting `https://ordix.org/en/` and clicking `LV` navigates to `https://ordix.org/lv/en/`, which returns **HTTP 404 (`404 – Ordix`)**, because `X("/en/")` treats `"en/"` as a page slug and prepends `/lv/`.
3. **Mobile Horizontal Overflow (`390×844`):**
   - `document.documentElement.scrollWidth` measured `450px` on a `390px` viewport (`+60px` overflow).
4. **Accessibility & Keyboard Gaps:**
   - Footer `COOKIE SETTINGS` button (`<a class="gdpr_settings">`) lacks an `href` or `tabindex="0"` / `<button>` semantics, making it unreachable via `Tab`.
   - `#nlNavbar` dropdown has no `Escape` key close handler or focus trap.
   - Audit form inputs suppress focus outlines (`outline: none`) with minimal visual focus distinction.
5. **Minor Live Copy Typos Observed:**
   - `"Inefficent pallet usage"` (`Inefficent`)
   - `"Manual, paperbased processes"` (`paperbased`)
   - `"THEN WE IDENVTIFY INEFFICIENCIES..."` (`IDENVTIFY`)
   - `"Medicne & Pharmaceutical Companies"` (`Medicne`)
   - `"measurable efficency"` (`efficency`)
   - `"in the first audi"` (`audi`)
6. **Live Visual Overlap on `/cookies/` Subheadings:**
   - `letter-spacing: -0.06em` combined with `word-spacing`/font metrics on smaller `Cookies Policy` subheadings causes words to visually touch (e.g., `YOURRIGHTSTOCONTROLCOOKIES`).
