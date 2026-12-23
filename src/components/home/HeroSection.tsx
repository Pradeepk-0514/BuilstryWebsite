import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  HERO_FADER_1_DESKTOP,
  HERO_FADER_1_PORTRAIT,
  HERO_FADER_2_DESKTOP,
  HERO_FADER_2_PORTRAIT,
} from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";
import { gsap } from "../../lib/gsap";
import { buildRoute } from "../../lib/router";
import type { Lang } from "../../types/site";
import { AuditButton } from "../common/AuditButton";

interface HeroSectionProps {
  lang: Lang;
  copy: SiteCopy["hero"];
  auditTitle: string;
  isPreloadFinished: boolean;
  onNavigate: (href: string) => void;
  children?: ReactNode;
}

const PILLARS = [
  { key: "tech", label: "Technology", color: "#ff0000" },
  { key: "growth", label: "Business Growth", color: "#c2df0a" },
  { key: "edtech", label: "EdTech", color: "#8b35ce" },
] as const;

const HERO_VIDEO_SRC = "/video/hero-character-walk.mp4";
const HERO_POSTER_SRC = "/img/hero-character-poster.webp";
const MEASURED_VIDEO_DURATION = 8;

const IVORY_THEME_VARS: Record<string, string> = {
  "--hero-bg": "#FAEBD3",
  "--hero-fg": "#1C1D23",
  "--hero-pill-bg": "rgba(28, 29, 35, 0.07)",
  "--hero-pill-border": "rgba(28, 29, 35, 0.18)",
  "--hero-cta-bg": "#1C1D23",
  "--hero-cta-fg": "#F7F4E9",
  "--hero-cta-border": "#1C1D23",
  "--hero-sec-border": "#1C1D23",
};

