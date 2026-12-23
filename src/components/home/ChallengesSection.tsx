import { useCallback, useLayoutEffect, useRef, type CSSProperties, type PointerEvent } from "react";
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

const REST_ROTATIONS = [-0.85, 0.65, -0.5, 0.38, 0] as const;
const AIR_TILTS = [-3.4, 3.2, -3.0, 2.8, -2.4] as const;

export function ChallengesSection({ copy }: ChallengesSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canTiltRef = useRef(false);

  // Subtle pointer-based 3D tilt on landed desktop cards (disabled on touch & reduced motion)
  const handleCardPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (!canTiltRef.current || e.pointerType !== "mouse") return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = gsap.utils.clamp(-3.5, 3.5, nx * 7);
    const rotateX = gsap.utils.clamp(-3.5, 3.5, -ny * 7);

    gsap.to(card, {
      rotateX,
      rotateY,
      y: -4,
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
      duration: 0.42,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const header = headerRef.current;
    const arena = arenaRef.current;
    if (!section || !runway || !stage || !header || !arena) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointerFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    canTiltRef.current = pointerFine && !prefersReducedMotion;

    const headingLines = gsap.utils.toArray<HTMLElement>(".builstry-ch-h2-line", header);
    const subLines = gsap.utils.toArray<HTMLElement>(".builstry-ch-sub-line", header);
    const slots = gsap.utils.toArray<HTMLElement>(".builstry-challenge-slot", arena);
    const cards = gsap.utils.toArray<HTMLElement>(".builstry-challenge-card", arena);
    if (!slots.length) return;

    if (prefersReducedMotion) {
      gsap.set([...headingLines, ...subLines], {
        yPercent: 0,
        opacity: 1,
        clipPath: "inset(0% 0% 0% 0%)",
      });
      gsap.set(stage, { opacity: 1, scale: 1, y: 0 });
      gsap.set(slots, { x: 0, y: 0, opacity: 1, scale: 1, rotation: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Hero-to-Logistics Scrubbed Section & Heading Reveal
      gsap.set(stage, { opacity: 0.18, y: 42, scale: 0.96 });
      gsap.set([...headingLines, ...subLines], {
        yPercent: 55,
        opacity: 0,
        clipPath: "inset(0% 0% 100% 0%)",
      });

      const introTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 95%",
          end: "top 26%",
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });

      introTl
        .to(
          stage,
          { opacity: 1, y: 0, scale: 1, duration: 0.72, ease: "power2.out" },
          0
        )
        .to(
          headingLines,
          {
            yPercent: 0,
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58,
            stagger: 0.1,
            ease: "power3.out",
          },
          0.1
        )
        .to(
          subLines,
          {
            yPercent: 0,
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.52,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.26
        );

      // 2. Coordinated Dropping Cards Stack Sequence (1 -> 2 -> 3 -> 4 -> 5)
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
        },
        (mediaCtx) => {
          const { isMobile } = mediaCtx.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
          };

          const dropStartY = isMobile ? -380 : -460;
          const baseLandingY = isMobile ? 28 : 44;
          const stackStepY = isMobile ? 7 : 11;
          const scaleStep = isMobile ? 0.028 : 0.032;
          const tiltFactor = isMobile ? 0.65 : 1;

          slots.forEach((slot, idx) => {
            gsap.set(slot, {
              x: 0,
              y: dropStartY,
              scale: 1.06,
              rotation: AIR_TILTS[idx % AIR_TILTS.length] * tiltFactor,
              opacity: 0,
              transformOrigin: "50% 45%",
            });
            const cardEl = cards[idx];
            if (cardEl) {
              gsap.set(cardEl, {
                boxShadow: "0 36px 76px rgba(28, 29, 35, 0.22)",
              });
            }
          });

          // Timeline duration = 5.4s normalized (each card drop = 1.0s segment, spaced 0.94s apart + 0.7s hold)
          const stepDur = 1.0;
          const stepGap = 0.94;
          const stackTl = gsap.timeline({
            scrollTrigger: {
              trigger: runway,
              start: "top top",
              end: () => `+=${Math.max(1, runway.offsetHeight - stage.offsetHeight)}`,
              scrub: 0.4,
              invalidateOnRefresh: true,
              onUpdate: () => {
                // Keep pointer events responsive on visible landed cards
                slots.forEach((slot) => {
                  const op = Number(gsap.getProperty(slot, "opacity") || 0);
                  slot.style.pointerEvents = op > 0.6 ? "auto" : "none";
                });
              },
            },
          });

          slots.forEach((slot, idx) => {
            const t0 = idx * stepGap;
            const cardEl = cards[idx];
            const restRot = REST_ROTATIONS[idx % REST_ROTATIONS.length] * tiltFactor;

            // Fade in smoothly as card enters below top arena clip edge
            stackTl.to(
              slot,
              {
                opacity: 1,
                duration: 0.18,
                ease: "power1.out",
              },
              t0
            );

            // Controlled drop with subtle overshoot cushion (+8px) & depth scale compression
            stackTl.to(
              slot,
              {
                y: baseLandingY + 8,
                scale: 0.988,
                rotation: restRot * 0.45,
                duration: 0.72 * stepDur,
                ease: "power2.inOut",
              },
              t0
            );

            // Tactile spring settle into stack slot
            stackTl.to(
              slot,
              {
                y: baseLandingY,
                scale: 1,
                rotation: restRot,
                duration: 0.28 * stepDur,
                ease: "power2.out",
              },
              t0 + 0.72 * stepDur
            );

            // Dynamic shadow transition from airborne glow to crisp deck contact shadow
            if (cardEl) {
              stackTl
                .to(
                  cardEl,
                  {
                    boxShadow: "0 20px 44px rgba(28, 29, 35, 0.14)",
                    duration: 0.72 * stepDur,
                    ease: "power2.inOut",
                  },
                  t0
                )
                .to(
                  cardEl,
                  {
                    boxShadow: "0 14px 30px rgba(28, 29, 35, 0.09)",
                    duration: 0.28 * stepDur,
                    ease: "power2.out",
                  },
                  t0 + 0.72 * stepDur
                );
            }

            // Compress previously landed cards neatly into layered depth behind newly arriving card
            for (let prev = 0; prev < idx; prev++) {
              const depth = idx - prev;
              const targetScale = Math.max(0.84, 1 - depth * scaleStep);
              const targetY = Math.max(0, baseLandingY - depth * stackStepY);

              stackTl.to(
                slots[prev],
                {
                  y: targetY,
                  scale: targetScale,
                  duration: 0.65 * stepDur,
                  ease: "power2.out",
                },
                t0 + 0.25 * stepDur
              );
            }
          });

          // Brief trailing hold before sticky release so user can appreciate completed 5-card stack
          stackTl.to({}, { duration: 0.65 });
        }
      );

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
        <div ref={stageRef} className="builstry-challenges-stage">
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

          <div ref={arenaRef} className="builstry-stack-arena">
            {copy.cards.map((card, idx) => {
              const accent = PILLAR_ACCENTS[idx % PILLAR_ACCENTS.length];
              const num = String(idx + 1).padStart(2, "0");

              return (
                <div
                  key={card.image}
                  className="builstry-challenge-slot"
                  data-card-index={idx}
                  style={
                    {
                      ["--card-accent" as string]: accent,
                      zIndex: idx + 1,
                    } as CSSProperties
                  }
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
                        loading="eager"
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
