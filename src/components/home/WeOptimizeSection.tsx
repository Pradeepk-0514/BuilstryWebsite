import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { WE_OPT_PATHS } from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";
import { gsap } from "../../lib/gsap";

interface WeOptimizeSectionProps {
  copy: SiteCopy["optimize"];
}

const WEOPT_VIDEO_SRC = "/video/we-optimize-pointing.mp4";
const WEOPT_POSTER_SRC = "/img/we-optimize-poster.webp";
const MEASURED_VIDEO_DURATION = 7;

// Measured gesture timestamps in we-optimize-pointing.mp4 (7.00s):
//   0.00s - 0.65s: Opening neutral stance (no arrows yet)
//   0.72s - 1.45s: Character lifts right hand -> Gesture 1 points LEFT (1.10s -> 1.75s arrow)
//   1.69s - 3.14s: Steady LEFT point hold -> Business Benefits + Left Arrowhead (1.72s -> 1.98s)
//   3.38s - 3.86s: Character transitions arm across chest -> Gesture 2 points RIGHT (3.62s -> 4.32s arrow)
//   3.86s - 5.07s: Steady RIGHT point hold -> Optimization Areas + Right Arrowhead (4.28s -> 4.56s)
//   5.31s - 7.00s: Balanced closing stance with both lists & arrows clearly connected
const LEFT_GESTURE_START = 1.1;
const RIGHT_GESTURE_START = 3.62;
const DESKTOP_STROKE_WIDTH = 2.2;
const PORTRAIT_STROKE_WIDTH = 2.4;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function WeOptimizeSection({ copy }: WeOptimizeSectionProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const videoMaskRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desktopSvgRef = useRef<SVGSVGElement | null>(null);
  const portraitSvgRef = useRef<SVGSVGElement | null>(null);
  const noNeedRef = useRef<HTMLUListElement | null>(null);
  const servicesRef = useRef<HTMLUListElement | null>(null);

  const durationRef = useRef(MEASURED_VIDEO_DURATION);
  const targetTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const pendingTimeRef = useRef<number | null>(null);
  const allowDriverPlayRef = useRef(false);
  const canUsePlaybackRateRef = useRef(true);
  const isActiveScrollRef = useRef(false);

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined);
  const [videoDuration, setVideoDuration] = useState(MEASURED_VIDEO_DURATION);
  const [hasDecodedFrame, setHasDecodedFrame] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const stopDriverPlayback = useCallback(() => {
    allowDriverPlayRef.current = false;
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
  }, []);

  const seekToTime = useCallback((targetTime: number) => {
    const video = videoRef.current;
    if (!video) return;

    const maxTime = Math.max(0, (durationRef.current || MEASURED_VIDEO_DURATION) - 0.03);
    const clamped = Math.min(maxTime, Math.max(0, targetTime));

    if (video.readyState < 1) {
      pendingTimeRef.current = clamped;
      return;
    }

    if (isSeekingRef.current || video.seeking) {
      pendingTimeRef.current = clamped;
      return;
    }

    if (Math.abs(video.currentTime - clamped) <= 0.012) {
      return;
    }

    isSeekingRef.current = true;
    pendingTimeRef.current = null;
    video.currentTime = clamped;
  }, []);

  // Track prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);

    setReducedMotion(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  // Trigger Blob buffering once visitor approaches this section (prevents eager startup download)
  useEffect(() => {
    if (reducedMotion || shouldLoadVideo) return undefined;
    const bodyEl = bodyRef.current;
    if (!bodyEl) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1400px 0px" }
    );
    observer.observe(bodyEl);
    return () => observer.disconnect();
  }, [reducedMotion, shouldLoadVideo]);

  // Buffer video into an in-memory Blob URL for instant forward & reverse frame scrubbing
  useEffect(() => {
    if (reducedMotion || !shouldLoadVideo) return undefined;

    const controller = new AbortController();
    let objectUrl: string | null = null;
    let active = true;

    const fallbackTimer = window.setTimeout(() => {
      if (active) {
        setVideoSrc((prev) => prev ?? WEOPT_VIDEO_SRC);
      }
    }, 1200);

    fetch(WEOPT_VIDEO_SRC, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        objectUrl = URL.createObjectURL(blob);
        setVideoSrc(objectUrl);
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
        window.clearTimeout(fallbackTimer);
        setVideoSrc(WEOPT_VIDEO_SRC);
      });

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [reducedMotion, shouldLoadVideo]);

  // Metadata & seek lifecycle guards (never autoplay independently)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.defaultMuted = true;
    stopDriverPlayback();

    const onLoadedMetadata = () => {
      isSeekingRef.current = false;
      if (Number.isFinite(video.duration) && video.duration > 0) {
        durationRef.current = video.duration;
        setVideoDuration((prev) =>
          Math.abs(video.duration - prev) > 0.05 ? video.duration : prev
        );
      }
      stopDriverPlayback();
      const target = pendingTimeRef.current ?? targetTimeRef.current ?? 0.001;
      seekToTime(Math.max(0.001, target));
    };

    const onLoadedData = () => {
      stopDriverPlayback();
      setHasDecodedFrame(true);
      if (pendingTimeRef.current !== null) {
        seekToTime(pendingTimeRef.current);
      }
    };

    const onSeeked = () => {
      isSeekingRef.current = false;
      if (!allowDriverPlayRef.current) {
        stopDriverPlayback();
      }
      setHasDecodedFrame(true);
      const pending = pendingTimeRef.current;
      if (pending !== null) {
        pendingTimeRef.current = null;
        if (Math.abs(video.currentTime - pending) > 0.012) {
          seekToTime(pending);
        }
      }
    };

    const onPlayAttempt = () => {
      if (!allowDriverPlayRef.current) {
        video.pause();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopDriverPlayback();
      }
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("play", onPlayAttempt);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("play", onPlayAttempt);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [seekToTime, stopDriverPlayback]);

  // Single ScrollTrigger timeline synchronizing video playback + pointing arrows + list emphasis
  useLayoutEffect(() => {
    const bodyEl = bodyRef.current;
    const panelEl = panelRef.current;
    const detailsEl = detailsRef.current;
    const desktopSvg = desktopSvgRef.current;
    const portraitSvg = portraitSvgRef.current;
    const noNeedEl = noNeedRef.current;
    const servicesEl = servicesRef.current;
    if (
      !bodyEl ||
      !panelEl ||
      !detailsEl ||
      !desktopSvg ||
      !portraitSvg ||
      !noNeedEl ||
      !servicesEl
    ) {
      return undefined;
    }

    const collectPaths = (svg: SVGSVGElement, selector: string) =>
      Array.from(svg.querySelectorAll<SVGPathElement>(selector)).map((path) => {
        let len = 0;
        try {
          len = path.getTotalLength();
        } catch {
          len = 0;
        }
        return { path, len };
      });

    const paintPaths = (
      items: { path: SVGPathElement; len: number }[],
      progress: number,
      strokeWidth: number
    ) => {
      const clamped = clamp01(progress);
      for (const { path, len } of items) {
        if (len <= 0) continue;
        const dash = len * clamped;
        path.setAttribute("stroke-width", String(strokeWidth));
        path.setAttribute("stroke-dasharray", `${dash} ${len}`);
        path.setAttribute("stroke-linecap", dash > 0.01 ? "round" : "butt");
        path.style.visibility = dash > 0.01 ? "visible" : "hidden";
      }
    };

    const desktopLeftStem = collectPaths(desktopSvg, "path.we-opt-stage1");
    const desktopLeftHead = collectPaths(desktopSvg, "path.we-opt-head-left");
    const desktopRightStem = collectPaths(desktopSvg, "path.we-opt-stage2");
    const desktopRightHead = collectPaths(desktopSvg, "path.we-opt-head-right");

    const portraitLeftStem = collectPaths(portraitSvg, "path.we-opt-stage1");
    const portraitLeftHead = collectPaths(portraitSvg, "path.we-opt-head-left");
    const portraitRightStem = collectPaths(portraitSvg, "path.we-opt-stage2");
    const portraitRightHead = collectPaths(portraitSvg, "path.we-opt-head-right");

    const isPortraitLayout = () =>
      window.innerWidth <= 1023 || window.innerWidth <= window.innerHeight;

    const computeStickyTop = () => {
      const winH = window.innerHeight;
      if (isPortraitLayout()) {
        return Math.max(0, Math.min(36, Math.round((winH - panelEl.offsetHeight) / 2)));
      }
      return Math.max(-16, Math.min(0, Math.round((winH - panelEl.offsetHeight) / 2)));
    };

    if (reducedMotion) {
      noNeedEl.classList.add("come-in", "is-pointed");
      servicesEl.classList.add("come-in", "is-pointed");
      const portrait = isPortraitLayout();
      paintPaths(portrait ? portraitLeftStem : desktopLeftStem, 1, portrait ? PORTRAIT_STROKE_WIDTH : DESKTOP_STROKE_WIDTH);
      paintPaths(portrait ? portraitLeftHead : desktopLeftHead, 1, portrait ? PORTRAIT_STROKE_WIDTH : DESKTOP_STROKE_WIDTH);
      paintPaths(portrait ? portraitRightStem : desktopRightStem, 1, portrait ? PORTRAIT_STROKE_WIDTH : DESKTOP_STROKE_WIDTH);
      paintPaths(portrait ? portraitRightHead : desktopRightHead, 1, portrait ? PORTRAIT_STROKE_WIDTH : DESKTOP_STROKE_WIDTH);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const D = Math.max(0.5, videoDuration || MEASURED_VIDEO_DURATION);
      const scale = D / MEASURED_VIDEO_DURATION;
      const maxVideoTime = Math.max(0.1, D - 0.03);

      const scrubState = {
        time: 0,
        leftStem: 0,
        leftHead: 0,
        rightStem: 0,
        rightHead: 0,
      };

      let lastPortrait: boolean | null = null;
      let lastLS = -1;
      let lastLH = -1;
      let lastRS = -1;
      let lastRH = -1;

      const applySyncFrame = () => {
        const portrait = isPortraitLayout();
        const sw = portrait ? PORTRAIT_STROKE_WIDTH : DESKTOP_STROKE_WIDTH;
        if (lastPortrait !== portrait) {
          lastPortrait = portrait;
          desktopSvg.style.display = portrait ? "none" : "";
          portraitSvg.style.display = portrait ? "" : "none";
          lastLS = -1;
          lastLH = -1;
          lastRS = -1;
          lastRH = -1;
        }

        const ls = Number(scrubState.leftStem.toFixed(4));
        const lh = Number(scrubState.leftHead.toFixed(4));
        const rs = Number(scrubState.rightStem.toFixed(4));
        const rh = Number(scrubState.rightHead.toFixed(4));

        if (ls !== lastLS) {
          lastLS = ls;
          paintPaths(portrait ? portraitLeftStem : desktopLeftStem, ls, sw);
        }
        if (lh !== lastLH) {
          lastLH = lh;
          paintPaths(portrait ? portraitLeftHead : desktopLeftHead, lh, sw);
        }
        if (rs !== lastRS) {
          lastRS = rs;
          paintPaths(portrait ? portraitRightStem : desktopRightStem, rs, sw);
        }
        if (rh !== lastRH) {
          lastRH = rh;
          paintPaths(portrait ? portraitRightHead : desktopRightHead, rh, sw);
        }

        // Business Benefits & Optimization Areas remain readable while emphasizing when pointed at
        noNeedEl.classList.add("come-in");
        servicesEl.classList.add("come-in");
        noNeedEl.classList.toggle("is-pointed", scrubState.time >= LEFT_GESTURE_START * scale);
        servicesEl.classList.toggle("is-pointed", scrubState.time >= RIGHT_GESTURE_START * scale);
      };

      let stickyTop = computeStickyTop();
      panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);
      applySyncFrame();

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: bodyEl,
          start: () => {
            stickyTop = computeStickyTop();
            panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);
            return `top ${stickyTop}px`;
          },
          end: () => `+=${Math.max(1, bodyEl.offsetHeight - panelEl.offsetHeight)}`,
          scrub: 0.25,
          invalidateOnRefresh: true,
          onEnter: () => {
            isActiveScrollRef.current = true;
            setShouldLoadVideo(true);
          },
          onEnterBack: () => {
            isActiveScrollRef.current = true;
            setShouldLoadVideo(true);
          },
          onLeave: () => {
            isActiveScrollRef.current = false;
            stopDriverPlayback();
          },
          onLeaveBack: () => {
            isActiveScrollRef.current = false;
            targetTimeRef.current = 0;
            stopDriverPlayback();
          },
          onRefresh: () => {
            stickyTop = computeStickyTop();
            panelEl.style.setProperty("--we-opt-sticky-top", `${stickyTop}px`);
            applySyncFrame();
          },
        },
        onUpdate: () => {
          targetTimeRef.current = scrubState.time;
          applySyncFrame();
        },
      });

      // 1. Video playback mapped strictly to scroll across 0 -> D (7.00s)
      masterTl.to(scrubState, { time: maxVideoTime, duration: D, ease: "none" }, 0);

      // 2. Left pointing gesture -> Left arrow draw (1.10s -> 1.75s) + arrowhead bloom (1.72s -> 1.98s)
      masterTl
        .to(
          scrubState,
          { leftStem: 1, duration: 0.65 * scale, ease: "power2.out" },
          LEFT_GESTURE_START * scale
        )
        .to(
          scrubState,
          { leftHead: 1, duration: 0.26 * scale, ease: "power2.out" },
          1.72 * scale
        );

      // 3. Right pointing gesture -> Right arrow draw (3.62s -> 4.32s) + arrowhead bloom (4.28s -> 4.56s)
      masterTl
        .to(
          scrubState,
          { rightStem: 1, duration: 0.7 * scale, ease: "power2.out" },
          RIGHT_GESTURE_START * scale
        )
        .to(
          scrubState,
          { rightHead: 1, duration: 0.28 * scale, ease: "power2.out" },
          4.28 * scale
        );

      // Hybrid 60fps video scrub loop (sequential playbackRate forward + coalesced Blob reverse seek)
      const onTick = (_time: number, deltaMs: number) => {
        const video = videoRef.current;
        if (!video || video.readyState < 1 || document.hidden) return;

        const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16.67) / 1000));
        const alpha = 1 - Math.exp(-14 * dt);
        smoothedTimeRef.current += (targetTimeRef.current - smoothedTimeRef.current) * alpha;

        if (Math.abs(targetTimeRef.current - smoothedTimeRef.current) <= 0.004) {
          smoothedTimeRef.current = targetTimeRef.current;
        }

        const diff = smoothedTimeRef.current - video.currentTime;
        const targetDiff = targetTimeRef.current - video.currentTime;

        if (Math.abs(targetDiff) <= 0.015 && Math.abs(diff) <= 0.015) {
          stopDriverPlayback();
          return;
        }

        if (video.currentTime >= maxVideoTime && diff >= 0) {
          stopDriverPlayback();
          return;
        }

        if (
          isActiveScrollRef.current &&
          diff > 0.015 &&
          diff < 0.75 &&
          canUsePlaybackRateRef.current &&
          !isSeekingRef.current &&
          !video.seeking &&
          video.readyState >= 2
        ) {
          const rate = Math.min(4.0, Math.max(0.25, diff * 12));
          video.playbackRate = rate;
          allowDriverPlayRef.current = true;
          if (video.paused) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch((error: unknown) => {
                if (!(error instanceof DOMException && error.name === "AbortError")) {
                  canUsePlaybackRateRef.current = false;
                  allowDriverPlayRef.current = false;
                  seekToTime(smoothedTimeRef.current);
                }
              });
            }
          }
          return;
        }

        stopDriverPlayback();
        seekToTime(smoothedTimeRef.current);
      };

      gsap.ticker.add(onTick);

      return () => {
        gsap.ticker.remove(onTick);
        stopDriverPlayback();
        masterTl.scrollTrigger?.kill();
        masterTl.kill();
      };
    }, bodyEl);

    return () => {
      ctx.revert();
    };
  }, [copy, reducedMotion, seekToTime, stopDriverPlayback, videoDuration]);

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
                <span className="font-inherit">{copy.highlightWord}</span>{" "}
                {copy.suffix}
              </h3>

              <div ref={detailsRef} className="optimize-detailes builstry-weopt-stage">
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

                <div className="we-opt-video-col">
                  <div className="we-opt-video-stage">
                    <div ref={videoMaskRef} className="builstry-weopt-video-mask">
                      <img
                        className="builstry-weopt-video-poster"
                        src={WEOPT_POSTER_SRC}
                        alt=""
                        width={720}
                        height={1280}
                        aria-hidden="true"
                        style={{ opacity: reducedMotion || !hasDecodedFrame ? 1 : 0 }}
                      />
                      {!reducedMotion && (
                        <video
                          ref={videoRef}
                          className="builstry-weopt-video"
                          src={videoSrc}
                          poster={WEOPT_POSTER_SRC}
                          muted
                          playsInline
                          preload="metadata"
                          disablePictureInPicture
                          aria-label="Scroll-synchronized presenter pointing to Builstry business benefits and optimization areas"
                        />
                      )}
                    </div>

                    <div className="we-opt-path-portrait-wrap" aria-hidden="true">
                      <svg
                        ref={portraitSvgRef}
                        viewBox="0 0 360 310"
                        className="portraitSvg orange-stroke"
                      >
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
                  </div>
                </div>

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

                <div className="we-opt-path-desktop-wrap" aria-hidden="true">
                  <svg
                    ref={desktopSvgRef}
                    viewBox="0 0 1200 175"
                    className="desktopSvg orange-stroke"
                  >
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hiw-fader-tracker hiw-fader-tracker-1" />
    </div>
  );
}
