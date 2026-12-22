import { useEffect, useRef } from "react";
import { ORDIX_ASSETS } from "../../assets/assets";
import { WE_OPT_PATHS } from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";
import { gsap } from "../../lib/gsap";

interface WeOptimizeSectionProps {
  copy: SiteCopy["optimize"];
}

// Two-stage pinned scroll timeline (p in [0, 1]):
//   Stage 1 draw      (0.00 -> 0.22): smoothly sweeps LEFT to "No need to change carriers."
//   Stage 1 arrowhead (0.22 -> 0.26): dual-wing V arrowhead blooms pointing at left content
//   Stage 1 HOLD      (0.26 -> 0.48): COMPLETE stop pointing at left content for calm reading
//   Left head retract (0.48 -> 0.51): left wings smoothly tuck back into join tip before resuming
//   Stage 2 draw      (0.51 -> 0.80): resumes seamlessly from stop point -> right spiral -> final swoop
//   Stage 2 arrowhead (0.80 -> 0.85): right V arrowhead blooms pointing at "( Packaging efficiency )"
//   Stage 2 HOLD      (0.85 -> 1.00): complete arrow + both lists pinned for reading right content
const STAGE1_END = 0.22;
const LEFT_HEAD_END = 0.26;
const LEFT_HOLD_END = 0.48;
const LEFT_HEAD_RETRACT_END = 0.51;
const STAGE2_END = 0.8;
const RIGHT_HEAD_END = 0.85;
const LEFT_REVEAL_AT = 0.02;
const RIGHT_REVEAL_AT = 0.35;
const STROKE_WIDTH = 2.2;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeInOut(v: number) {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
}

function range(p: number, start: number, end: number) {
  return clamp01((p - start) / (end - start));
}