export function HeroSection({
  lang,
  copy,
  auditTitle,
  isPreloadFinished,
  onNavigate,
  children,
}: HeroSectionProps) {
  const heroRootRef = useRef<HTMLDivElement | null>(null);
  const pinWrapRef = useRef<HTMLDivElement | null>(null);
  const heroBodyRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const heroGridRef = useRef<HTMLDivElement | null>(null);
  const textBlockRef = useRef<HTMLDivElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const videoMaskRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroPlaceholderRef = useRef<HTMLDivElement | null>(null);

  const durationRef = useRef(MEASURED_VIDEO_DURATION);
  const targetTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const pendingTimeRef = useRef<number | null>(null);
  const allowDriverPlayRef = useRef(false);
  const canUsePlaybackRateRef = useRef(true);
  const isActiveScrollRef = useRef(false);

  const [wordReady, setWordReady] = useState(false);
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

  // Offscreen toggle when hero is scrolled out of view
  useEffect(() => {
    const placeholder = heroPlaceholderRef.current;
    const body = heroBodyRef.current;
    if (!placeholder || !body) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          body.classList.toggle("is-offscreen", !entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );
    observer.observe(placeholder);
    return () => observer.disconnect();
  }, []);

  // Buffer the 2.5MB hero MP4 into an in-memory Blob URL for instant, stutter-free forward & reverse scrubbing
  useEffect(() => {
    if (reducedMotion) return undefined;

    const controller = new AbortController();
    let objectUrl: string | null = null;
    let active = true;

    const fallbackTimer = window.setTimeout(() => {
      if (active) {
        setVideoSrc((prev) => prev ?? HERO_VIDEO_SRC);
      }
    }, 900);

    fetch(HERO_VIDEO_SRC, { signal: controller.signal })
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
        setVideoSrc(HERO_VIDEO_SRC);
      });

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [reducedMotion]);

  // Video metadata & seek queue handlers (never allow independent playback)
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

  // Entrance Choreography + Unified Scroll-Synchronized Video & Theme Timeline
  useLayoutEffect(() => {
    const heroRoot = heroRootRef.current;
    const pinWrap = pinWrapRef.current;
    const inner = heroInnerRef.current;
    const textBlock = textBlockRef.current;
    const visualWrap = visualWrapRef.current;
    const videoMask = videoMaskRef.current;
    if (!heroRoot || !pinWrap || !inner || !textBlock || !visualWrap || !videoMask) return undefined;

    if (reducedMotion) {
      setWordReady(true);
      gsap.set(heroRoot, IVORY_THEME_VARS);
      gsap.set(videoMask, { opacity: 1 });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const pillarPills = gsap.utils.toArray<HTMLElement>(".builstry-pillar-pill", textBlock);
      const headingLines = gsap.utils.toArray<HTMLElement>(".mp-hero-heading .h1-line", textBlock);
      const subLines = gsap.utils.toArray<HTMLElement>(".mp-hero-sub .hero-sub-line", textBlock);
      const ctaItems = gsap.utils.toArray<HTMLElement>(".builstry-hero-ctas > *", textBlock);

      if (isPreloadFinished) {
        setWordReady(true);

        const entranceTl = gsap.timeline({
          defaults: { ease: "power3.out", overwrite: "auto" },
        });

        entranceTl
          .fromTo(inner, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0)
          .fromTo(
            pillarPills,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 },
            0.08
          )
          .fromTo(
            headingLines,
            { y: 28, opacity: 0, clipPath: "inset(0 0 100% 0)" },
            { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.68, stagger: 0.08 },
            0.14
          )
          .fromTo(
            subLines,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, stagger: 0.07 },
            0.34
          )
          .fromTo(
            ctaItems,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 },
            0.44
          )
          .fromTo(
            videoMask,
            { opacity: 0.25, scale: 1.03 },
            { opacity: 1, scale: 1, duration: 0.9, ease: "power3.out" },
            0.18
          );
      }

      // Reset initial warm ivory theme CSS variables cleanly
      gsap.set(heroRoot, IVORY_THEME_VARS);
      heroRoot.style.setProperty("--hero-dark", "0");

      // Single synchronized timeline mapped directly to measured video timestamps (8.00s):
      // 0.00s - 0.64s : Warm Ivory (#FAEBD3), Dark ink text (#1C1D23)
      // 0.64s -> 2.75s: Smooth transition -> Pure Black (#000000), White text (#FFFFFF)
      // 2.75s - 6.40s : Pure Black (#000000), White text (#FFFFFF)
      // 6.40s -> 7.68s: Smooth transition -> Warm Ivory (#FAEBD3), Dark ink text (#1C1D23)
      // 7.68s -> 8.00s: Settles to section pastel (#F7F4E9) meeting ChallengesSection seamlessly
      const D = Math.max(0.5, videoDuration || MEASURED_VIDEO_DURATION);
      const scale = D / MEASURED_VIDEO_DURATION;
      const maxVideoTime = Math.max(0.1, D - 0.03);

      const scrubState = { time: 0 };
      const themeProxy = { dark: 0, textDark: 0, pastel: 0 };

      const mixBg = gsap.utils.interpolate("#FAEBD3", "#000000");
      const mixPastel = gsap.utils.interpolate("#FAEBD3", "#F7F4E9");
      const mixFg = gsap.utils.interpolate("#1C1D23", "#FFFFFF");
      const mixPillBg = gsap.utils.interpolate(
        "rgba(28, 29, 35, 0.07)",
        "rgba(255, 255, 255, 0.12)"
      );
      const mixPillBorder = gsap.utils.interpolate(
        "rgba(28, 29, 35, 0.18)",
        "rgba(255, 255, 255, 0.28)"
      );
      const mixCtaBg = gsap.utils.interpolate("#1C1D23", "#FFFFFF");
      const mixCtaFg = gsap.utils.interpolate("#F7F4E9", "#000000");
      const mixSecBorder = gsap.utils.interpolate(
        "#1C1D23",
        "rgba(255, 255, 255, 0.72)"
      );

      const applyTheme = () => {
        const bg =
          themeProxy.pastel > 0
            ? mixPastel(themeProxy.pastel)
            : mixBg(themeProxy.dark);
        const ctaBg = mixCtaBg(themeProxy.textDark);
        heroRoot.style.setProperty("--hero-bg", bg);
        heroRoot.style.setProperty("--hero-dark", String(themeProxy.dark));
        heroRoot.style.setProperty("--hero-fg", mixFg(themeProxy.textDark));
        heroRoot.style.setProperty("--hero-pill-bg", mixPillBg(themeProxy.textDark));
        heroRoot.style.setProperty(
          "--hero-pill-border",
          mixPillBorder(themeProxy.textDark)
        );
        heroRoot.style.setProperty("--hero-cta-bg", ctaBg);
        heroRoot.style.setProperty("--hero-cta-fg", mixCtaFg(themeProxy.textDark));
        heroRoot.style.setProperty("--hero-cta-border", ctaBg);
        heroRoot.style.setProperty(
          "--hero-sec-border",
          mixSecBorder(themeProxy.textDark)
        );
      };

      applyTheme();

      const endDist = () =>
        `+=${Math.max(1, pinWrap.offsetHeight - (heroBodyRef.current?.offsetHeight || window.innerHeight))}`;

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrap,
          start: "top top",
          end: endDist,
          scrub: 0.25,
          invalidateOnRefresh: true,
          onEnter: () => {
            isActiveScrollRef.current = true;
          },
          onEnterBack: () => {
            isActiveScrollRef.current = true;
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
          onUpdate: (self) => {
            const p = self.progress;
            const active =
              p < 0.14
                ? "none"
                : p < 0.38
                ? "tech"
                : p < 0.62
                ? "growth"
                : p < 0.84
                ? "edtech"
                : "all";
            pillarPills.forEach((pill) => {
              const k = pill.dataset.pillar;
              const isOn = active === "all" || k === active;
              pill.classList.toggle("is-active", isOn && active !== "none");
              pill.classList.toggle("is-dimmed", active !== "none" && active !== "all" && !isOn);
            });
          },
        },
        onUpdate: () => {
          targetTimeRef.current = scrubState.time;
          applyTheme();
        },
      });

      // 1. Video playback progress across full 0 -> D timeline
      masterTl.to(scrubState, { time: maxVideoTime, duration: D, ease: "none" }, 0);

      // 2 & 3. Background & Typography transitions pinned to exact video transition timestamps
      masterTl
        .to(
          themeProxy,
          {
            dark: 1,
            duration: 2.11 * scale,
            ease: "power2.in",
          },
          0.64 * scale
        )
        .to(
          themeProxy,
          {
            textDark: 1,
            duration: 0.9 * scale,
            ease: "power2.inOut",
          },
          1.65 * scale
        )
        .to(
          themeProxy,
          {
            dark: 0,
            duration: 1.28 * scale,
            ease: "power1.inOut",
          },
          6.4 * scale
        )
        .to(
          themeProxy,
          {
            pastel: 1,
            duration: 0.32 * scale,
            ease: "none",
          },
          7.68 * scale
        )
        .to(
          themeProxy,
          {
            textDark: 0,
            duration: 0.85 * scale,
            ease: "power2.inOut",
          },
          6.75 * scale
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

      // Seamless depth-based Hero-to-Logistics exit transition as Hero unpins
      const heroGrid = heroGridRef.current;
      const exitTl = heroGrid
        ? gsap.timeline({
            scrollTrigger: {
              trigger: pinWrap,
              start: () => "bottom bottom",
              end: () => "bottom top",
              scrub: 0.35,
              invalidateOnRefresh: true,
            },
          })
        : null;

      if (exitTl && heroGrid) {
        exitTl.fromTo(
          heroGrid,
          { scale: 1, y: 0, opacity: 1 },
          { scale: 0.94, y: -36, opacity: 0.14, ease: "none" }
        );
      }

      return () => {
        gsap.ticker.remove(onTick);
        stopDriverPlayback();
        exitTl?.scrollTrigger?.kill();
        exitTl?.kill();
        masterTl.scrollTrigger?.kill();
        masterTl.kill();
      };
    }, heroRootRef);

    return () => {
      ctx.revert();
    };
  }, [isPreloadFinished, lang, reducedMotion, seekToTime, stopDriverPlayback, videoDuration]);

  return (
    <div
      ref={heroRootRef}
      className="section-prlx mainpage-hero builstry-hero-themed _overflow-hidden _offset-shader"
      style={{ opacity: 1, pointerEvents: "auto", ...IVORY_THEME_VARS } as CSSProperties}
    >
      <div ref={pinWrapRef} className="builstry-hero-pin-wrap">
        <div ref={heroPlaceholderRef} className="mp-hero-placeholder" />
        <div ref={heroBodyRef} className="mp-hero-body builstry-hero-body">
          <div ref={heroInnerRef} className="mp-hero-inner builstry-hero-inner">
            <div ref={heroGridRef} className="mp-hero-inner-wrap builstry-hero-grid">
              {/* Left Column: Pillar Labels, Headline, Paragraph & CTAs */}
              <div ref={textBlockRef} className="mp-hero-text-block builstry-hero-left">
                <div className="builstry-pillar-pills" aria-label="Three Builstry pillars">
                  {PILLARS.map((pillar) => (
                    <span
                      key={pillar.key}
                      data-pillar={pillar.key}
                      className="builstry-pillar-pill poppins-extrabold"
                    >
                      <span
                        className="builstry-pillar-dot"
                        style={{ backgroundColor: pillar.color }}
                        aria-hidden="true"
                      />
                      {pillar.label}
                    </span>
                  ))}
                </div>

                <h1 className="mp-hero-heading poppins-extrabold">
                  <div className="h1-line">{copy.lines[0]}</div>
                  <div className="h1-line">{copy.lines[1]}</div>
                  <div className="h1-line">
                    <div
                      className={`hero-optimization-word${wordReady ? " hero-optimization-word-ready" : ""}`}
                    >
                      {copy.lines[2]}
                    </div>
                  </div>
                </h1>

                <div className="mp-hero-sub instrument-serif-regular">
                  <div className="hero-sub-line">{copy.subLines[0]}</div>
                  <div className="hero-sub-line">{copy.subLines[1]}</div>
                </div>

                <div className="mp-hero-btn builstry-hero-ctas">
                  <AuditButton
                    href={buildRoute("audit", lang)}
                    label={copy.cta}
                    title={auditTitle}
                    className="mp-hero-cta poppins-extrabold cursor-pointer magic-link"
                    onNavigate={onNavigate}
                  />
                  <a
                    href="#challenges"
                    className="builstry-secondary-cta poppins-extrabold cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById("challenges")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    Explore ↓
                  </a>
                </div>
              </div>

              {/* Right Column: Scroll-Synchronized 3D Character Video */}
              <div ref={visualWrapRef} className="mp-hero-media builstry-hero-visual">
                <div className="builstry-hero-video-stage">
                  <div ref={videoMaskRef} className="builstry-hero-video-mask">
                    <img
                      src={HERO_POSTER_SRC}
                      alt="Builstry character walking forward"
                      width={720}
                      height={1280}
                      decoding="async"
                      fetchPriority="high"
                      className={`builstry-hero-video-poster${
                        !reducedMotion && hasDecodedFrame ? " is-hidden" : ""
                      }`}
                    />
                    <video
                      ref={videoRef}
                      src={!reducedMotion ? videoSrc : undefined}
                      poster={HERO_POSTER_SRC}
                      muted
                      playsInline
                      preload={!reducedMotion ? "auto" : "none"}
                      disablePictureInPicture
                      aria-label="3D character walking forward and crossing arms as theme shifts from warm ivory to black and back"
                      className={`builstry-hero-video magic-preload${
                        !reducedMotion && hasDecodedFrame ? " is-ready" : ""
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="mp-hero-scroll" aria-hidden="true">
                <div className="mp-hero-scroll-track">
                  <span className="mp-hero-scroll-text poppins-extrabold">
                    {copy.scrollLabel}
                  </span>
                  <span className="mp-hero-scroll-sep" />
                  <span className="mp-hero-scroll-text poppins-extrabold">
                    {copy.scrollLabel}
                  </span>
                  <span className="mp-hero-scroll-sep" />
                  <span className="mp-hero-scroll-text poppins-extrabold">
                    {copy.scrollLabel}
                  </span>
                  <span className="mp-hero-scroll-sep" />
                </div>
              </div>
            </div>

            <div
              className="prlx mp-hero-fader"
              data-path-paint=""
              data-tracker="true"
              data-trackerfrom="0"
              data-trackerto="1"
              data-min-stroke="10"
              data-trackeprecisionlevel="4"
              data-begin="100%"
              data-someonesborders=".mp-hero-placeholder"
            >
              <svg
                viewBox="0 0 1320 670"
                preserveAspectRatio="none"
                className="desktopSvg orange-stroke"
                style={{ transform: "rotate3d(0,0,1,180deg)" }}
              >
                <path
                  d={HERO_FADER_1_DESKTOP}
                  strokeLinecap="butt"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 475 800"
                preserveAspectRatio="none"
                className="portraitSvg orange-stroke"
                style={{ transform: "rotate3d(0,0,1,180deg)" }}
              >
                <path
                  d={HERO_FADER_1_PORTRAIT}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div
              className="prlx mp-hero-fader"
              data-path-paint=""
              data-tracker="true"
              data-trackerfrom="0"
              data-trackerto="1"
              data-min-stroke="10"
              data-max-stroke="210"
              data-trackeprecisionlevel="4"
              data-begin="110%"
              data-end="120%"
              data-someonesborders=".mp-hero-placeholder"
            >
              <svg
                viewBox="0 0 1320 670"
                preserveAspectRatio="none"
                className="desktopSvg"
              >
                <path
                  d={HERO_FADER_2_DESKTOP}
                  strokeLinecap="butt"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 475 800"
                preserveAspectRatio="none"
                className="portraitSvg"
              >
                <path
                  d={HERO_FADER_2_PORTRAIT}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}
