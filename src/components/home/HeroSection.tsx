import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
  const textBlockRef = useRef<HTMLDivElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const maskRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const glowRefs = useRef<HTMLSpanElement[]>([]);
  const heroPlaceholderRef = useRef<HTMLDivElement | null>(null);

  const [wordReady, setWordReady] = useState(false);

  // Offscreen toggle when hero is scrolled out of view
  useEffect(() => {
    const placeholder = heroPlaceholderRef.current;
    const body = heroBodyRef.current;
    if (!placeholder || !body) return;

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

  // G. Mouse-Based 3D Tilt (pointer: fine only; disabled on touch devices & reduced-motion)
  useEffect(() => {
    const visualWrap = visualWrapRef.current;
    const tiltEl = tiltRef.current;
    if (!visualWrap || !tiltEl) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReducedMotion) return;

    gsap.set(tiltEl, { transformPerspective: 1100, transformStyle: "preserve-3d" });
    const rotXTo = gsap.quickTo(tiltEl, "rotateX", { duration: 0.55, ease: "power3.out" });
    const rotYTo = gsap.quickTo(tiltEl, "rotateY", { duration: 0.55, ease: "power3.out" });
    const shiftXTo = gsap.quickTo(tiltEl, "x", { duration: 0.55, ease: "power3.out" });
    const shiftYTo = gsap.quickTo(tiltEl, "y", { duration: 0.55, ease: "power3.out" });

    const handleMove = (e: PointerEvent) => {
      const rect = visualWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotYTo(nx * 6.5);
      rotXTo(-ny * 5.0);
      shiftXTo(nx * 8);
      shiftYTo(ny * 6);
    };

    const handleLeave = () => {
      rotXTo(0);
      rotYTo(0);
      shiftXTo(0);
      shiftYTo(0);
    };

    visualWrap.addEventListener("pointermove", handleMove);
    visualWrap.addEventListener("pointerleave", handleLeave);
    return () => {
      visualWrap.removeEventListener("pointermove", handleMove);
      visualWrap.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  // GSAP Entrance Choreography (A-F) + ScrollTrigger Depth Parallax & Exit (E, H)
  useLayoutEffect(() => {
    const pinWrap = pinWrapRef.current;
    const inner = heroInnerRef.current;
    const textBlock = textBlockRef.current;
    const visualWrap = visualWrapRef.current;
    const floatEl = floatRef.current;
    const maskEl = maskRef.current;
    const imgEl = imgRef.current;
    if (!pinWrap || !inner || !textBlock || !visualWrap || !floatEl || !maskEl || !imgEl) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setWordReady(true);
      gsap.set(maskEl, { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(imgEl, { scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      const pillarPills = gsap.utils.toArray<HTMLElement>(".builstry-pillar-pill", textBlock);
      const headingLines = gsap.utils.toArray<HTMLElement>(".mp-hero-heading .h1-line", textBlock);
      const subLines = gsap.utils.toArray<HTMLElement>(".mp-hero-sub .hero-sub-line", textBlock);
      const ctaItems = gsap.utils.toArray<HTMLElement>(".builstry-hero-ctas > *", textBlock);
      const glows = glowRefs.current.filter(Boolean);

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
          // A. Heading - Split Text Reveal
          .fromTo(
            headingLines,
            { y: 28, opacity: 0, clipPath: "inset(0 0 100% 0)" },
            { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.68, stagger: 0.08 },
            0.14
          )
          // B. Description - Staggered Fade-up
          .fromTo(
            subLines,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, stagger: 0.07 },
            0.34
          )
          // C. CTA - Smooth Entrance
          .fromTo(
            ctaItems,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 },
            0.44
          )
          // D. Main Image - Cinematic Mask Reveal + Scale Settle
          .fromTo(
            maskEl,
            { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.15 },
            { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 1.0, ease: "power3.out" },
            0.18
          )
          .fromTo(
            imgEl,
            { scale: 1.08 },
            { scale: 1, duration: 1.1, ease: "power3.out" },
            0.18
          )
          .fromTo(
            glows,
            { opacity: 0, scale: 0.88 },
            { opacity: 0.72, scale: 1, duration: 0.9, stagger: 0.08, ease: "power2.out" },
            0.25
          );
      }

      // E. Subtle Idle Floating Motion
      gsap.to(floatEl, {
        y: -7,
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // F. Gentle Ambient Orbit Glow Movement
      glows.forEach((glow, idx) => {
        gsap.to(glow, {
          x: idx === 0 ? 10 : idx === 1 ? -8 : 8,
          y: idx === 1 ? -10 : 8,
          scale: idx === 1 ? 1.08 : 1.05,
          duration: 4.2 + idx * 0.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });

      const mm = gsap.matchMedia();
      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
        },
        () => {
          const endDist = () =>
            `+=${Math.max(1, pinWrap.offsetHeight - (heroBodyRef.current?.offsetHeight || window.innerHeight))}`;

          const scrollTl = gsap.timeline({
            scrollTrigger: {
              trigger: pinWrap,
              start: "top top",
              end: endDist,
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                const active =
                  p < 0.14
                    ? "none"
                    : p < 0.34
                    ? "tech"
                    : p < 0.54
                    ? "growth"
                    : p < 0.72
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
          });

          // E + H: Gentle Scroll Depth Parallax followed by Smooth Scroll Exit Transition
          scrollTl
            .to(visualWrap, { y: -16, duration: 0.76, ease: "none" }, 0)
            .to(visualWrap, { scale: 0.92, y: -32, opacity: 0.28, duration: 0.24, ease: "power1.in" }, 0.76)
            .to(textBlock, { y: -22, opacity: 0.34, duration: 0.24, ease: "power1.in" }, 0.76);
        }
      );

      return () => {
        mm.revert();
      };
    }, heroRootRef);

    return () => {
      ctx.revert();
    };
  }, [isPreloadFinished, lang]);

  return (
    <div
      ref={heroRootRef}
      className="section-prlx mainpage-hero _overflow-hidden _offset-shader"
      style={{ opacity: 1, pointerEvents: "auto" }}
    >
      <div ref={pinWrapRef} className="builstry-hero-pin-wrap">
        <div ref={heroPlaceholderRef} className="mp-hero-placeholder" />
        <div ref={heroBodyRef} className="mp-hero-body builstry-hero-body">
          <div
            ref={heroInnerRef}
            className="prlx mp-hero-inner builstry-hero-inner"
            data-begin="100%"
            data-someonesborders=".mp-hero-placeholder"
          >
            <div
              className="prlx mp-hero-inner-wrap builstry-hero-grid"
              data-begin="100%"
              data-someonesborders=".mp-hero-placeholder"
              data-scale="1.03, 1.03, 1"
            >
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

              {/* Right Column: Three-Pillar Cinematic Visual */}
              <div ref={visualWrapRef} className="mp-hero-media builstry-hero-visual">
                <div className="builstry-hero-pillars-stage">
                  <div className="builstry-hero-pillars-ambient" aria-hidden="true">
                    <span
                      ref={(el) => {
                        if (el) glowRefs.current[0] = el;
                      }}
                      className="builstry-pillar-glow is-tech"
                    />
                    <span
                      ref={(el) => {
                        if (el) glowRefs.current[1] = el;
                      }}
                      className="builstry-pillar-glow is-growth"
                    />
                    <span
                      ref={(el) => {
                        if (el) glowRefs.current[2] = el;
                      }}
                      className="builstry-pillar-glow is-edtech"
                    />
                  </div>
                  <div ref={tiltRef} className="builstry-hero-pillars-tilt">
                    <div ref={floatRef} className="builstry-hero-pillars-float">
                      <div ref={maskRef} className="builstry-hero-pillars-mask">
                        <img
                          ref={imgRef}
                          src="/img/hero-three-pillars.png"
                          alt="Builstry Three Pillars — Technology, Business Growth, and EdTech"
                          width={1400}
                          height={924}
                          decoding="async"
                          fetchPriority="high"
                          className="builstry-hero-pillars-img magic-preload"
                        />
                      </div>
                    </div>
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
