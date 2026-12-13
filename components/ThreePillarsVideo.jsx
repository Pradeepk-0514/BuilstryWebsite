"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const VIDEO_SRC = "/assets/3-pillars-walkthrough.mp4";
const POSTER_SRC = "/assets/3-pillars-walkthrough-poster.webp";
const FALLBACK_DURATION = 8.943;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export default function ThreePillarsVideo() {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const videoRef = useRef(null);

  const durationRef = useRef(FALLBACK_DURATION);
  const targetTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const pendingTimeRef = useRef(null);
  const allowDriverPlayRef = useRef(false);
  const canUsePlaybackRateRef = useRef(true);
  const isActiveRangeRef = useRef(false);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState(undefined);
  const [hasDecodedFirstFrame, setHasDecodedFirstFrame] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia(REDUCED_MOTION_QUERY).matches;
  });

  const stopDriverPlayback = useCallback(() => {
    allowDriverPlayRef.current = false;
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
  }, []);

  // Coalesced frame seeker for reverse scrubbing and large jumps.
  const seekToTime = useCallback((targetTime) => {
    const video = videoRef.current;
    if (!video) return;

    const maxTime = Math.max(0, (durationRef.current || FALLBACK_DURATION) - 0.04);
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

  // Track prefers-reduced-motion live.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event) => setReducedMotion(event.matches);

    setReducedMotion(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    }
    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  // Defer downloading the 1080p MP4 until the visitor approaches the section.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || shouldLoad) return undefined;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: "900px 0px", threshold: 0 }
    );

    preloadObserver.observe(wrapper);
    return () => preloadObserver.disconnect();
  }, [shouldLoad]);

  // Preload into an in-memory Blob URL once triggered so forward & reverse scrubbing never hit disk/network I/O stalls.
  useEffect(() => {
    if (!shouldLoad || reducedMotion) return undefined;

    const controller = new AbortController();
    let objectUrl = null;
    let active = true;

    fetch(VIDEO_SRC, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch((error) => {
        if (!active || error?.name === "AbortError") return;
        setResolvedSrc(VIDEO_SRC);
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [shouldLoad, reducedMotion]);

  // Bind media lifecycle handlers and prevent unprompted independent playback.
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
      }
      stopDriverPlayback();
      ScrollTrigger.refresh();
      const target = pendingTimeRef.current ?? targetTimeRef.current ?? 0.001;
      seekToTime(Math.max(0.001, target));
    };

    const onLoadedData = () => {
      stopDriverPlayback();
      setHasDecodedFirstFrame(true);
      if (pendingTimeRef.current !== null) {
        seekToTime(pendingTimeRef.current);
      }
    };

    const onSeeked = () => {
      isSeekingRef.current = false;
      if (!allowDriverPlayRef.current) {
        stopDriverPlayback();
      }
      setHasDecodedFirstFrame(true);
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

  // GSAP ScrollTrigger pinning, fluid entry transition, and 60fps ticker scrub loop.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!wrapper || !stage || !frame) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const setupPinnedScrub = (scrollDistance) => {
        // Softly glide the video frame into full-screen focus as it approaches top: 0.
        gsap.fromTo(
          frame,
          { scale: 0.965, opacity: 0.78 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top 85%",
              end: "top top",
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );

        const updateTargetFromProgress = (progress) => {
          const safeDuration = Math.max(0.1, (durationRef.current || FALLBACK_DURATION) - 0.04);
          targetTimeRef.current = Math.min(safeDuration, Math.max(0, progress * safeDuration));
        };

        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => `+=${scrollDistance}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: true,
          invalidateOnRefresh: true,
          onEnter: () => {
            isActiveRangeRef.current = true;
            setShouldLoad(true);
          },
          onEnterBack: () => {
            isActiveRangeRef.current = true;
          },
          onLeave: () => {
            isActiveRangeRef.current = false;
            stopDriverPlayback();
          },
          onLeaveBack: () => {
            isActiveRangeRef.current = false;
            updateTargetFromProgress(0);
            stopDriverPlayback();
          },
          onUpdate: (self) => updateTargetFromProgress(self.progress),
        });

        const onTick = (_time, deltaMs) => {
          const video = videoRef.current;
          if (!video || video.readyState < 1 || document.hidden) return;

          const maxTime = Math.max(0.1, (durationRef.current || FALLBACK_DURATION) - 0.04);
          const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16.67) / 1000));
          const alpha = 1 - Math.exp(-11 * dt);
          smoothedTimeRef.current += (targetTimeRef.current - smoothedTimeRef.current) * alpha;

          if (Math.abs(targetTimeRef.current - smoothedTimeRef.current) <= 0.004) {
            smoothedTimeRef.current = targetTimeRef.current;
          }

          const diff = smoothedTimeRef.current - video.currentTime;
          const targetDiff = targetTimeRef.current - video.currentTime;

          // Freeze immediately when we have converged on the scroll target.
          if (Math.abs(targetDiff) <= 0.015 && Math.abs(diff) <= 0.015) {
            stopDriverPlayback();
            return;
          }

          // Clamp if currentTime drifted near the loop boundary.
          if (video.currentTime >= maxTime && diff >= 0) {
            stopDriverPlayback();
            return;
          }

          // Smooth sequential forward decode via variable playbackRate when scrolling down.
          if (
            isActiveRangeRef.current &&
            diff > 0.015 &&
            diff < 0.75 &&
            canUsePlaybackRateRef.current &&
            !isSeekingRef.current &&
            !video.seeking &&
            video.readyState >= 2
          ) {
            const rate = Math.min(4.0, Math.max(0.25, diff * 11));
            video.playbackRate = rate;
            allowDriverPlayRef.current = true;
            if (video.paused) {
              const playPromise = video.play();
              if (playPromise && typeof playPromise.catch === "function") {
                playPromise.catch((error) => {
                  if (error?.name !== "AbortError") {
                    canUsePlaybackRateRef.current = false;
                    allowDriverPlayRef.current = false;
                    seekToTime(smoothedTimeRef.current);
                  }
                });
              }
            }
            return;
          }

          // Reverse scrubbing or larger jump: pause and coalesce seek.
          stopDriverPlayback();
          seekToTime(smoothedTimeRef.current);
        };

        gsap.ticker.add(onTick);
        updateTargetFromProgress(st.progress || 0);

        return () => {
          gsap.ticker.remove(onTick);
          stopDriverPlayback();
          st.kill();
        };
      };

      mm.add("(prefers-reduced-motion: reduce)", () => undefined);

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1200px)", () =>
        setupPinnedScrub(4200)
      );

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px) and (max-width: 1199px)", () =>
        setupPinnedScrub(3000)
      );

      mm.add("(prefers-reduced-motion: no-preference) and (max-width: 767px)", () =>
        setupPinnedScrub(1700)
      );

      return () => mm.revert();
    }, wrapper);

    return () => ctx.revert();
  }, [seekToTime, stopDriverPlayback]);

  return (
    <div ref={wrapperRef} className="home-ideas-walkthrough-wrap">
      <div
        ref={stageRef}
        className={`home-ideas-walkthrough-stage${reducedMotion ? " is-reduced-motion" : ""}`}
      >
        <figure className="home-ideas-video-figure">
          <div ref={frameRef} className="home-ideas-video-frame">
            {reducedMotion ? (
              <img
                className="home-ideas-video-poster"
                src={POSTER_SRC}
                alt="Builstry 3-pillar ecosystem connecting Industry Solutions, Business Growth and Building, and Innovation and Community"
                width={1920}
                height={1080}
                loading="lazy"
                decoding="async"
              />
            ) : null}

            <video
              ref={videoRef}
              className={`home-ideas-video${hasDecodedFirstFrame ? " is-ready" : ""}`}
              src={!reducedMotion ? resolvedSrc : undefined}
              muted
              playsInline
              preload={shouldLoad && !reducedMotion ? "auto" : "none"}
              disablePictureInPicture
              aria-label="Scroll-driven 3-pillar ecosystem walkthrough showing Industry Solutions, Business Growth and Building, and Innovation and Community"
            />
          </div>

          <figcaption className="sr-only">
            Scroll-driven walkthrough of Builstry&apos;s three business pillars: Industry Solutions, Business Growth and Building, and Innovation and Community — One Ecosystem. Three Engines.
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
