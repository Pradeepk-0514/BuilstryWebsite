import { useCallback, useEffect, useRef } from "react";
import { ScrollTrigger } from "../lib/gsap";

interface ParsedUnit {
  value: number;
  unit: string;
}

interface PathEntry {
  path: SVGPathElement;
  len: number;
}

interface PrlxRecord {
  el: HTMLElement;
  top: number;
  height: number;
  begin: number;
  beginUnit: string;
  end: number;
  endUnit: string;
  beginPx: number;
  endPx: number;
  beginFromBottom: boolean;
  endUpToTop: boolean;
  reverse: boolean;
  portrait: boolean;
  landscape: boolean;
  sticky: boolean;
  minWidth: number;
  mobile: boolean;
  scale?: [number, number, number];
  rotate?: [number, number, number, number];
  translate?: [number, number, number];
  translateUnits?: [string, string, string];
  borderRadiusFrom?: number;
  borderRadius?: number;
  borderRadiusUnit?: string;
  opacityStart: number;
  opacityEnd?: number;
  pathPaint: boolean;
  minStroke: number;
  maxStroke: number;
  desktopPaths: PathEntry[];
  portraitPaths: PathEntry[];
  desktopSvg: SVGSVGElement | null;
  portraitSvg: SVGSVGElement | null;
  trackerFrom: number;
  trackerTo: number;
  precision: number;
  recoveryComeIn?: string;
  comeIn: boolean;
  active: boolean;
  lastTransform?: string;
  lastRadius?: string;
  lastOpacity?: string;
  lastTracker?: number;
  lastStrokeWidth?: string;
  lastCapPositive?: boolean;
  lastModePortrait?: boolean;
}

interface SectionRecord {
  el: HTMLElement;
  top: number;
  height: number;
  visible?: boolean;
}

function parseUnit(raw: string | undefined, defaultUnit = "%"): ParsedUnit {
  if (!raw) return { value: 0, unit: defaultUnit };
  for (const unit of ["%", "px", "vh", "vw", "em"]) {
    if (raw.includes(unit)) {
      return { value: parseFloat(raw), unit };
    }
  }
  return { value: parseFloat(raw) || 0, unit: defaultUnit };
}

function resolveBound(
  base: number,
  val: number,
  unit: string,
  winH: number,
  vw: number,
  vh: number
) {
  if (unit === "%") return base - winH * (1 - val / 100);
  if (unit === "vw") return base - (winH - val * vw);
  if (unit === "vh") return base - (winH - val * vh);
  return base - (winH - val);
}

