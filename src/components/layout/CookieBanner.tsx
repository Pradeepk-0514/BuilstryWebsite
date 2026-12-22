import { useEffect, useState } from "react";
import { SITE_COPY } from "../../data/translations";
import { buildRoute } from "../../lib/router";
import type { CookieConsentState, Lang } from "../../types/site";

interface CookieBannerProps {
  lang: Lang;
  externalOpenSignal: number;
  onNavigate: (href: string) => void;
}

const STORAGE_KEY = "cookieConsent";

function loadConsent(): CookieConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CookieConsentState) : null;
  } catch {
    return null;
  }
}

function saveConsent(state: CookieConsentState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
  if (!state.statistics) {
    const cookies = document.cookie.split(";");
    for (const c of cookies) {
      const name = c.split("=")[0].trim();
      if (/^_ga/.test(name) || /^GA1\./.test(name)) {
        document.cookie = `${name}=; Max-Age=0; path=/`;
      }
    }
  }
}

export function CookieBanner({ lang, externalOpenSignal, onNavigate }: CookieBannerProps) {
  const copy = SITE_COPY[lang].cookiesModal;
  const policyHref = buildRoute("cookies", lang);

  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [openInfo, setOpenInfo] = useState<Record<string, boolean>>({});
  const [toggles, setToggles] = useState({
    statistics: false,
    marketing: false,
    functional: false,
  });

  useEffect(() => {
    const existing = loadConsent();
    if (existing) {
      setToggles({
        statistics: !!existing.statistics,
        marketing: !!existing.marketing,
        functional: !!existing.functional,
      });
      return;
    }
    const isMobile = /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
      navigator.userAgent
    );
    const delay = isMobile ? 7000 : 5900;
    const t1 = window.setTimeout(() => {
      setMounted(true);
      setExpanded(false);
      window.setTimeout(() => setActive(true), 20);
    }, delay);
    return () => window.clearTimeout(t1);
  }, []);

  useEffect(() => {
    if (externalOpenSignal === 0) return;
    const existing = loadConsent();
    if (existing) {
      setToggles({
        statistics: !!existing.statistics,
        marketing: !!existing.marketing,
        functional: !!existing.functional,
      });
    }
    setMounted(true);
    setExpanded(true);
    const t = window.setTimeout(() => setActive(true), 20);
    return () => window.clearTimeout(t);
  }, [externalOpenSignal]);

  const dismissWith = (state: CookieConsentState) => {
    saveConsent(state);
    setToggles({
      statistics: state.statistics,
      marketing: state.marketing,
      functional: state.functional,
    });
    setActive(false);
    window.setTimeout(() => setMounted(false), 1000);
  };

  const handleAcceptAll = () =>
    dismissWith({ necessary: true, statistics: true, marketing: true, functional: true });

  const handleDenyAll = () =>
    dismissWith({ necessary: true, statistics: false, marketing: false, functional: false });

  const handleSave = () =>
    dismissWith({
      necessary: true,
      statistics: toggles.statistics,
      marketing: toggles.marketing,
      functional: toggles.functional,
    });

  return (
    <div
      className={`cookie-banner-container ${mounted ? "" : "c-b-hidden"}`.trim()}
      style={{
        display: mounted ? undefined : "none",
        pointerEvents: active ? "auto" : "none",
      }}
    >
      <div className={`cookies-banner-bg ${active ? "" : "cookies-banner-hidden"}`.trim()} />
      <div
        className={`c-b ${expanded ? "c-b-expanded-mode" : "c-b-collapsed-mode"} c-b-align-center ${active ? "c-b-active" : ""}`.trim()}
        id="cookieBanner"
        role="dialog"
        aria-modal="true"
        aria-label={expanded ? copy.expandedTitle : copy.collapsedTitle}
      >
        <div className="c-b-body">
          <div className="c-b-collapsed">
            <div className="cookie-text">
              <h3>{copy.collapsedTitle}</h3>
              {copy.collapsedTextPrefix}
              <a
                className="cursor-pointer magic-link"
                href={policyHref}
                data-title={copy.policyLinkText}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(policyHref);
                }}
              >
                {copy.policyLinkText}
              </a>
            </div>
            <div className="c-b-button-row">
              <button
                type="button"
                className="c-b-btn c-b-btn-deny cursor-pointer"
                id="CBDenyAllBtn"
                onClick={handleDenyAll}
              >
                {copy.deny}
              </button>
              <button
                type="button"
                className="c-b-btn c-b-btn-adjust cursor-pointer"
                id="CBAdjustBtn"
                onClick={() => setExpanded(true)}
              >
                {copy.settings}
              </button>
              <button
                type="button"
                className="c-b-btn _c-b-btn-accept cursor-pointer"
                id="CBAcceptAllBtn"
                onClick={handleAcceptAll}
              >
                {copy.accept}
              </button>
            </div>
          </div>

          <div className="c-b-expanded">
            <div className="c-b-section">
              <h3>{copy.expandedTitle}</h3>
              <p>
                {copy.expandedTextPrefix}
                <a
                  className="cursor-pointer magic-link"
                  href={policyHref}
                  data-title={copy.policyLinkText}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(policyHref);
                  }}
                >
                  {copy.policyLinkText}
                </a>
              </p>
            </div>

            <div className="c-b-section">
              {copy.categories.map((cat) => {
                const isNecessary = cat.id === "necessary";
                const isInfoOpen = !!openInfo[cat.id];
                const checked = cat.id === "necessary" ? true : toggles[cat.id];
                return (
                  <div key={cat.id}>
                    <div
                      className="cookie-option cursor-pointer"
                      data-category={cat.id}
                      onClick={(e) => {
                        const tgt = e.target as HTMLElement;
                        if (tgt.tagName.toLowerCase() === "input" || tgt.closest(".c-b-toggle")) {
                          return;
                        }
                        setOpenInfo((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }));
                      }}
                    >
                      <span className="c-b-toggle-icon" id={`icon-${cat.id}`}>
                        {isInfoOpen ? "−" : "+"}
                      </span>
                      <span className="c-b-switch-label">{cat.label}</span>
                      <label className="c-b-toggle">
                        <input
                          type="checkbox"
                          id={
                            cat.id === "statistics"
                              ? "statToggle"
                              : cat.id === "marketing"
                                ? "marketingToggle"
                                : cat.id === "functional"
                                  ? "functionalToggle"
                                  : undefined
                          }
                          checked={checked}
                          disabled={isNecessary}
                          onChange={(e) => {
                            if (isNecessary) return;
                            const val = e.target.checked;
                            setToggles((prev) => ({ ...prev, [cat.id]: val }));
                          }}
                        />
                        <span className="c-b-slider" />
                      </label>
                    </div>
                    <p
                      className={`c-b-info-text ${isInfoOpen ? "" : "c-b-hidden"}`.trim()}
                      id={`info-${cat.id}`}
                    >
                      {cat.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="c-b-button-row">
              <button
                type="button"
                className="c-b-btn cursor-pointer"
                id="CBAcceptAllExpandedBtn"
                onClick={handleAcceptAll}
              >
                {copy.allowAll}
              </button>
              <button
                type="button"
                className="c-b-btn c-b-btn-deny cursor-pointer"
                id="CBDenyAllExpandedBtn"
                onClick={handleDenyAll}
              >
                {copy.denyAll}
              </button>
              <button
                type="button"
                className="c-b-btn c-b-btn-accept cursor-pointer"
                id="CBSaveSettingsBtn"
                onClick={handleSave}
              >
                {copy.save}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
