import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "../../lib/gsap";
import { buildRoute } from "../../lib/router";
import type { Lang } from "../../types/site";
import { AuditButton } from "../common/AuditButton";

interface PrefooterButtonSectionProps {
  lang: Lang;
  ctaLabel: string;
  ctaTitle: string;
  onNavigate: (href: string) => void;
}

export function PrefooterGuy() {
  return null;
}

export function PrefooterSection({
  lang,
  ctaLabel,
  ctaTitle,
  onNavigate,
}: PrefooterButtonSectionProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pendingTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const body = bodyRef.current;
    const video = videoRef.current;
    if (!body || !video) return;

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.preload = "auto";
            if (video.readyState === 0) video.load();
            preloadObserver.disconnect();
          }
        }
      },
      { rootMargin: "1800px 0px" }
    );

    preloadObserver.observe(body);
    return () => preloadObserver.disconnect();
  }, []);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const outCtx = canvas?.getContext("2d", { alpha: true });
    if (!body || !video || !canvas || !outCtx) return;

    // Strictly scroll-controlled seeking (never autoplay)
    video.pause();

    const offscreen = document.createElement("canvas");
    let offCtx: CanvasRenderingContext2D | null = null;
    let lastRenderedTime = -1;

    const renderKeyedFrame = () => {
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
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
      const bl = sample(16, h - 16);
      const bc = sample(w >> 1, h - 16);
      const br = sample(w - 16, h - 56);

      for (let y = 0; y < h; y += 1) {
        const ty = y / (h - 1);
        for (let x = 0; x < w; x += 1) {
          const tx = x / (w - 1);
          let topR: number, topG: number, topB: number;
          let botR: number, botG: number, botB: number;
          if (tx < 0.5) {
            const u = tx * 2;
            topR = tl[0] + (tc[0] - tl[0]) * u;
            topG = tl[1] + (tc[1] - tl[1]) * u;
            topB = tl[2] + (tc[2] - tl[2]) * u;
            botR = bl[0] + (bc[0] - bl[0]) * u;
            botG = bl[1] + (bc[1] - bl[1]) * u;
            botB = bl[2] + (bc[2] - bl[2]) * u;
          } else {
            const u = (tx - 0.5) * 2;
            topR = tc[0] + (tr[0] - tc[0]) * u;
            topG = tc[1] + (tr[1] - tc[1]) * u;
            topB = tc[2] + (tr[2] - tc[2]) * u;
            botR = bc[0] + (br[0] - bc[0]) * u;
            botG = bc[1] + (br[1] - bc[1]) * u;
            botB = bc[2] + (br[2] - bc[2]) * u;
          }
          const bgR = topR + (botR - topR) * ty;
          const bgG = topG + (botG - topG) * ty;
          const bgB = topB + (botB - topB) * ty;
          const idx = (y * w + x) * 4;
          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];
          const dist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
          const isStudioTone =
            r > 176 && r > g && g > b && r - b >= 24 && r - b <= 58;
          if ((x > w - 76 && y > h - 50) || dist <= 40 || (isStudioTone && dist <= 56)) {
            d[idx + 3] = 0;
          } else if (dist < 72) {
            d[idx + 3] = Math.round(((dist - 40) / 32) * 255);
          }
        }
      }
      outCtx.putImageData(img, 0, 0);
    };

    const seekTo = (timeSec: number) => {
      const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
      const clamped = Math.max(0, Math.min(dur - 0.02, timeSec));
      pendingTimeRef.current = clamped;
      if (video.readyState < 2) return;
      if (Math.abs(video.currentTime - clamped) < 0.01) return;
      if (video.seeking) return;
      pendingTimeRef.current = null;
      video.currentTime = clamped;
    };

    const handleSeeked = () => {
      renderKeyedFrame();
      const pending = pendingTimeRef.current;
      if (pending !== null && video.readyState >= 2) {
        pendingTimeRef.current = null;
        if (Math.abs(video.currentTime - pending) >= 0.01) {
          video.currentTime = pending;
        }
      }
    };

    const handleLoadedData = () => {
      const pending = pendingTimeRef.current;
      if (pending !== null) {
        pendingTimeRef.current = null;
        video.currentTime = pending;
      } else {
        renderKeyedFrame();
      }
    };

    video.addEventListener("seeked", handleSeeked);
    video.addEventListener("loadeddata", handleLoadedData);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const applyStatic = () => seekTo(6.8);
      if (video.readyState >= 2) applyStatic();
      else video.addEventListener("loadeddata", applyStatic, { once: true });
      return () => {
        video.removeEventListener("seeked", handleSeeked);
        video.removeEventListener("loadeddata", handleLoadedData);
      };
    }

    const ctx = gsap.context(() => {
      const state = { p: 0 };

      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: body,
          start: "top 68%",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const dur =
              Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
            seekTo(self.progress * (dur - 0.04));
          },
          onRefresh: (self) => {
            const dur =
              Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 8;
            seekTo(self.progress * (dur - 0.04));
          },
        },
      });
    }, body);

    return () => {
      video.removeEventListener("seeked", handleSeeked);
      video.removeEventListener("loadeddata", handleLoadedData);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={bodyRef} className="prefooter-button-body sub-section section-pastel">
      <div className="prefooter-button builstry-prefooter-stage">
        <div className="builstry-prefooter-video-wrap">
          <video
            ref={videoRef}
            muted
            playsInline
            preload="metadata"
            id="prefooter-guy"
            style={{ display: "none" }}
          >
            <source src="/video/prefooter-two-pillars.mp4" type="video/mp4" />
          </video>
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="builstry-prefooter-canvas"
            aria-label="Two Builstry professionals walking and shaking hands"
          />
        </div>
        <div className="prefooter-button-wrap builstry-prefooter-cta-wrap">
          <AuditButton
            href={buildRoute("audit", lang)}
            label={ctaLabel}
            title={ctaTitle}
            className="mp-hero-cta poppins-extrabold cursor-pointer magic-link prefooter-cta"
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </div>
  );
}
