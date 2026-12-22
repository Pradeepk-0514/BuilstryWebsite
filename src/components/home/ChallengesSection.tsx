import { useCallback, useLayoutEffect, useRef, type PointerEvent } from "react";
import type { SiteCopy } from "../../data/translations";
import { gsap, ScrollTrigger } from "../../lib/gsap";

interface ChallengesSectionProps {
  copy: SiteCopy["challenges"];
}

const PILLAR_ACCENTS = [
  "#ff0000", // Technology
  "#c2df0a", // Business Growth
  "#8b35ce", // EdTech
  "#ff0000",
  "#8b35ce",
] as const;

export function ChallengesSection({ copy }: ChallengesSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const canTiltRef = useRef(false);

  // Animation Five: Pointer-based 3D Tilt (disabled on touch devices & reduced motion)
  const handleCardPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (!canTiltRef.current || e.pointerType !== "mouse") return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = gsap.utils.clamp(-4, 4, nx * 8);
    const rotateX = gsap.utils.clamp(-4, 4, -ny * 8);

    gsap.to(card, {
      rotateX,
      rotateY,
      y: -6,
      transformPerspective: 900,
      duration: 0.28,
      ease: "power2.out",
      overwrite: "auto",
    });
  }, []);

  const handleCardPointerLeave = useCallback((e: PointerEvent<HTMLElement>) => {
    if (!canTiltRef.current) return;
    gsap.to(e.currentTarget, {
      rotateX: 0,
      rotateY: 0,
      y: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const runway = runwayRef.current;
    const header = headerRef.current;
    const grid = gridRef.current;
    if (!section || !runway || !header || !grid) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    canTiltRef.current = pointerFine && !prefersReducedMotion;

    const headingLines = gsap.utils.toArray<HTMLElement>(".builstry-ch-h2-line", header);
    const subLines = gsap.utils.toArray<HTMLElement>(".builstry-ch-sub-line", header);
    const slots = gsap.utils.toArray<HTMLElement>(".builstry-challenge-slot", grid);
    const spotlights = gsap.utils.toArray<HTMLElement>(".builstry-challenge-spotlight", grid);
    const mediaImgs = gsap.utils.toArray<HTMLElement>(".builstry-challenge-media img", grid);
    if (!slots.length) return;

    if (prefersReducedMotion) {
      gsap.set([...headingLines, ...subLines], { yPercent: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(slots, { x: 0, y: 0, opacity: 1, scale: 1 });
      gsap.set(spotlights, { opacity: 1, scale: 1 });
      gsap.set(mediaImgs, { clipPath: "inset(0% 0% 0% 0%)", scale: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Animation One: Heading Mask Reveal
      gsap.set([...headingLines, ...subLines], {
        yPercent: 100,
        opacity: 0,
        clipPath: "inset(0% 0% 100% 0%)",
      });

      const headTl = gsap.timeline({
        scrollTrigger: {
          trigger: header,
          start: "top 82%",
          once: true,
          invalidateOnRefresh: true,
        },
      });

      headTl
        .to(headingLines, {
          yPercent: 0,
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
        })
        .to(
          subLines,
          {
            yPercent: 0,
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
          },
          "-=0.45"
        );

      const mm = gsap.matchMedia();

      // Desktop (3+2) & Tablet (2+2+1)
      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
        },
        (mediaCtx) => {
          const { isDesktop } = mediaCtx.conditions as { isDesktop: boolean; isTablet: boolean };
          const row1Offsets = isDesktop ? [-72, 48, 72] : [-42, 42, -42];
          const row2Offsets = isDesktop ? [-64, 64] : [42, -42];

          // Animation Two: Horizontal Card Entrance (Row 1 alternating, Row 2 slight delay)
          slots.forEach((slot, idx) => {
            const xOff = idx < 3 ? row1Offsets[idx] : row2Offsets[idx - 3];
            gsap.set(slot, { x: xOff, opacity: 0, scale: 0.94 });
          });

          // Animation Three: Illustration Image Mask Reveal initial state
          gsap.set(mediaImgs, {
            clipPath: "inset(100% 0% 0% 0%)",
            scale: 1.12,
          });

          const enterTl = gsap.timeline({
            scrollTrigger: {
              trigger: grid,
              start: "top 78%",
              once: true,
              invalidateOnRefresh: true,
            },
          });

          enterTl
            .to(
              slots.slice(0, 3),
              {
                x: 0,
                opacity: 1,
                scale: 1,
                duration: 0.85,
                stagger: 0.14,
                ease: "power3.out",
                clearProps: "transform",
              },
              0
            )
            .to(
              mediaImgs.slice(0, 3),
              {
                clipPath: "inset(0% 0% 0% 0%)",
                scale: 1,
                duration: 0.85,
                stagger: 0.14,
                ease: "power3.out",
              },
              0.12
            )
            .to(
              slots.slice(3),
              {
                x: 0,
                opacity: 1,
                scale: 1,
                duration: 0.85,
                stagger: 0.14,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.28
            )
            .to(
              mediaImgs.slice(3),
              {
                clipPath: "inset(0% 0% 0% 0%)",
                scale: 1,
                duration: 0.85,
                stagger: 0.14,
                ease: "power3.out",
              },
              0.4
            );

          // Animation Four: Active Card Spotlight Focus (bidirectional scrub, zero React state)
          let lastActiveIdx = -1;
          const setSpotlight = (activeIdx: number) => {
            if (activeIdx === lastActiveIdx) return;
            lastActiveIdx = activeIdx;
            spotlights.forEach((sp, i) => {
              const isActive = activeIdx === i;
              sp.classList.toggle("is-spotlight", isActive);
              if (activeIdx < 0) {
                gsap.to(sp, { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" });
              } else {
                gsap.to(sp, {
                  opacity: isActive ? 1 : 0.78,
                  scale: isActive ? 1.02 : 0.985,
                  duration: 0.38,
                  ease: "power2.out",
                  overwrite: "auto",
                });
              }
            });
          };

          ScrollTrigger.create({
            trigger: runway,
            start: "top 35%",
            end: "bottom 55%",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (p <= 0.02 || p >= 0.98) {
                setSpotlight(-1);
              } else {
                const idx = Math.min(spotlights.length - 1, Math.floor(p * spotlights.length));
                setSpotlight(idx);
              }
            },
            onLeave: () => setSpotlight(-1),
            onLeaveBack: () => setSpotlight(-1),
          });

          // Animation Six: Smooth Section Exit (scale-down & fade out, reversible)
          gsap.to(spotlights, {
            scale: 0.93,
            opacity: 0.2,
            ease: "none",
            stagger: 0.03,
            scrollTrigger: {
              trigger: runway,
              start: "bottom 82%",
              end: "bottom 22%",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          });
        }
      );

      // Mobile: vertical stack, subtle directional entrance & image mask reveal
      mm.add("(max-width: 767px)", () => {
        slots.forEach((slot, idx) => {
          const img = mediaImgs[idx];
          gsap.set(slot, { y: 48, opacity: 0, scale: 0.96 });
          if (img) gsap.set(img, { clipPath: "inset(100% 0% 0% 0%)", scale: 1.12 });

          const mTl = gsap.timeline({
            scrollTrigger: {
              trigger: slot,
              start: "top 86%",
              once: true,
              invalidateOnRefresh: true,
            },
          });
          mTl.to(slot, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.78,
            ease: "power3.out",
            clearProps: "transform",
          });
          if (img) {
            mTl.to(
              img,
              {
                clipPath: "inset(0% 0% 0% 0%)",
                scale: 1,
                duration: 0.78,
                ease: "power3.out",
              },
              0.1
            );
          }
        });
      });

      return () => {
        mm.revert();
      };
    }, sectionRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("ordix:relayout"));
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [copy]);

  return (
    <div ref={sectionRef} className="builstry-challenges-section" id="challenges">
      <div ref={runwayRef} className="builstry-challenges-runway">
        <div className="builstry-challenges-stage">
          <div ref={headerRef} className="builstry-challenges-header">
            <h2 className="poppins-extrabold">
              <span className="builstry-ch-line-mask">
                <span className="builstry-ch-h2-line">{copy.headingLine1}</span>
              </span>{" "}
              <span className="builstry-ch-line-mask">
                <span className="builstry-ch-h2-line">{copy.headingLine2}</span>
              </span>{" "}
              <span className="builstry-ch-sub-wrap instrument-serif-regular">
                <span className="builstry-ch-line-mask">
                  <span className="builstry-ch-sub-line">{copy.subLine1}</span>
                </span>{" "}
                <span className="builstry-ch-line-mask">
                  <span className="builstry-ch-sub-line">{copy.subLine2}</span>
                </span>
              </span>
            </h2>
          </div>

          <div ref={gridRef} className="builstry-challenges-grid">
            {copy.cards.map((card, idx) => {
              const accent = PILLAR_ACCENTS[idx % PILLAR_ACCENTS.length];
              const num = String(idx + 1).padStart(2, "0");

              return (
                <div key={card.image} className="builstry-challenge-slot">
                  <div
                    className="builstry-challenge-spotlight"
                    style={{ ["--card-accent" as string]: accent }}
                  >
                    <article
                      className="builstry-challenge-card"
                      onPointerMove={handleCardPointerMove}
                      onPointerLeave={handleCardPointerLeave}
                    >
                      <div className="builstry-challenge-top">
                        <span className="builstry-challenge-num poppins-extrabold">
                          ({num})
                        </span>
                        <span
                          className="builstry-challenge-dot"
                          style={{ backgroundColor: accent }}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="builstry-challenge-media">
                        <img
                          src={card.image}
                          alt={card.titleLines.join(" ")}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>

                      <div className="builstry-challenge-body">
                        <h3 className="builstry-challenge-title instrument-serif-regular">
                          {card.titleLines[0]}
                          <br />
                          {card.titleLines[1]}
                        </h3>
                        <p className="builstry-challenge-desc poppins-extrabold">
                          {card.description}
                        </p>
                      </div>
                    </article>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChallengesSummary({ summary }: { summary: string }) {
  return (
    <div className="mss-summary poppins-extrabold">
      <div className="mss-summary-elem font-inherit">
        <div className="mss-summary-elem-wrap font-inherit">{summary}</div>
      </div>
    </div>
  );
}
