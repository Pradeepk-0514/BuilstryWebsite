import { useCallback, useEffect, useRef, useState } from "react";
import { CookieBanner } from "./components/layout/CookieBanner";
import { CustomCursor } from "./components/layout/CustomCursor";
import { FloatingNavbar } from "./components/layout/FloatingNavbar";
import { Footer } from "./components/layout/Footer";
import { WavePreloader } from "./components/layout/WavePreloader";
import { SITE_COPY } from "./data/translations";
import { useOrdixScrollEngine } from "./hooks/useOrdixScrollEngine";
import { parseRoute, setLanguageCookie } from "./lib/router";
import { ContactsPage } from "./pages/ContactsPage";
import { CookiesPage } from "./pages/CookiesPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RequestAuditPage } from "./pages/RequestAuditPage";
import type { Lang, RouteState } from "./types/site";

interface PreloaderState {
  visible: boolean;
  firstTime: boolean;
  phase: "loading" | "opening" | "closing" | "idle";
  progress: number;
}

export function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseRoute(window.location.pathname, window.location.hash)
  );
  const [preloader, setPreloader] = useState<PreloaderState>({
    visible: true,
    firstTime: true,
    phase: "loading",
    progress: 10,
  });
  const [isPreloadFinished, setIsPreloadFinished] = useState(false);
  const [introTrigger, setIntroTrigger] = useState(0);
  const [cookieOpenSignal, setCookieOpenSignal] = useState(0);
  const navLockRef = useRef(false);
  const firstCloseStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const navTimersRef = useRef<number[]>([]);

  const routeKey = `${route.lang}:${route.page}`;
  const { measureLayout, scrollToAnchor, setScrollPaused, resetScroll } =
    useOrdixScrollEngine(routeKey);

  const copy = SITE_COPY[route.lang];

  // Keep document title, lang attribute, and body helper classes synced
  useEffect(() => {
    document.documentElement.lang = route.lang;
    document.body.classList.toggle("lv", route.lang === "lv");
    document.body.classList.toggle("en", route.lang === "en");

    if (navigator.userAgent.includes("Windows")) {
      document.body.classList.add("windows");
    }

    const syncDeviceClass = () => {
      const isMobile = window.innerWidth <= 900;
      document.body.classList.toggle("mobile", isMobile);
    };
    syncDeviceClass();
    window.addEventListener("resize", syncDeviceClass);

    const titleMap = {
      home: copy.meta.homeTitle,
      contacts: copy.meta.contactsTitle,
      audit: copy.meta.auditTitle,
      cookies: copy.meta.cookiesTitle,
      "not-found": copy.meta.notFoundTitle,
    } as const;
    document.title = titleMap[route.page];

    return () => {
      window.removeEventListener("resize", syncDeviceClass);
    };
  }, [route.lang, route.page, copy.meta]);

  const startFirstTimeWaveClose = useCallback(() => {
    if (firstCloseStartedRef.current) return;
    firstCloseStartedRef.current = true;

    // 1) Sweep wave curtains open (left -> right) while revealing typographic layout
    document.body.classList.add("dataLoaded");
    setPreloader({
      visible: true,
      firstTime: true,
      phase: "closing",
      progress: 100,
    });

    const t1 = window.setTimeout(() => {
      document.body.classList.add("animFirstStartOnly");
    }, 200);

    // 2) Once the wave curtains uncover the right side of Hero (~800ms), start Hero video & Navbar intro cleanly
    const t2 = window.setTimeout(() => {
      setIsPreloadFinished(true);
      setIntroTrigger((n) => n + 1);
    }, 800);

    // 3) After waves exit off-screen (1070ms + 230ms stagger), finish preloader & unlock scroll
    const t3 = window.setTimeout(() => {
      setPreloader({
        visible: false,
        firstTime: false,
        phase: "idle",
        progress: 100,
      });
      setScrollPaused(false);
      measureLayout();

      if (window.location.hash) {
        window.setTimeout(() => {
          scrollToAnchor(window.location.hash.replace(/^#/, ""));
        }, 80);
      }
    }, 1350);

    timersRef.current.push(t1, t2, t3);
  }, [measureLayout, scrollToAnchor, setScrollPaused]);

  // First-load preloader orchestration: wait readyState >= 2 + timeout, animate runner exit, then wave close
  useEffect(() => {
    let cancelled = false;
    setScrollPaused(true);

    const startTime = performance.now();
    const minDuration = 450;
    const maxTimeout = 1300;

    const tickProgress = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const pct = Math.min(92, Math.round(15 + (elapsed / maxTimeout) * 78));
      setPreloader((prev) =>
        prev.firstTime && prev.phase === "loading" && prev.progress < pct
          ? { ...prev, progress: pct }
          : prev
      );
    }, 70);

    const waitForCriticalAssets = async () => {
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      const mediaEls = Array.from(
        document.querySelectorAll<HTMLImageElement | HTMLVideoElement>(".magic-preload")
      );

      const mediaPromises = mediaEls.map(
        (el) =>
          new Promise<void>((resolve) => {
            if (el instanceof HTMLImageElement) {
              if (el.complete) {
                resolve();
                return;
              }
              el.addEventListener("load", () => resolve(), { once: true });
              el.addEventListener("error", () => resolve(), { once: true });
              return;
            }
            if (el.readyState >= 2) {
              resolve();
              return;
            }
            el.addEventListener("loadeddata", () => resolve(), { once: true });
            el.addEventListener("canplay", () => resolve(), { once: true });
            el.addEventListener("error", () => resolve(), { once: true });
          })
      );

      await Promise.race([
        Promise.all([fontsReady, ...mediaPromises]),
        new Promise<void>((resolve) => window.setTimeout(resolve, maxTimeout)),
      ]);

      const elapsed = performance.now() - startTime;
      if (elapsed < minDuration) {
        await new Promise<void>((resolve) =>
          window.setTimeout(resolve, minDuration - elapsed)
        );
      }

      if (cancelled) return;
      window.clearInterval(tickProgress);

      // Allow the Builstry logo reveal to complete; fallback protects against interrupted animation
      setPreloader({
        visible: true,
        firstTime: true,
        phase: "loading",
        progress: 100,
      });

      const safety = window.setTimeout(() => {
        if (!cancelled) startFirstTimeWaveClose();
      }, 4000);
      timersRef.current.push(safety);
    };

    waitForCriticalAssets();

    return () => {
      cancelled = true;
      window.clearInterval(tickProgress);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      navTimersRef.current.forEach((id) => window.clearTimeout(id));
      navTimersRef.current = [];
    };
    // Only run initial preloader once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle browser Back/Forward buttons
  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname, window.location.hash);
      setRoute(next);
      setIntroTrigger((n) => n + 1);
      if (!next.hash) {
        resetScroll();
      }
      const id = window.setTimeout(() => {
        measureLayout();
        if (next.hash) {
          scrollToAnchor(next.hash.replace(/^#/, ""));
        }
      }, 60);
      navTimersRef.current.push(id);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [measureLayout, resetScroll, scrollToAnchor]);

  const navigateWithWave = useCallback(
    (rawHref: string, nextLang?: Lang) => {
      const url = new URL(rawHref, window.location.origin);
      const nextRoute = parseRoute(url.pathname, url.hash);

      if (nextLang) {
        setLanguageCookie(nextLang);
      }

      const isSamePage =
        nextRoute.page === route.page && nextRoute.lang === route.lang;

      if (isSamePage && nextRoute.hash) {
        window.history.pushState({}, "", url.pathname + url.hash);
        scrollToAnchor(nextRoute.hash.replace(/^#/, ""));
        return;
      }

      if (isSamePage && !nextRoute.hash) {
        resetScroll();
        return;
      }

      if (navLockRef.current) return;
      navLockRef.current = true;
      setScrollPaused(true);

      setPreloader({
        visible: true,
        firstTime: false,
        phase: "opening",
        progress: 100,
      });

      const tOpen = window.setTimeout(() => {
        window.history.pushState({}, "", url.pathname + url.hash);
        setRoute(nextRoute);
        resetScroll();

        setPreloader({
          visible: true,
          firstTime: false,
          phase: "closing",
          progress: 100,
        });

        const tClose = window.setTimeout(() => {
          document.body.classList.add("dataLoaded");
          setPreloader({
            visible: false,
            firstTime: false,
            phase: "idle",
            progress: 100,
          });
          setScrollPaused(false);
          setIntroTrigger((n) => n + 1);
          measureLayout();
          navLockRef.current = false;

          if (nextRoute.hash) {
            const tHash = window.setTimeout(() => {
              scrollToAnchor(nextRoute.hash.replace(/^#/, ""));
            }, 80);
            navTimersRef.current.push(tHash);
          }
        }, 900);
        navTimersRef.current.push(tClose);
      }, 500);
      navTimersRef.current.push(tOpen);
    },
    [measureLayout, resetScroll, route.lang, route.page, scrollToAnchor, setScrollPaused]
  );

  const handleNavigate = useCallback(
    (href: string) => {
      navigateWithWave(href);
    },
    [navigateWithWave]
  );



  if (route.page === "not-found") {
    return (
      <>
        <WavePreloader
          visible={preloader.visible}
          firstTime={preloader.firstTime}
          phase={preloader.phase}
          progress={preloader.progress}
          onFirstTimeSequenceComplete={startFirstTimeWaveClose}
        />
        <CustomCursor isPreloading={preloader.visible} />
        <FloatingNavbar
          route={route}
          introTrigger={introTrigger}
          onNavigate={handleNavigate}
        />
        <NotFoundPage
          lang={route.lang}
          copy={copy.notFound}
          onNavigate={handleNavigate}
        />
      </>
    );
  }

  return (
    <>
      <div
        id="scroll_width_catcher_element"
        style={{
          position: "fixed",
          top: "-9999px",
          width: "100px",
          height: "100px",
          overflowY: "scroll",
          visibility: "hidden",
          pointerEvents: "none",
        }}
      />

      <WavePreloader
        visible={preloader.visible}
        firstTime={preloader.firstTime}
        phase={preloader.phase}
        progress={preloader.progress}
        onFirstTimeSequenceComplete={startFirstTimeWaveClose}
      />

      <CustomCursor isPreloading={preloader.visible} />

      <div className="grid-grid invisible" aria-hidden="true">
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="grid-col" />
        <div className="measure-elem-xyz" />
      </div>

      <FloatingNavbar
        route={route}
        introTrigger={introTrigger}
        onNavigate={handleNavigate}
      />

      <div className="page-layout">
        <div className="page-scroll" id="pageScroll">
          <div className="site-content" id="siteContent">
            {route.page === "home" && (
              <HomePage
                lang={route.lang}
                copy={copy}
                isPreloadFinished={isPreloadFinished}
                onNavigate={handleNavigate}
              />
            )}

            {route.page === "contacts" && (
              <ContactsPage
                lang={route.lang}
                copy={copy.contacts}
                auditTitle={copy.meta.auditTitle}
                onNavigate={handleNavigate}
              />
            )}

            {route.page === "audit" && (
              <RequestAuditPage lang={route.lang} copy={copy.audit} />
            )}

            {route.page === "cookies" && (
              <CookiesPage copy={copy.cookiesPolicyPage} />
            )}

            <Footer
              lang={route.lang}
              currentPage={route.page}
              onNavigate={handleNavigate}
              onOpenCookieSettings={() =>
                setCookieOpenSignal((count) => count + 1)
              }
            />
          </div>
        </div>
      </div>

      <CookieBanner
        lang={route.lang}
        externalOpenSignal={cookieOpenSignal}
        onNavigate={handleNavigate}
      />
    </>
  );
}

export default App;
