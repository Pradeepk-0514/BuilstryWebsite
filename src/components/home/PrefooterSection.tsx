import { useEffect, useRef } from "react";
import { ORDIX_ASSETS } from "../../assets/assets";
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
  const guyWrapRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const wrap = guyWrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;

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
      { rootMargin: "1200px 0px" }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Autoplay blocked cleanly ignored
            });
          } else if (entry.boundingClientRect.top > window.innerHeight) {
            video.pause();
            video.currentTime = 0;
          } else {
            video.pause();
          }
        }
      },
      { threshold: 0.1 }
    );

    preloadObserver.observe(wrap);
    playObserver.observe(wrap);
    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  return (
    <div ref={guyWrapRef} className="prefooter-guy">
      <video
        ref={videoRef}
        muted
        playsInline
        preload="none"
        id="prefooter-guy"
      >
        <source
          src={ORDIX_ASSETS.videos.prefooter.mov}
          type='video/mp4; codecs="hvc1"'
        />
        <source src={ORDIX_ASSETS.videos.prefooter.webm} type="video/webm" />
      </video>
      <div className="prefooter-guy-tracker" />
    </div>
  );
}

export function PrefooterSection({
  lang,
  ctaLabel,
  ctaTitle,
  onNavigate,
}: PrefooterButtonSectionProps) {
  return (
    <div className="prefooter-button-body sub-section section-pastel">
      <div className="prefooter-button">
        <div className="prefooter-button-wrap">
          <div className="button-guy" />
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
