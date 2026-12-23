import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import type { SiteCopy } from "../../data/translations";

interface WhyNotInternallySectionProps {
  copy?: SiteCopy["whyNotInternally"];
}

// Curated trim windows (seconds) from each 8s 1280x720 source video
const BEFORE_START = 1.0;
const BEFORE_END = 5.5;
const AFTER_START = 1.5;
const AFTER_END = 7.2;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function createKeyedVideoController(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  initialTime: number
) {
  const outCtx = canvas.getContext("2d", { alpha: true });
  const offscreen = document.createElement("canvas");
  let offCtx: CanvasRenderingContext2D | null = null;
  let pendingTime: number | null = initialTime;
  let lastRenderedTime = -1;

  const renderFrame = () => {
    if (!outCtx || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
    if (Math.abs(video.currentTime - lastRenderedTime) < 0.004) return;
    lastRenderedTime = video.currentTime;

    const w = video.videoWidth;
    const h = video.videoHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (offscreen.width !== w || offscreen.height !== h) {
      offscreen.width = w;
      offscreen.height = h;
      offCtx = offscreen.getContext("2d", { willReadFrequently: true });
    }
    if (!offCtx) return;

    offCtx.drawImage(video, 0, 0, w, h);
    const img = offCtx.getImageData(0, 0, w, h);
    const d = img.data;

    const sample = (x: number, y: number) => {
      const i = (y * w + x) * 4;
      return [d[i], d[i + 1], d[i + 2]];
    };
    const tl = sample(16, 16);
    const tc = sample(w >> 1, 16);
    const tr = sample(w - 16, 16);

    // Key out warm studio backdrop above/around the desk while preserving white shirts, skin, and desk items
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const tx = x / (w - 1);
        let bgR: number, bgG: number, bgB: number;
        if (tx < 0.5) {
          const u = tx * 2;
          bgR = tl[0] + (tc[0] - tl[0]) * u;
          bgG = tl[1] + (tc[1] - tl[1]) * u;
          bgB = tl[2] + (tc[2] - tl[2]) * u;
        } else {
          const u = (tx - 0.5) * 2;
          bgR = tc[0] + (tr[0] - tc[0]) * u;
          bgG = tc[1] + (tr[1] - tc[1]) * u;
          bgB = tc[2] + (tr[2] - tc[2]) * u;
        }
        const idx = (y * w + x) * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
        const isWarmStudio = r > 224 && r > g && g > b && r - b >= 24 && r - b <= 56;
        if (dist <= 30 || (isWarmStudio && dist <= 46)) {
          d[idx + 3] = 0;
        } else if (dist < 58) {
          d[idx + 3] = Math.round(((dist - 30) / 28) * 255);
        }
      }
    }
    outCtx.putImageData(img, 0, 0);
  };

  const seekTo = (timeSec: number) => {
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
    const clamped = Math.max(0, Math.min(dur - 0.02, timeSec));
    pendingTime = clamped;
    if (video.readyState < 2) return;
    if (Math.abs(video.currentTime - clamped) < 0.012) return;
    if (video.seeking) return;
    pendingTime = null;
    video.currentTime = clamped;
  };

  const onSeeked = () => {
    renderFrame();
    if (pendingTime !== null && video.readyState >= 2) {
      const next = pendingTime;
      pendingTime = null;
      if (Math.abs(video.currentTime - next) >= 0.012) {
        video.currentTime = next;
      }
    }
  };

  const onLoadedData = () => {
    if (pendingTime !== null) {
      const next = pendingTime;
      pendingTime = null;
      video.currentTime = next;
    } else {
      renderFrame();
    }
  };

  video.pause();
  video.addEventListener("seeked", onSeeked);
  video.addEventListener("loadeddata", onLoadedData);
  if (video.readyState >= 2) onLoadedData();

  return {
    seekTo,
    destroy: () => {
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadeddata", onLoadedData);
    },
  };
}