export function useOrdixScrollEngine(routeKey: string) {
  const pausedRef = useRef(false);
  const currentScrollRef = useRef(0);
  const targetScrollRef = useRef(0);
  const prevScrollRef = useRef(0);
  const lastProgrammaticScrollRef = useRef<number | null>(null);
  const scrollDirRef = useRef<"none" | "up" | "down">("none");
  const isAnimatingRef = useRef(false);
  const isScrollingClassRef = useRef(false);
  const anchorScrollingRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);

  const sectionsRef = useRef<SectionRecord[]>([]);
  const prlxRef = useRef<PrlxRecord[]>([]);
  const viewportRef = useRef({
    winW: 1440,
    winH: 900,
    isPortrait: false,
    isMobile: false,
    vw: 14.4,
    vh: 9,
    maxScroll: 0,
  });

  const setScrollingClass = useCallback((active: boolean) => {
    if (isScrollingClassRef.current === active) return;
    isScrollingClassRef.current = active;
    document.documentElement.classList.toggle("scrolling", active);
  }, []);

  const evaluateParallax = useCallback((scrollY: number) => {
    const { winW, winH, isPortrait, isMobile } = viewportRef.current;

    for (const sec of sectionsRef.current) {
      const visible = scrollY > sec.top - winH && scrollY < sec.top + sec.height;
      if (sec.visible !== visible) {
        sec.visible = visible;
        sec.el.style.opacity = visible ? "1" : "0";
        sec.el.style.pointerEvents = visible ? "auto" : "none";
        sec.el.classList.toggle("is-offscreen", !visible);
      }
    }

    const applyProgress = (rec: PrlxRecord, pos: number) => {
      if (winW < rec.minWidth) return;
      if (isPortrait && !rec.portrait) return;
      if (!isPortrait && !rec.landscape) return;
      if (isMobile && !rec.mobile) return;

      const beginPx = rec.beginPx;
      const endPx = rec.endPx;
      const denom = endPx - beginPx;
      if (Math.abs(denom) < 0.001) return;

      const rawRatio = rec.reverse ? (pos - endPx) / (beginPx - endPx) : (pos - beginPx) / denom;
      const r = rawRatio < 0 ? 0 : rawRatio > 1 ? 1 : rawRatio;

      const style = rec.el.style;

      if (rec.translate || rec.scale || rec.rotate) {
        let tf = "";
        if (rec.translate && rec.translateUnits) {
          tf += `translate3d(${r * rec.translate[0]}${rec.translateUnits[0]}, ${r * rec.translate[1]}${rec.translateUnits[1]}, ${rec.translate[2]}${rec.translateUnits[2]})`;
        }
        if (rec.scale) {
          if (tf) tf += " ";
          tf += `scale3d(${(rec.scale[0] - 1) * r + 1}, ${(rec.scale[1] - 1) * r + 1}, ${(rec.scale[2] - 1) * r + 1})`;
        }
        if (rec.rotate) {
          if (tf) tf += " ";
          tf += `rotate3d(${rec.rotate[0]}, ${rec.rotate[1]}, ${rec.rotate[2]}, ${rec.rotate[3] * r}deg)`;
        }
        if (rec.lastTransform !== tf) {
          style.transform = tf;
          rec.lastTransform = tf;
        }
      }

      if (rec.opacityEnd !== undefined) {
        const op = String(rec.opacityEnd - (rec.opacityEnd - rec.opacityStart) * (1 - r));
        if (rec.lastOpacity !== op) {
          style.opacity = op;
          rec.lastOpacity = op;
        }
      }

      if (rec.borderRadius !== undefined && rec.borderRadiusFrom !== undefined) {
        const rad = `${r * (rec.borderRadius - rec.borderRadiusFrom) + rec.borderRadiusFrom}${rec.borderRadiusUnit ?? "em"}`;
        if (rec.lastRadius !== rad) {
          style.borderRadius = rad;
          rec.lastRadius = rad;
        }
      }

      if (rec.pathPaint) {
        const usePortrait = isPortrait && rec.portraitPaths.length > 0;
        if (rec.lastModePortrait !== usePortrait) {
          rec.lastModePortrait = usePortrait;
          if (rec.desktopSvg && rec.portraitSvg) {
            rec.desktopSvg.style.display = usePortrait ? "none" : "";
            rec.portraitSvg.style.display = usePortrait ? "" : "none";
          }
          rec.lastTracker = undefined;
          rec.lastStrokeWidth = undefined;
          rec.lastCapPositive = undefined;
        }

        const targets = usePortrait ? rec.portraitPaths : rec.desktopPaths;
        if (targets.length > 0) {
          const prog = Number(
            ((rec.trackerTo - rec.trackerFrom) * r + rec.trackerFrom).toFixed(rec.precision)
          );
          if (rec.lastTracker !== prog) {
            rec.lastTracker = prog;
            if (rec.el.classList.contains("mp-hero-fader")) {
              style.setProperty("--particle-progress", String(prog));
              style.setProperty("--particle-opacity", String(Math.sin(Math.PI * prog) * 0.34));
            }
            const swVal = rec.minStroke + (rec.maxStroke - rec.minStroke) * prog;
            const sw = rec.minStroke !== rec.maxStroke ? String(swVal) : null;
            const updateSw = sw !== null && rec.lastStrokeWidth !== sw;
            if (updateSw) rec.lastStrokeWidth = sw;

            const capPositive = prog > 0;
            const updateCap = rec.lastCapPositive !== capPositive;
            if (updateCap) rec.lastCapPositive = capPositive;

            for (const { path, len } of targets) {
              if (len <= 0) continue;
              path.setAttribute("stroke-dasharray", `${len * prog} ${len}`);
              if (updateSw) path.setAttribute("stroke-width", sw!);
              if (updateCap) path.setAttribute("stroke-linecap", capPositive ? "round" : "butt");
            }
          }
        }
      }
    };

    for (const rec of prlxRef.current) {
      if ((isPortrait && !rec.portrait) || (!isPortrait && !rec.landscape)) {
        if (rec.lastTransform !== undefined || rec.lastRadius !== undefined || rec.lastOpacity !== undefined) {
          rec.el.style.cssText = "";
          rec.lastTransform = undefined;
          rec.lastRadius = undefined;
          rec.lastOpacity = undefined;
          rec.lastTracker = undefined;
          rec.lastStrokeWidth = undefined;
          rec.lastCapPositive = undefined;
          rec.lastModePortrait = undefined;
        }
        continue;
      }

      const beginPx = rec.beginPx;
      const endPx = rec.endPx;

      if (scrollY > beginPx && scrollY < endPx) {
        if (!rec.active) rec.active = true;
        if (!rec.comeIn) {
          rec.el.classList.add("come-in");
          rec.comeIn = true;
        }
        applyProgress(rec, scrollY);
      } else {
        if (scrollY >= endPx) {
          if (
            rec.active ||
            (rec.pathPaint && (rec.lastTracker === undefined || rec.lastTracker !== rec.trackerTo)) ||
            (rec.lastTransform === undefined && (rec.translate || rec.scale || rec.rotate)) ||
            (rec.lastRadius === undefined && rec.borderRadius !== undefined) ||
            (rec.lastOpacity === undefined && rec.opacityEnd !== undefined)
          ) {
            applyProgress(rec, endPx);
          }
          if (!rec.comeIn && rec.recoveryComeIn !== "down") {
            rec.el.classList.add("come-in");
            rec.comeIn = true;
          }
        } else if (
          rec.active ||
          (rec.pathPaint &&
            rec.lastTracker !== undefined &&
            rec.lastTracker !== rec.trackerFrom)
        ) {
          applyProgress(rec, beginPx);
        }

        if (rec.active) {
          rec.active = false;
          if (
            rec.recoveryComeIn &&
            rec.comeIn &&
            (rec.recoveryComeIn === scrollDirRef.current || rec.recoveryComeIn === "all")
          ) {
            rec.el.classList.remove("come-in");
            rec.comeIn = false;
          }
        } else if (
          scrollY <= beginPx &&
          rec.comeIn &&
          (rec.recoveryComeIn === "up" || rec.recoveryComeIn === "all")
        ) {
          rec.el.classList.remove("come-in");
          rec.comeIn = false;
        }
      }
    }
  }, []);

  const measureLayout = useCallback(() => {
    const catcher = document.getElementById("scroll_width_catcher_element");
    const grid = document.querySelector(".grid-grid") as HTMLElement | null;
    const probe = document.querySelector(".measure-elem-xyz") as HTMLElement | null;
    const root = document.getElementById("siteContent");
    if (!root) return;

    // Pass 1: Read viewport metrics
    const sbw = catcher ? catcher.offsetWidth - catcher.clientWidth : 0;
    const gridH = grid ? grid.clientHeight : window.innerHeight;
    const gridW = grid ? grid.clientWidth : window.innerWidth;
    const probeRect = probe ? probe.getBoundingClientRect() : null;
    const vw = probeRect && probeRect.width > 0 ? probeRect.width : window.innerWidth / 100;
    const vh = probeRect && probeRect.height > 0 ? probeRect.height : window.innerHeight / 100;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const isPortrait = winW <= winH;
    const isMobile = /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
      navigator.userAgent
    );
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - winH);

    viewportRef.current = { winW, winH, isPortrait, isMobile, vw, vh, maxScroll };

    const secEls = Array.from(root.getElementsByClassName("section-prlx")) as HTMLElement[];
    const prlxEls = Array.from(root.getElementsByClassName("prlx")) as HTMLElement[];

    // Pass 2: Batch all transform resets before ANY layout reads (avoids N forced reflows)
    document.documentElement.style.setProperty("--scrollbar-width", `${sbw}px`);
    document.documentElement.style.setProperty("--viewport-height-js", `${gridH}px`);
    document.documentElement.style.setProperty(
      "--aspect-ratio",
      String(gridW / Math.max(1, gridH))
    );

    for (const el of secEls) {
      el.style.transform = "";
    }
    const prlxMeta = prlxEls.map((el) => {
      const ds = el.dataset;
      if (ds.translate || ds.rotate || ds.scale || ds.sticky) {
        el.style.transform = "";
      }
      let refEl: HTMLElement = el;
      if (ds.parentborders) {
        refEl = (el.closest(ds.parentborders) as HTMLElement) || el;
      } else if (ds.someonesborders) {
        refEl = (root.querySelector(ds.someonesborders) as HTMLElement) || el;
      }
      return { el, ds, refEl };
    });

    // Pass 3: Batch all layout reads in one single reflow
    const scrollY = window.scrollY;
    sectionsRef.current = secEls.map((el) => ({
      el,
      top: el.getBoundingClientRect().top + scrollY,
      height: el.offsetHeight,
    }));

    const measured = prlxMeta.map(({ el, ds, refEl }) => ({
      el,
      ds,
      top: refEl.getBoundingClientRect().top + scrollY,
      height: refEl.offsetHeight,
    }));

    // Pass 4: Build records and precompute scroll bounds + SVG path lengths
    const records: PrlxRecord[] = [];
    for (const { el, ds, top, height } of measured) {
      const beginParsed = parseUnit(ds.begin, "%");
      const endParsed = ds.end !== undefined ? parseUnit(ds.end, "%") : { value: 100, unit: "%" };
      const begin = ds.sticky === "true" ? 100 : beginParsed.value;
      const beginUnit = ds.sticky === "true" ? "%" : beginParsed.unit;
      const end = endParsed.value;
      const endUnit = endParsed.unit;
      const beginFromBottom = ds.beginfrombottom === "true";
      const endUpToTop = ds.enduptotop === "true";
      const beginBase = beginFromBottom ? top + height : top;
      const endBase = endUpToTop ? top : top + height;

      const rec: PrlxRecord = {
        el,
        top,
        height,
        begin,
        beginUnit,
        end,
        endUnit,
        beginPx: resolveBound(beginBase, begin, beginUnit, winH, vw, vh),
        endPx: resolveBound(endBase, end, endUnit, winH, vw, vh),
        beginFromBottom,
        endUpToTop,
        reverse: ds.reverse === "true",
        portrait: ds.portrait !== "false",
        landscape: ds.landscape !== "false",
        sticky: ds.sticky === "true",
        minWidth: ds.minwidth ? parseInt(ds.minwidth.replace(/\D/g, ""), 10) || 0 : 0,
        mobile: ds.mobile !== "false",
        opacityStart: ds.opacitystart ? parseFloat(ds.opacitystart) : 1,
        opacityEnd: ds.opacity !== undefined ? parseFloat(ds.opacity) : undefined,
        pathPaint: ds.pathPaint !== undefined,
        minStroke: ds.minStroke ? parseInt(ds.minStroke, 10) : 40,
        maxStroke: ds.maxStroke ? parseInt(ds.maxStroke, 10) : 120,
        desktopPaths: [],
        portraitPaths: [],
        desktopSvg: null,
        portraitSvg: null,
        trackerFrom: ds.trackerfrom !== undefined ? parseFloat(ds.trackerfrom) : 0,
        trackerTo: ds.trackerto !== undefined ? parseFloat(ds.trackerto) : 1,
        precision: ds.trackeprecisionlevel ? parseInt(ds.trackeprecisionlevel, 10) : 2,
        recoveryComeIn: ds.recoveryComein,
        comeIn: el.classList.contains("come-in"),
        active: false,
      };

      if (ds.translate) {
        const parts = ds.translate.split(",");
        const p0 = parseUnit(parts[0], "%");
        const p1 = parseUnit(parts[1], "%");
        const p2 = parseUnit(parts[2], "px");
        rec.translate = [p0.value, p1.value, p2.value];
        rec.translateUnits = [p0.unit, p1.unit, p2.unit];
      }
      if (ds.sticky === "true") {
        rec.translate = [0, 100, 0];
        rec.translateUnits = ["%", "%", "px"];
      }
      if (ds.scale) {
        const s = ds.scale.split(",").map(Number);
        rec.scale = [s[0] ?? 1, s[1] ?? 1, s[2] ?? 1];
      }
      if (ds.rotate) {
        const r = ds.rotate.split(",").map(Number);
        rec.rotate = [r[0] ?? 0, r[1] ?? 0, r[2] ?? 1, r[3] ?? 0];
      }
      if (ds.borderradius !== undefined) {
        const br = parseUnit(ds.borderradius, "em");
        const brFrom = parseUnit(ds.borderradiusfrom ?? "0em", "em");
        rec.borderRadius = br.value;
        rec.borderRadiusUnit = br.unit;
        rec.borderRadiusFrom = brFrom.value;
      }

      if (rec.pathPaint) {
        rec.desktopSvg = el.querySelector("svg.desktopSvg") as SVGSVGElement | null;
        rec.portraitSvg = el.querySelector("svg.portraitSvg") as SVGSVGElement | null;
        const collectPaths = (svg: SVGSVGElement | null): PathEntry[] => {
          if (!svg) return [];
          const nodes = Array.from(svg.querySelectorAll("path")) as SVGPathElement[];
          return nodes.map((path) => {
            path.setAttribute("stroke-linejoin", "round");
            let len = 0;
            try {
              len = path.getTotalLength();
            } catch {
              len = 0;
            }
            return { path, len };
          });
        };
        rec.desktopPaths = collectPaths(rec.desktopSvg);
        rec.portraitPaths = collectPaths(rec.portraitSvg);
        if (ds.trackerfrom !== undefined) {
          const initProg = parseFloat(ds.trackerfrom);
          const sw = String(rec.minStroke + (rec.maxStroke - rec.minStroke) * initProg);
          const cap = initProg > 0 ? "round" : "butt";
          for (const { path, len } of [...rec.desktopPaths, ...rec.portraitPaths]) {
            if (len > 0) {
              path.setAttribute("stroke-width", sw);
              path.setAttribute("stroke-dasharray", `${len * initProg} ${len}`);
              path.setAttribute("stroke-linecap", cap);
            }
          }
          rec.lastStrokeWidth = sw;
          rec.lastCapPositive = initProg > 0;
        }
      }

      records.push(rec);
    }

    prlxRef.current = records;
    viewportRef.current.maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - winH
    );
    evaluateParallax(window.scrollY);
    ScrollTrigger.refresh();
  }, [evaluateParallax]);

  const stepAnimation = useCallback(() => {
    if (!isAnimatingRef.current) return;
    const speed = anchorScrollingRef.current ? 0.065 : 0.14;
    const cur = currentScrollRef.current;
    const tgt = targetScrollRef.current;
    const next = (1 - speed) * cur + speed * tgt;

    if (next > prevScrollRef.current) scrollDirRef.current = "down";
    else if (next < prevScrollRef.current) scrollDirRef.current = "up";
    prevScrollRef.current = next;
    currentScrollRef.current = next;

    setScrollingClass(true);

    if (Math.abs(tgt - next) > 0.35) {
      window.scrollTo({ top: next, behavior: "instant" });
      lastProgrammaticScrollRef.current = window.scrollY;
      evaluateParallax(next);
      ScrollTrigger.update();
      rafIdRef.current = requestAnimationFrame(stepAnimation);
    } else {
      isAnimatingRef.current = false;
      rafIdRef.current = null;
      anchorScrollingRef.current = false;
      setScrollingClass(false);
      currentScrollRef.current = tgt;
      prevScrollRef.current = tgt;
      window.scrollTo({ top: tgt, behavior: "instant" });
      lastProgrammaticScrollRef.current = window.scrollY;
      evaluateParallax(tgt);
      ScrollTrigger.update();
    }
  }, [evaluateParallax, setScrollingClass]);

  const kickScroll = useCallback(
    (delta: number, isAnchor = false) => {
      if (!isAnchor) anchorScrollingRef.current = false;
      // Keep maxScroll fresh if dynamic content resized without triggering window resize
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      viewportRef.current.maxScroll = maxScroll;

      // If idle and native scroll moved the page (e.g. scrollbar, anchor, scrollIntoView),
      // resync targetScrollRef to actual window.scrollY before applying delta.
      if (!isAnimatingRef.current) {
        const curY = window.scrollY;
        if (Math.abs(curY - targetScrollRef.current) > 2) {
          targetScrollRef.current = curY;
        }
        currentScrollRef.current = curY;
      }

      targetScrollRef.current = Math.max(0, Math.min(maxScroll, targetScrollRef.current + delta));
      if (!isAnimatingRef.current) {
        isAnimatingRef.current = true;
        rafIdRef.current = requestAnimationFrame(stepAnimation);
      }
    },
    [stepAnimation]
  );

  const scrollToAnchor = useCallback(
    (id: string) => {
      const target = document.getElementById(id);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY;
      anchorScrollingRef.current = true;
      kickScroll(top - targetScrollRef.current, true);
    },
    [kickScroll]
  );

  const setScrollPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused;
    document.documentElement.classList.toggle("disable-scroll", paused);
  }, []);

  const resetScroll = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    isAnimatingRef.current = false;
    anchorScrollingRef.current = false;
    currentScrollRef.current = 0;
    targetScrollRef.current = 0;
    prevScrollRef.current = 0;
    lastProgrammaticScrollRef.current = 0;
    scrollDirRef.current = "none";
    setScrollingClass(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [setScrollingClass]);

  useEffect(() => {
    history.scrollRestoration = "manual";
    ScrollTrigger.config({ ignoreMobileResize: true });
    let resizeTimer: number | null = null;
    let lastWinW = window.innerWidth;
    let lastWinH = window.innerHeight;
    let relayoutRaf: number | null = null;

    const resolveCustomScroll = (target: EventTarget | null) => {
      const el = (target as HTMLElement | null)?.closest?.(
        "[data-custom-scroll], [data-custom-scroll-wheel], [data-custom-scroll-touch], [data-custom-scroll-axis]"
      );
      if (!el) return null;
      const axis = el.getAttribute("data-custom-scroll-axis");
      return {
        wheelBlocked:
          el.hasAttribute("data-custom-scroll") || el.hasAttribute("data-custom-scroll-wheel"),
        touchBlocked:
          el.hasAttribute("data-custom-scroll") || el.hasAttribute("data-custom-scroll-touch"),
        axis: axis === "horizontal" || axis === "vertical" ? axis : null,
      };
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || pausedRef.current) return;
      const custom = resolveCustomScroll(e.target);
      if (custom?.wheelBlocked && !custom.axis) return;
      if (custom?.axis) {
        const isHoriz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if ((custom.axis === "horizontal" && isHoriz) || (custom.axis === "vertical" && !isHoriz)) {
          return;
        }
      }
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      if (e.deltaMode === 2) dy *= window.innerHeight;
      const abs = Math.abs(dy);
      if (abs === 0) return;
      const vpFactor = Math.max(0.75, Math.min(2.2, window.innerHeight / 900));
      const shaped = Math.min(Math.pow(abs, 0.9) * vpFactor, 0.22 * window.innerHeight);
      kickScroll(Math.sign(dy) * shaped * 1.8);
    };

    const onScroll = () => {
      if (pausedRef.current) return;
      const y = window.scrollY;
      // Ignore echo scroll events fired by our own programmatic window.scrollTo in stepAnimation
      if (isAnimatingRef.current) {
        const lastProg = lastProgrammaticScrollRef.current;
        if (lastProg !== null && Math.abs(y - lastProg) <= 2) {
          return;
        }
        // User scrolled via scrollbar / keyboard / browser jump mid-lerp: sync immediately
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        isAnimatingRef.current = false;
        anchorScrollingRef.current = false;
        setScrollingClass(false);
      }

      if (y > prevScrollRef.current) scrollDirRef.current = "down";
      else if (y < prevScrollRef.current) scrollDirRef.current = "up";
      prevScrollRef.current = y;
      currentScrollRef.current = y;
      targetScrollRef.current = y;
      lastProgrammaticScrollRef.current = null;
      evaluateParallax(y);
      ScrollTrigger.update();
    };

    const onResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const isTouch = /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
        navigator.userAgent
      );
      // Ignore mobile address-bar height-only jitter
      if (isTouch && nextW === lastWinW && Math.abs(nextH - lastWinH) < 140) {
        return;
      }
      lastWinW = nextW;
      lastWinH = nextH;

      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        currentScrollRef.current = Math.min(currentScrollRef.current, maxScroll);
        targetScrollRef.current = Math.min(targetScrollRef.current, maxScroll);
        measureLayout();
      }, 120);
    };

    const onRelayout = () => {
      if (relayoutRaf !== null) cancelAnimationFrame(relayoutRaf);
      relayoutRaf = requestAnimationFrame(() => {
        relayoutRaf = null;
        measureLayout();
      });
    };

    document.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("ordix:relayout", onRelayout);

    const initTimer = window.setTimeout(measureLayout, 60);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) onRelayout();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(initTimer);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      if (relayoutRaf !== null) cancelAnimationFrame(relayoutRaf);
      document.removeEventListener("wheel", onWheel);
      document.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("ordix:relayout", onRelayout);
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [evaluateParallax, kickScroll, measureLayout, setScrollingClass]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      measureLayout();
    }, 80);
    return () => window.clearTimeout(t);
  }, [routeKey, measureLayout]);

  return {
    measureLayout,
    scrollToAnchor,
    setScrollPaused,
    resetScroll,
  };
}
