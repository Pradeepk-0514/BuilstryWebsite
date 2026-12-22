import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "../../lib/gsap";
import { SITE_COPY } from "../../data/translations";
import { buildRoute } from "../../lib/router";
import type { RouteState } from "../../types/site";
import { OrdixLogoSvg } from "../common/OrdixLogoSvg";
import { SquiggleLink } from "../common/SquiggleLink";

interface FloatingNavbarProps {
  route: RouteState;
  introTrigger: number;
  onNavigate: (href: string) => void;
}

export function FloatingNavbar({
  route,
  introTrigger,
  onNavigate,
}: FloatingNavbarProps) {
  const copy = SITE_COPY[route.lang];
  const is404 = route.page === "not-found";
  const auditHref = buildRoute("audit", route.lang);
  const homeHref = buildRoute("home", route.lang);
  const aboutHref = route.lang === "lv" ? "/lv/#who-we-are" : "/#who-we-are";

  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);
  const introReadyRef = useRef(false);
  const hasPlayedIntroRef = useRef(false);
  const varWidthCacheRef = useRef<Record<string, number>>({});

  const navbarRef = useRef<HTMLElement | null>(null);
  const echoRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuLabelRef = useRef<HTMLSpanElement | null>(null);
  const auditBtnRef = useRef<HTMLAnchorElement | null>(null);
  const langWrapRef = useRef<HTMLDivElement | null>(null);
  const logoLinkRef = useRef<HTMLAnchorElement | null>(null);
  const faderRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const measureVarWidth = useCallback((cssVar: string, force = false) => {
    if (!force && varWidthCacheRef.current[cssVar] !== undefined) {
      return varWidthCacheRef.current[cssVar];
    }
    const probe = document.createElement("div");
    probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;width:var(${cssVar})`;
    document.body.appendChild(probe);
    const w = probe.offsetWidth;
    document.body.removeChild(probe);
    varWidthCacheRef.current[cssVar] = w;
    return w;
  }, []);

  const isPortrait = useCallback(
    () => window.matchMedia("(orientation: portrait)").matches,
    []
  );

  const travelPx = useCallback(() => {
    const mult = isPortrait() ? 3 : 1;
    return Math.round((window.innerWidth * 25) / (100 / mult));
  }, [isPortrait]);

  const closeMenuInstant = useCallback(() => {
    tlRef.current?.kill();
    isOpenRef.current = false;
    setIsOpen(false);
    const nav = navbarRef.current;
    const echo = echoRef.current;
    const dd = dropdownRef.current;
    const bar = barRef.current;
    const fader = faderRef.current;
    if (!nav || !dd || !bar) return;

    const items = Array.from(dd.querySelectorAll(".nl-nav-list li")) as HTMLElement[];
    const langLinks = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a")
    ) as HTMLElement[];
    const langBorders = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a .nl-lang-border")
    ) as HTMLElement[];

    gsap.set(items, { opacity: 0, y: -travelPx() });
    gsap.set(dd, { height: 0 });
    gsap.set(nav, { width: "", backgroundColor: "#1C1D23" });
    if (menuBtnRef.current) {
      gsap.set(menuBtnRef.current, { backgroundColor: "#F7F4E9", color: "#1C1D23" });
    }
    if (menuLabelRef.current) gsap.set(menuLabelRef.current, { color: "#1C1D23" });
    if (auditBtnRef.current) {
      gsap.set(auditBtnRef.current, { backgroundColor: "#F7F4E9", color: "#1C1D23" });
    }
    gsap.set(langLinks, { backgroundColor: "rgba(28,29,35,0)", color: "#F7F4E9" });
    gsap.set(langBorders, { borderColor: "#F7F4E966" });
    if (logoLinkRef.current) gsap.set(logoLinkRef.current, { color: "#F7F4E9" });
    if (echo) {
      gsap.set(echo, {
        height: bar.offsetHeight,
        width: "",
        visibility: "hidden",
      });
    }
    if (fader) {
      gsap.set(fader, { display: "none", opacity: 0 });
    }
  }, [travelPx]);

  const openMenu = useCallback(() => {
    const nav = navbarRef.current;
    const dd = dropdownRef.current;
    const bar = barRef.current;
    if (!nav || !dd || !bar) return;
    tlRef.current?.kill();
    isOpenRef.current = true;
    setIsOpen(true);

    const echo = echoRef.current;
    const fader = faderRef.current;
    const items = Array.from(dd.querySelectorAll(".nl-nav-list li")) as HTMLElement[];
    const langLinks = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a")
    ) as HTMLElement[];
    const langBorders = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a .nl-lang-border")
    ) as HTMLElement[];

    const portrait = isPortrait();
    const openW = measureVarWidth("--w-x6");
    const ddHeight = dd.scrollHeight;
    const totalH = bar.offsetHeight + ddHeight;
    const lead = 0.019;
    const mobileDelay = lead + 0.25;

    const tl = gsap.timeline();
    tlRef.current = tl;

    if (echo) gsap.set(echo, { visibility: "visible" });

    if (portrait) {
      tl.to(nav, { backgroundColor: "#1C1D23", duration: 0.42, ease: "none" }, lead);
      if (echo) {
        tl.to(
          echo,
          { height: totalH, duration: 1.82, ease: "elastic.out(1, 0.4)" },
          mobileDelay
        );
      }
      tl.to(
        dd,
        { height: ddHeight, duration: 1.82, ease: "elastic.out(1, 0.4)" },
        mobileDelay + lead
      );
    } else {
      if (echo) {
        tl.to(echo, { width: openW, duration: 0.8, ease: "power4.inOut" }, 0);
        tl.to(
          echo,
          { height: totalH, duration: 1.3, ease: "elastic.out(1, 0.4)" },
          0.75 - lead
        );
      }
      tl.to(
        nav,
        { width: openW, backgroundColor: "#1C1D23", duration: 0.8, ease: "power4.inOut" },
        lead
      );
      tl.to(
        dd,
        { height: ddHeight, duration: 1.3, ease: "elastic.out(1, 0.4)" },
        lead + 0.75
      );
    }

    if (menuBtnRef.current) {
      tl.to(
        menuBtnRef.current,
        { backgroundColor: "#C5EB22", color: "#1C1D23", duration: 0.35, ease: "none" },
        lead
      );
    }
    if (menuLabelRef.current) {
      tl.to(menuLabelRef.current, { color: "#1C1D23", duration: 0.35, ease: "none" }, lead);
    }
    if (auditBtnRef.current) {
      tl.to(
        auditBtnRef.current,
        { backgroundColor: "#C5EB22", color: "#1C1D23", duration: 0.35, ease: "none" },
        lead
      );
    }
    tl.to(langLinks, { backgroundColor: "#F7F4E9", color: "#1C1D23", duration: 0.35, ease: "none" }, lead);
    tl.to(langBorders, { borderColor: "#F7F4E9", duration: 0.35, ease: "none" }, lead);
    if (logoLinkRef.current) {
      tl.to(logoLinkRef.current, { color: "#F7F4E9", duration: 0.5, ease: "none" }, lead);
    }
    tl.to(
      items,
      {
        opacity: 1,
        y: 0,
        duration: portrait ? 0.98 : 0.7,
        ease: "elastic.out(0.65, 0.6)",
        stagger: 0.01,
      },
      portrait ? mobileDelay + lead : lead + 0.75
    );
    if (fader) {
      gsap.set(fader, { display: "block" });
      tl.fromTo(
        fader,
        { opacity: 0 },
        { opacity: 0.56, duration: 0.9, ease: "power2.out" },
        0
      );
    }
  }, [isPortrait, measureVarWidth]);

  const closeMenu = useCallback(() => {
    const nav = navbarRef.current;
    const dd = dropdownRef.current;
    const bar = barRef.current;
    if (!nav || !dd || !bar || !isOpenRef.current) return;
    tlRef.current?.kill();
    isOpenRef.current = false;
    setIsOpen(false);
    if (dd.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }

    const echo = echoRef.current;
    const fader = faderRef.current;
    const items = Array.from(dd.querySelectorAll(".nl-nav-list li")) as HTMLElement[];
    const langLinks = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a")
    ) as HTMLElement[];
    const langBorders = Array.from(
      nav.querySelectorAll(".nl-lang-list li:not(.act) a .nl-lang-border")
    ) as HTMLElement[];

    const portrait = isPortrait();
    const delayAfterItems = portrait ? 0.6 : 0.45;
    nav.style.width = "";
    const closedW = nav.offsetWidth;
    if (!portrait) nav.style.width = `${measureVarWidth("--w-x6")}px`;

    const tl = gsap.timeline({
      onComplete: () => {
        if (!isOpenRef.current) {
          nav.style.width = "";
          if (echo) {
            echo.style.width = "";
            echo.style.visibility = "hidden";
          }
          if (fader) {
            fader.style.display = "none";
            fader.style.opacity = "";
          }
        }
      },
    });
    tlRef.current = tl;

    tl.to(items, { opacity: 0, y: -travelPx(), duration: 0.18, ease: "power3.in" }, 0);
    tl.to(dd, { height: 0, duration: portrait ? 0.6 : 0.5, ease: "power2.inOut" }, 0);
    if (echo) {
      tl.to(
        echo,
        { height: bar.offsetHeight, duration: portrait ? 0.6 : 0.5, ease: "power2.inOut" },
        0
      );
    }

    if (portrait) {
      tl.to(nav, { backgroundColor: "#1C1D23", duration: 0.3, ease: "none" }, delayAfterItems);
    } else {
      tl.to(
        nav,
        { width: closedW, backgroundColor: "#1C1D23", duration: 0.6, ease: "power4.inOut" },
        delayAfterItems
      );
      if (echo) {
        tl.to(echo, { width: closedW, duration: 0.6, ease: "power4.inOut" }, delayAfterItems);
      }
    }

    if (menuBtnRef.current) {
      tl.to(
        menuBtnRef.current,
        { backgroundColor: "#F7F4E9", color: "#1C1D23", duration: 0.35, ease: "none" },
        delayAfterItems
      );
    }
    if (menuLabelRef.current) {
      tl.to(
        menuLabelRef.current,
        { color: "#1C1D23", duration: 0.35, ease: "none" },
        delayAfterItems
      );
    }
    if (auditBtnRef.current) {
      tl.to(
        auditBtnRef.current,
        { backgroundColor: "#F7F4E9", color: "#1C1D23", duration: 0.35, ease: "none" },
        delayAfterItems
      );
    }
    tl.to(
      langLinks,
      { backgroundColor: "rgba(28,29,35,0)", color: "#F7F4E9", duration: 0.35, ease: "none" },
      delayAfterItems
    );
    tl.to(langBorders, { borderColor: "#F7F4E966", duration: 0.35, ease: "none" }, delayAfterItems);
    if (logoLinkRef.current) {
      tl.to(logoLinkRef.current, { color: "#F7F4E9", duration: 0.3, ease: "none" }, delayAfterItems);
    }
    if (fader) {
      tl.to(fader, { opacity: 0, duration: 0.9, ease: "power2.out" }, 0);
    }
  }, [isPortrait, measureVarWidth, travelPx]);

  useEffect(() => {
    if (is404) {
      introReadyRef.current = true;
      return;
    }
    const nav = navbarRef.current;
    const bar = barRef.current;
    if (!nav || !bar) return;

    closeMenuInstant();

    if (introTrigger === 0 || hasPlayedIntroRef.current) {
      nav.style.width = "";
      bar.style.gridTemplateColumns = "";
      if (menuBtnRef.current) gsap.set(menuBtnRef.current, { opacity: 1 });
      if (auditBtnRef.current) gsap.set(auditBtnRef.current, { opacity: 1 });
      if (langWrapRef.current) gsap.set(langWrapRef.current, { opacity: 1 });
      introReadyRef.current = true;
      return;
    }

    hasPlayedIntroRef.current = true;
    introReadyRef.current = false;
    nav.style.width = "";
    const naturalW = nav.offsetWidth;
    const introW = measureVarWidth(isPortrait() ? "--w-x3" : "--w-x1");

    gsap.set(nav, { width: introW });
    bar.style.gridTemplateColumns = "0 1fr 0";
    if (menuBtnRef.current) gsap.set(menuBtnRef.current, { opacity: 0 });
    if (auditBtnRef.current) gsap.set(auditBtnRef.current, { opacity: 0 });
    if (langWrapRef.current) gsap.set(langWrapRef.current, { opacity: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        nav.style.width = "";
        bar.style.gridTemplateColumns = "";
        introReadyRef.current = true;
      },
    });
    tlRef.current = tl;
    tl.to(nav, { width: naturalW, duration: 0.7, ease: "power4.out" }, 0);
    tl.call(
      () => {
        bar.style.gridTemplateColumns = "";
      },
      undefined,
      0.45
    );
    if (menuBtnRef.current) {
      tl.to(menuBtnRef.current, { opacity: 1, duration: 0.35, ease: "none" }, 0.45);
    }
    if (langWrapRef.current) {
      tl.to(langWrapRef.current, { opacity: 1, duration: 0.35, ease: "none" }, 0.475);
    }
    if (auditBtnRef.current) {
      tl.to(auditBtnRef.current, { opacity: 1, duration: 0.35, ease: "none" }, 0.5);
    }
  }, [introTrigger, is404, closeMenuInstant, isPortrait, measureVarWidth]);

  useEffect(() => {
    let resizeRaf: number | null = null;
    const onDocClick = (e: MouseEvent) => {
      if (isOpenRef.current && navbarRef.current && !navbarRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpenRef.current) {
        closeMenu();
        menuBtnRef.current?.focus();
      }
    };
    const onResize = () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        varWidthCacheRef.current = {};
        const dd = dropdownRef.current;
        const bar = barRef.current;
        const nav = navbarRef.current;
        const echo = echoRef.current;
        if (!dd || !bar || !nav) return;
        if (!isOpenRef.current) {
          if (echo) echo.style.height = `${bar.offsetHeight}px`;
          return;
        }
        if (isPortrait()) {
          nav.style.width = "";
          if (echo) echo.style.width = "";
        } else {
          const w = measureVarWidth("--w-x6", true);
          nav.style.width = `${w}px`;
          if (echo) echo.style.width = `${w}px`;
        }
        dd.style.height = "auto";
        const h = dd.offsetHeight;
        dd.style.height = `${h}px`;
        if (echo) echo.style.height = `${bar.offsetHeight + h}px`;
      });
    };

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      tlRef.current?.kill();
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [closeMenu, isPortrait, measureVarWidth]);

  return (
    <>
      <div className="navi-lang">
        <div className="nl-echo" id="nlEcho" ref={echoRef} style={{ height: 56, visibility: "hidden" }} />
        <nav
          className={`nl-navbar ${isOpen ? "nl-open" : ""}`.trim()}
          id="nlNavbar"
          ref={navbarRef}
          aria-label="Primary navigation"
        >
          <div className="nl-bar" ref={barRef}>
            <div className="nl-bar-left">
              {!is404 && (
                <button
                  type="button"
                  className="nl-btn nl-menu-btn cursor-pointer poppins-extrabold"
                  id="nlMenuBtn"
                  ref={menuBtnRef}
                  aria-expanded={isOpen}
                  aria-controls="nlDropdown"
                  onClick={() => (isOpenRef.current ? closeMenu() : openMenu())}
                >
                  <span className="nl-menu-border" />
                  <span className="nl-menu-bg">
                    <span />
                  </span>
                  <div className="nl-menu-txt-wrap">
                    <span className="nl-label nl-label-menu" ref={menuLabelRef}>
                      <span data-btn={copy.nav.menu}>{copy.nav.menu}</span>
                    </span>
                    <span className="nl-label nl-label-close">
                      <span data-btn={copy.nav.close}>{copy.nav.close}</span>
                    </span>
                  </div>
                </button>
              )}

              <div className="nl-lang-wrap" ref={langWrapRef}>
                <ul className="nl-lang-list lang-lang">
                  <li>
                    <a
                      className="cursor-pointer poppins-extrabold"
                      href={aboutHref}
                      title="About"
                      onClick={(e) => {
                        e.preventDefault();
                        closeMenu();
                        onNavigate(aboutHref);
                      }}
                    >
                      <span className="nl-lang-border" />
                      <span className="nl-lang-bg"><span /></span>
                      <div className="nl-lang-txt-wrap">
                        <span className="nl-lang-txt"><span data-btn="about">About</span></span>
                      </div>
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div
              className="nl-logo"
            >
              <a
                href={homeHref}
                className="head-logo magic-link cursor-pointer"
                data-title={copy.nav.logoTitle}
                title={copy.nav.logoTitle}
                id="head_logo"
                ref={logoLinkRef}
                onClick={(e) => {
                  e.preventDefault();
                  closeMenu();
                  onNavigate(homeHref);
                }}
              >
                <OrdixLogoSvg />
              </a>


            </div>

            <a
              href={auditHref}
              className={`nl-btn nl-audit-btn cursor-pointer magic-link poppins-extrabold ${route.page === "audit" ? "act" : ""}`.trim()}
              data-title={copy.nav.requestAudit}
              ref={auditBtnRef}
              onClick={(e) => {
                e.preventDefault();
                closeMenu();
                onNavigate(auditHref);
              }}
            >
              <span className="nl-audit-border" />
              <span className="nl-audit-bg">
                <span />
              </span>
              <div className="nl-audit-txt-wrap">
                <span className="nl-audit-txt">
                  <span data-btn={copy.nav.requestAudit}>{copy.nav.requestAudit}</span>
                </span>
              </div>
            </a>
          </div>

          {!is404 && (
            <div className="nl-dropdown" id="nlDropdown" ref={dropdownRef} aria-hidden={!isOpen}>
              <ul className="nl-nav-list">
                {copy.nav.dropdown.map((item) => (
                  <li key={item.href}>
                    <SquiggleLink
                      href={item.href}
                      className={`${item.isRoute ? "magic-link " : ""}cursor-pointer poppins-extrabold`}
                      onClick={(e) => {
                        e.preventDefault();
                        closeMenu();
                        onNavigate(item.href);
                      }}
                    >
                      {item.label}
                    </SquiggleLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>
      </div>

      <div className="mainmenu-fader-layout" ref={faderRef} style={{ display: "none" }} />
    </>
  );
}