export function WeOptimizeSection({ copy }: WeOptimizeSectionProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pathBoxRef = useRef<HTMLDivElement | null>(null);
  const arrowBoxRef = useRef<HTMLDivElement | null>(null);
  const noNeedRef = useRef<HTMLUListElement | null>(null);
  const servicesRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const bodyEl = bodyRef.current;
    const panelEl = panelRef.current;
    const pathBox = pathBoxRef.current;
    const arrowBox = arrowBoxRef.current;
    const noNeedEl = noNeedRef.current;
    const servicesEl = servicesRef.current;
    if (!bodyEl || !panelEl || !pathBox || !arrowBox || !noNeedEl || !servicesEl) {
      return;
    }

    const collectPaths = (container: HTMLElement, selector: string) =>
      Array.from(container.querySelectorAll<SVGPathElement>(selector)).map((path) => {
        let len = 0;
        try {
          len = path.getTotalLength();
        } catch {
          len = 0;
        }
        return { path, len };
      });

    const stage1Desktop = collectPaths(pathBox, "svg.desktopSvg path.we-opt-stage1");
    const stage2Desktop = collectPaths(pathBox, "svg.desktopSvg path.we-opt-stage2");
    const stage1Portrait = collectPaths(pathBox, "svg.portraitSvg path.we-opt-stage1");
    const stage2Portrait = collectPaths(pathBox, "svg.portraitSvg path.we-opt-stage2");
    const leftHeadDesktop = collectPaths(arrowBox, "svg.desktopSvg path.we-opt-head-left");
    const rightHeadDesktop = collectPaths(arrowBox, "svg.desktopSvg path.we-opt-head-right");
    const leftHeadPortrait = collectPaths(arrowBox, "svg.portraitSvg path.we-opt-head-left");
    const rightHeadPortrait = collectPaths(arrowBox, "svg.portraitSvg path.we-opt-head-right");

    const computeStickyTop = () => {
      const winH = window.innerHeight;
      const isPortrait = window.innerWidth <= winH;
      if (isPortrait) {
        return Math.max(0, Math.min(48, Math.round((winH - panelEl.offsetHeight) / 2)));
      }
      const detailes = panelEl.querySelector<HTMLElement>(".optimize-detailes");
      let listsBottom = panelEl.offsetHeight;
      if (detailes) {
        let y = detailes.offsetHeight;
        let node: HTMLElement | null = detailes;
        while (node && node !== panelEl) {
          y += node.offsetTop;
          node = node.offsetParent as HTMLElement | null;
        }
        listsBottom = y;
      }
      return Math.max(-16, Math.min(0, Math.round(winH - listsBottom - 20)));
    };

    const syncSvgMode = (isPortrait: boolean) => {
      for (const box of [pathBox, arrowBox]) {
        const dSvg = box.querySelector<SVGSVGElement>("svg.desktopSvg");
        const pSvg = box.querySelector<SVGSVGElement>("svg.portraitSvg");
        if (dSvg) dSvg.style.display = isPortrait ? "none" : "";
        if (pSvg) pSvg.style.display = isPortrait ? "" : "none";
      }
    };

    const paintPaths = (
      items: { path: SVGPathElement; len: number }[],
      progress: number
    ) => {
      const clamped = clamp01(progress);
      for (const { path, len } of items) {
        if (len <= 0) continue;
        const dash = len * clamped;
        path.setAttribute("stroke-width", String(STROKE_WIDTH));
        path.setAttribute("stroke-dasharray", `${dash} ${len}`);
        path.setAttribute("stroke-linecap", dash > 0.01 ? "round" : "butt");
        path.style.visibility = dash > 0.01 ? "visible" : "hidden";
      }
    };

    let lastStage1 = -1;
    let lastStage2 = -1;
    let lastLeftHead = -1;
    let lastRightHead = -1;
    let lastIsPortrait: boolean | null = null;
    let isPortrait = window.innerWidth <= window.innerHeight;
    let stickyTop = computeStickyTop();
    panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);

    const applyProgress = (p: number) => {
      if (lastIsPortrait !== isPortrait) {
        lastIsPortrait = isPortrait;
        syncSvgMode(isPortrait);
        lastStage1 = -1;
        lastStage2 = -1;
        lastLeftHead = -1;
        lastRightHead = -1;
      }

      const stage1Prog = Number(easeInOut(range(p, 0, STAGE1_END)).toFixed(4));
      const leftHeadProg =
        p < LEFT_HOLD_END
          ? Number(range(p, STAGE1_END, LEFT_HEAD_END).toFixed(4))
          : Number((1 - range(p, LEFT_HOLD_END, LEFT_HEAD_RETRACT_END)).toFixed(4));
      const stage2Prog = Number(
        easeInOut(range(p, LEFT_HEAD_RETRACT_END, STAGE2_END)).toFixed(4)
      );
      const rightHeadProg = Number(range(p, STAGE2_END, RIGHT_HEAD_END).toFixed(4));

      if (stage1Prog !== lastStage1) {
        lastStage1 = stage1Prog;
        paintPaths(isPortrait ? stage1Portrait : stage1Desktop, stage1Prog);
      }
      if (leftHeadProg !== lastLeftHead) {
        lastLeftHead = leftHeadProg;
        paintPaths(isPortrait ? leftHeadPortrait : leftHeadDesktop, leftHeadProg);
      }
      if (stage2Prog !== lastStage2) {
        lastStage2 = stage2Prog;
        paintPaths(isPortrait ? stage2Portrait : stage2Desktop, stage2Prog);
      }
      if (rightHeadProg !== lastRightHead) {
        lastRightHead = rightHeadProg;
        paintPaths(isPortrait ? rightHeadPortrait : rightHeadDesktop, rightHeadProg);
      }

      noNeedEl.classList.toggle("come-in", p >= LEFT_REVEAL_AT);
      servicesEl.classList.toggle("come-in", p >= RIGHT_REVEAL_AT);
    };

    // Initialize cleanly at 0 progress
    applyProgress(0);

    const ctx = gsap.context(() => {
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: () => applyProgress(state.p),
        scrollTrigger: {
          trigger: bodyEl,
          start: () => {
            isPortrait = window.innerWidth <= window.innerHeight;
            stickyTop = computeStickyTop();
            panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);
            return `top ${stickyTop}px`;
          },
          end: () => `+=${Math.max(1, bodyEl.offsetHeight - panelEl.offsetHeight)}`,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            isPortrait = window.innerWidth <= window.innerHeight;
            stickyTop = computeStickyTop();
            panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);
            state.p = self.progress;
            applyProgress(self.progress);
          },
        },
      });
    }, bodyEl);

    const videoEl = videoRef.current;
    const videoObserver = videoEl
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                videoEl.play().catch(() => {});
              } else {
                videoEl.pause();
              }
            }
          },
          { rootMargin: "300px 0px" }
        )
      : null;
    if (videoObserver && videoEl) videoObserver.observe(bodyEl);

    return () => {
      videoObserver?.disconnect();
      ctx.revert();
    };
  }, [copy]);

  return (
    <div ref={bodyRef} className="prlx we-optimize-body" id="how-can-we-help">
      <div
        ref={panelRef}
        className="prlx we-optimize"
        data-enduptotop="true"
        data-end="70%"
        data-borderradiusfrom="0em"
        data-borderradius="5em"
        data-scale="0.98, 0.98, 1"
        data-reverse="true"
        data-someonesborders=".we-optimize-body"
        data-portrait="false"
      >
        <div
          className="prlx we-optimize-2"
          data-beginfrombottom="true"
          data-borderradiusfrom="0em"
          data-borderradius="5em"
          data-scale="0.98, 0.98, 1"
          data-someonesborders=".we-optimize-body"
          data-portrait="false"
        >
          <div
            className="prlx we-optimize-wrap"
            data-enduptotop="true"
            data-end="70%"
            data-scale="1.0204, 1.0204, 1"
            data-reverse="true"
            data-someonesborders=".we-optimize-body"
            data-portrait="false"
          >
            <div
              className="prlx we-optimize-wrap-2"
              data-beginfrombottom="true"
              data-scale="1.0204, 1.0204, 1"
              data-someonesborders=".we-optimize-body"
              data-portrait="false"
            >
              <h3 className="we-optimize-h3 poppins-extrabold">
                {copy.prefix}{" "}
                <span className="font-inherit">
                  {copy.highlightWord}{" "}
                  <video
                    ref={videoRef}
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="guy-pointing-video"
                  >
                    <source
                      src={ORDIX_ASSETS.videos.guyPointing.mov}
                      type='video/mp4; codecs="hvc1"'
                    />
                    <source
                      src={ORDIX_ASSETS.videos.guyPointing.webm}
                      type="video/webm"
                    />
                  </video>
                </span>{" "}
                {copy.suffix}
                <div ref={pathBoxRef} className="we-opt-path">
                  <svg viewBox="0 0 560 240" className="desktopSvg orange-stroke">
                    <path
                      className="we-opt-stage1"
                      d={WE_OPT_PATHS.desktopStage1}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-stage2"
                      d={WE_OPT_PATHS.desktopStage2}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <svg viewBox="0 0 120 250" className="portraitSvg orange-stroke">
                    <path
                      className="we-opt-stage1"
                      d={WE_OPT_PATHS.portraitStage1}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-stage2"
                      d={WE_OPT_PATHS.portraitStage2}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div ref={arrowBoxRef} className="we-opt-path-arrow">
                  <svg viewBox="0 0 560 240" className="desktopSvg orange-stroke">
                    <path
                      className="we-opt-head-left"
                      d={WE_OPT_PATHS.desktopLeftArrowLeft}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-left"
                      d={WE_OPT_PATHS.desktopLeftArrowRight}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-right"
                      d={WE_OPT_PATHS.desktopRightArrowLeft}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-right"
                      d={WE_OPT_PATHS.desktopRightArrowRight}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <svg viewBox="0 0 120 250" className="portraitSvg orange-stroke">
                    <path
                      className="we-opt-head-left"
                      d={WE_OPT_PATHS.portraitLeftArrowLeft}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-left"
                      d={WE_OPT_PATHS.portraitLeftArrowRight}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-right"
                      d={WE_OPT_PATHS.portraitRightArrowLeft}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                    <path
                      className="we-opt-head-right"
                      d={WE_OPT_PATHS.portraitRightArrowRight}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </h3>

              <div className="optimize-detailes">
                <ul
                  ref={noNeedRef}
                  className="no-need instrument-serif-regular lines-container"
                >
                  {copy.noNeed.map((line) => (
                    <li key={line} className="line-animation">
                      {line}
                    </li>
                  ))}
                </ul>

                <ul
                  ref={servicesRef}
                  className="optimize-services lines-container"
                >
                  {copy.services.map((service) => (
                    <li key={service} className="line-animation">
                      {service}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hiw-fader-tracker hiw-fader-tracker-1" />
    </div>
  );
}
