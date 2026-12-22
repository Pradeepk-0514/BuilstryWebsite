import { ORDIX_ASSETS } from "../../assets/assets";
import { HERO_FADER_1_DESKTOP, HERO_FADER_2_PORTRAIT, SQUIGGLE_VARIANTS } from "../../data/svgPaths";
import { SITE_COPY } from "../../data/translations";
import { buildRoute } from "../../lib/router";
import type { Lang, PageKind } from "../../types/site";
import { AuditButton } from "../common/AuditButton";
import { OrdixLogoSvg } from "../common/OrdixLogoSvg";
import { SquiggleLink } from "../common/SquiggleLink";
import { useCallback, useLayoutEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";

interface FooterProps {
  lang: Lang;
  currentPage: PageKind;
  onNavigate: (href: string) => void;
  onOpenCookieSettings: () => void;
}

export function Footer({ lang, currentPage, onNavigate, onOpenCookieSettings }: FooterProps) {
  const copy = SITE_COPY[lang].footer;
  const homeHref = buildRoute("home", lang);
  const auditHref = buildRoute("audit", lang);
  const cookiesHref = buildRoute("cookies", lang);

  const footerRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const endZoneRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const splitTopRef = useRef<HTMLDivElement | null>(null);
  const brandLockupRef = useRef<HTMLDivElement | null>(null);
  const btnSquiggleRef = useRef<SVGPathElement | null>(null);
  const btnLenRef = useRef(0);

  const navLinks = SITE_COPY[lang].nav.dropdown;

  useLayoutEffect(() => {
    const footer = footerRef.current;
    const grid = gridRef.current;
    const endZone = endZoneRef.current;
    const overlay = overlayRef.current;
    const splitTop = splitTopRef.current;
    const brandLockup = brandLockupRef.current;
    if (!footer || !grid || !endZone || !overlay || !splitTop || !brandLockup) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.set(overlay, { opacity: 0 });
      gsap.set(splitTop, { y: -18, opacity: 0 });
      gsap.set(brandLockup, { opacity: 0, scale: 0.93, y: 24, transformOrigin: "left center" });
      gsap.set(grid, { filter: "blur(0px)", opacity: 1 });
      overlay.style.pointerEvents = "none";

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: endZone,
          start: "top 92%",
          end: "bottom bottom",
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            overlay.style.pointerEvents = self.progress > 0.5 ? "auto" : "none";
            overlay.setAttribute("aria-hidden", self.progress > 0.5 ? "false" : "true");
          },
        },
      });

      tl.to(
        grid,
        {
          filter: "blur(10px)",
          opacity: 0.16,
          ease: "none",
        },
        0
      )
        .to(
          overlay,
          {
            opacity: 1,
            ease: "power2.out",
          },
          0.05
        )
        .to(
          splitTop,
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
          },
          0.1
        )
        .to(
          brandLockup,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            ease: "power2.out",
          },
          0.14
        );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleBtnEnter = useCallback(() => {
    if (!window.matchMedia("(pointer: fine)").matches || !btnSquiggleRef.current) return;
    const p = btnSquiggleRef.current;
    p.setAttribute("d", SQUIGGLE_VARIANTS[Math.floor(Math.random() * SQUIGGLE_VARIANTS.length)]);
    const len = p.getTotalLength();
    btnLenRef.current = len;
    p.style.transition = "none";
    p.style.strokeDasharray = String(len);
    p.style.strokeDashoffset = String(len);
    p.getBoundingClientRect();
    p.style.transition = "stroke-dashoffset .5s cubic-bezier(.65,0,.35,1)";
    p.style.strokeDashoffset = "0";
  }, []);

  const handleBtnLeave = useCallback(() => {
    if (!btnSquiggleRef.current) return;
    btnSquiggleRef.current.style.transition = "stroke-dashoffset .35s ease-in";
    btnSquiggleRef.current.style.strokeDashoffset = String(-btnLenRef.current);
  }, []);

  return (
    <footer
      ref={footerRef}
      className="section-prlx section-brown mp-footer prlx builstry-footer"
      data-enduptotop="true"
      data-end="70%"
      data-borderradiusfrom="0em"
      data-borderradius="3.5em"
      data-portrait="false"
    >
      <div
        className="prlx footer-bg"
        data-path-paint=""
        data-tracker="true"
        data-trackerfrom="0"
        data-trackerto="1"
        data-min-stroke="10"
        data-max-stroke="130"
        data-trackeprecisionlevel="4"
        data-begin="10%"
        data-end="-5%"
        data-someonesborders=".mp-footer"
      >
        <svg
          viewBox="0 0 1320 670"
          preserveAspectRatio="none"
          className="desktopSvg brown-bg-stroke"
          style={{ transform: "rotate3d(0,0,1,180deg)" }}
          aria-hidden="true"
        >
          <path d={HERO_FADER_1_DESKTOP} />
        </svg>
        <svg
          viewBox="0 0 475 800"
          preserveAspectRatio="none"
          className="portraitSvg brown-bg-stroke"
          style={{ transform: "rotate3d(0,0,1,180deg)", display: "none" }}
          aria-hidden="true"
        >
          <path d={HERO_FADER_2_PORTRAIT} />
        </svg>
      </div>

      <div ref={gridRef} className="section-wrap section-with-standard-margins mp-footer-grid">
        <img
          src={ORDIX_ASSETS.images.ordixLogoSvg}
          alt=""
          className="magic-preload"
          style={{ display: "none" }}
        />

        <div className="mpf-logo-wrap">
          <a
            href={homeHref}
            className="mpf-logo magic-link cursor-pointer"
            title="Ordix"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(homeHref);
            }}
          >
            <OrdixLogoSvg />
          </a>

          <AuditButton
            href={auditHref}
            label={copy.requestAudit}
            className="mpf-footer-cta"
            isActive={currentPage === "audit"}
            onNavigate={onNavigate}
          />
        </div>

        <div className="mpf-contacts">
          <h4 className="mpf-section-title instrument-serif-regular">{copy.contactsTitle}</h4>
          <SquiggleLink href="tel:+37126816446" className="poppins-extrabold cursor-pointer mpf-link underlined-link">
            +371 26816446
          </SquiggleLink>
          <SquiggleLink href="mailto:info@ordix.org" className="poppins-extrabold cursor-pointer mpf-link underlined-link">
            info@ordix.org
          </SquiggleLink>
        </div>

        <div className="mpf-company">
          <h4 className="mpf-section-title instrument-serif-regular">{copy.companyTitle}</h4>
          <div className="mpf-company-name poppins-extrabold">{copy.companyName}</div>
          <div className="mpf-company-table poppins-extrabold">
            <span className="mpf-ct-label">{copy.regLabel}</span>
            <span className="mpf-ct-val">40103235869</span>
            <span className="mpf-ct-label">{copy.vatLabel}</span>
            <span className="mpf-ct-val">LV40103235869</span>
            <span className="mpf-ct-label">{copy.addressLabel}</span>
            <span className="mpf-ct-val">Skultes 15, Skulte, Latvija</span>
            <span className="mpf-ct-spacer" />
            <span className="mpf-ct-label">{copy.bankLabel}</span>
            <span className="mpf-ct-val">AS Luminor</span>
            <span className="mpf-ct-label">{copy.swiftLabel}</span>
            <span className="mpf-ct-val">RIKOLV2X</span>
            <span className="mpf-ct-label">{copy.accountLabel}</span>
            <span className="mpf-ct-val">LV11RIKO0000084469641 (EUR)</span>
          </div>
        </div>

        <div className="mpf-social">
          <h4 className="mpf-section-title instrument-serif-regular">{copy.socialTitle}</h4>
          <SquiggleLink
            href="https://www.facebook.com/"
            className="poppins-extrabold cursor-pointer mpf-link underlined-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Facebook
          </SquiggleLink>
          <SquiggleLink
            href="https://www.instagram.com/"
            className="poppins-extrabold cursor-pointer mpf-link underlined-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </SquiggleLink>
          <br />
          <br />
          <br />
          <h4 className="mpf-section-title instrument-serif-regular">{copy.cookiesTitle}</h4>
          <SquiggleLink
            href={cookiesHref}
            className="cursor-pointer mpf-link magic-link poppins-extrabold underlined-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(cookiesHref);
            }}
          >
            {copy.cookiesPolicy}
          </SquiggleLink>
          <button
            type="button"
            className="cursor-pointer mpf-link gdpr_settings poppins-extrabold underlined-link"
            onClick={onOpenCookieSettings}
            onMouseEnter={handleBtnEnter}
            onMouseLeave={handleBtnLeave}
          >
            {copy.cookieSettings}
            <svg className="squiggle" viewBox="0 0 150 10" preserveAspectRatio="none" aria-hidden="true">
              <path ref={btnSquiggleRef} />
            </svg>
          </button>
        </div>

        <div className="mpf-bottom poppins-extrabold">
          <div className="mpf-copyright">{copy.copyright}</div>
          <div className="mpf-madeby">
            {copy.madeBy}
            <br />
            <SquiggleLink
              href="https://vahrushev.com"
              className="cursor-pointer mpf-link underlined-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              Vahrushev Branding &amp; Design
            </SquiggleLink>
          </div>
        </div>
      </div>

      {/* Scroll-linked ending runway + split-screen Builstry footer reveal */}
      <div ref={endZoneRef} className="builstry-footer-end-zone">
        <div ref={overlayRef} className="builstry-footer-split-overlay" aria-hidden="true">
          <div ref={splitTopRef} className="builstry-footer-split-top">
            <div className="builstry-footer-split-top-inner">
              <div className="builstry-footer-split-col">
                <h4 className="builstry-footer-split-label instrument-serif-regular">Navigation</h4>
                <nav className="builstry-footer-split-links" aria-label="Footer navigation">
                  <a
                    href={homeHref}
                    className="builstry-footer-split-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(homeHref);
                    }}
                  >
                    Home
                  </a>
                  {navLinks.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="builstry-footer-split-link"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(item.href);
                      }}
                    >
                      {item.label}
                    </a>
                  ))}
                  <a
                    href={auditHref}
                    className="builstry-footer-split-link"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(auditHref);
                    }}
                  >
                    {copy.requestAudit}
                  </a>
                </nav>
              </div>

              <div className="builstry-footer-split-col">
                <h4 className="builstry-footer-split-label instrument-serif-regular">{copy.contactsTitle}</h4>
                <div className="builstry-footer-split-links">
                  <a href="tel:+37126816446" className="builstry-footer-split-link">
                    +371 26816446
                  </a>
                  <a href="mailto:info@ordix.org" className="builstry-footer-split-link">
                    info@ordix.org
                  </a>
                </div>
              </div>

              <div className="builstry-footer-split-col">
                <h4 className="builstry-footer-split-label instrument-serif-regular">{copy.socialTitle}</h4>
                <div className="builstry-footer-split-links">
                  <a
                    href="https://www.facebook.com/"
                    className="builstry-footer-split-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Facebook
                  </a>
                  <a
                    href="https://www.instagram.com/"
                    className="builstry-footer-split-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Instagram
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="builstry-footer-split-bottom">
            <div ref={brandLockupRef} className="builstry-footer-brand-lockup">
              <img
                src="/img/builstry-mark.png"
                alt="Builstry"
                className="builstry-footer-brand-mark"
              />
              <span className="builstry-footer-brand-word">UILSTRY</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