export function WhyNotInternallySection(_props: WhyNotInternallySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const beforeCardRef = useRef<HTMLDivElement | null>(null);
  const afterCardRef = useRef<HTMLDivElement | null>(null);
  const beforeVideoRef = useRef<HTMLVideoElement | null>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const afterVideoRef = useRef<HTMLVideoElement | null>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const desktopPathRef = useRef<SVGPathElement | null>(null);
  const desktopHeadRef = useRef<SVGPathElement | null>(null);
  const mobilePathRef = useRef<SVGPathElement | null>(null);
  const mobileHeadRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const bv = beforeVideoRef.current;
    const av = afterVideoRef.current;
    if (!section || !bv || !av) return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            bv.preload = "auto";
            av.preload = "auto";
            if (bv.readyState === 0) bv.load();
            if (av.readyState === 0) av.load();
            preloadObserver.disconnect();
          }
        }
      },
      { rootMargin: "1600px 0px" }
    );
    preloadObserver.observe(section);
    return () => preloadObserver.disconnect();
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const beforeCard = beforeCardRef.current;
    const afterCard = afterCardRef.current;
    const bv = beforeVideoRef.current;
    const bc = beforeCanvasRef.current;
    const av = afterVideoRef.current;
    const ac = afterCanvasRef.current;
    if (!section || !beforeCard || !afterCard || !bv || !bc || !av || !ac) return;

    const beforeCtrl = createKeyedVideoController(bv, bc, BEFORE_START);
    const afterCtrl = createKeyedVideoController(av, ac, AFTER_START);

    const paths = [
      desktopPathRef.current,
      desktopHeadRef.current,
      mobilePathRef.current,
      mobileHeadRef.current,
    ].filter((p): p is SVGPathElement => Boolean(p));

    const pathLengths = paths.map((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = String(len);
      return len;
    });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      beforeCtrl.seekTo(BEFORE_END);
      afterCtrl.seekTo(AFTER_END);
      gsap.set(afterCard, { opacity: 1, scale: 1 });
      paths.forEach((p) => {
        p.style.strokeDashoffset = "0";
      });
      return () => {
        beforeCtrl.destroy();
        afterCtrl.destroy();
      };
    }

    const applyProgress = (p: number) => {
      // 0.00 - 0.36 : Before video scrubs (struggling with reports -> frustrated look)
      // 0.30 - 0.56 : Arrow draws smoothly from Before -> After
      // 0.46 - 0.62 : After card fades & settles in
      // 0.56 - 0.94 : After video scrubs (confident smile -> arms crossed finishing pose)
      const beforeT = clamp01(p / 0.36);
      const arrowBodyT = clamp01((p - 0.3) / 0.22);
      const arrowHeadT = clamp01((p - 0.48) / 0.08);
      const afterRevealT = clamp01((p - 0.46) / 0.16);
      const afterT = clamp01((p - 0.56) / 0.38);

      beforeCtrl.seekTo(BEFORE_START + (BEFORE_END - BEFORE_START) * beforeT);
      afterCtrl.seekTo(AFTER_START + (AFTER_END - AFTER_START) * afterT);

      paths.forEach((pathEl, idx) => {
        const len = pathLengths[idx];
        const isHead = pathEl === desktopHeadRef.current || pathEl === mobileHeadRef.current;
        const t = isHead ? arrowHeadT : arrowBodyT;
        pathEl.style.strokeDashoffset = String(len * (1 - t));
      });

      afterCard.style.opacity = String(0.18 + afterRevealT * 0.82);
      const scale = 0.96 + afterRevealT * 0.04;
      afterCard.style.transform = `translate3d(0, ${(1 - afterRevealT) * 14}px, 0) scale(${scale.toFixed(4)})`;
    };

    applyProgress(0);

    const ctx = gsap.context(() => {
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyProgress(self.progress),
          onRefresh: (self) => applyProgress(self.progress),
        },
      });
    }, sectionRef);

    return () => {
      beforeCtrl.destroy();
      afterCtrl.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="section-prlx section-pastel builstry-transform-section"
      aria-label="Before and After Business Transformation"
    >
      <div className="builstry-transform-stage">
        <div className="builstry-transform-grid">
          {/* BEFORE: Confused Businessman */}
          <div ref={beforeCardRef} className="builstry-transform-panel is-before">
            <div className="builstry-transform-badge poppins-extrabold">BEFORE</div>
            <div className="builstry-transform-media-wrap">
              <video
                ref={beforeVideoRef}
                muted
                playsInline
                preload="metadata"
                id="builstry-before-video"
                style={{ display: "none" }}
              >
                <source src="/video/before-confused.mp4" type="video/mp4" />
              </video>
              <canvas
                ref={beforeCanvasRef}
                width={1280}
                height={720}
                className="builstry-transform-canvas"
                aria-label="Confused businessman struggling with reports"
              />
            </div>
            <p className="builstry-transform-caption instrument-serif-regular">
              Scattered reports &amp; unclear bottlenecks
            </p>
          </div>

          {/* Connecting Animated Arrow (inspired by Who We Are path-paint) */}
          <div className="builstry-transform-arrow" aria-hidden="true">
            <svg
              viewBox="0 0 220 96"
              fill="none"
              className="builstry-transform-arrow-desktop"
            >
              <path
                ref={desktopPathRef}
                d="M12 64 C 68 18, 148 18, 200 52"
                stroke="#1c1d23"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                ref={desktopHeadRef}
                d="M184 36 L 204 54 L 180 62"
                stroke="#c5eb22"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              viewBox="0 0 96 110"
              fill="none"
              className="builstry-transform-arrow-mobile"
            >
              <path
                ref={mobilePathRef}
                d="M38 10 C 72 38, 72 68, 46 96"
                stroke="#1c1d23"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                ref={mobileHeadRef}
                d="M34 80 L 45 100 L 62 84"
                stroke="#c5eb22"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* AFTER: Confident Businessman */}
          <div ref={afterCardRef} className="builstry-transform-panel is-after">
            <div className="builstry-transform-badge is-lime poppins-extrabold">AFTER</div>
            <div className="builstry-transform-media-wrap">
              <video
                ref={afterVideoRef}
                muted
                playsInline
                preload="metadata"
                id="builstry-after-video"
                style={{ display: "none" }}
              >
                <source src="/video/after-confident.mp4" type="video/mp4" />
              </video>
              <canvas
                ref={afterCanvasRef}
                width={1280}
                height={720}
                className="builstry-transform-canvas"
                aria-label="Confident businessman after optimizing operations"
              />
            </div>
            <p className="builstry-transform-caption instrument-serif-regular">
              Clear visibility &amp; confident execution
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
