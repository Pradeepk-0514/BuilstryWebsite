import { useLayoutEffect, useRef } from "react";
import type { SiteCopy } from "../../data/translations";
import { gsap, ScrollTrigger } from "../../lib/gsap";

interface WhoItsForSectionProps {
  copy: SiteCopy["whoItsFor"];
}

export function WhoItsForSection({ copy }: WhoItsForSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const stickyBarRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stickyBar = stickyBarRef.current;
    const heading = headingRef.current;
    if (!section || !stickyBar || !heading) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
          isMobile: "(max-width: 767px)",
        },
        (mediaCtx) => {
          const { isDesktop, isTablet } = mediaCtx.conditions as {
            isDesktop: boolean;
            isTablet: boolean;
          };

          const targetScale = isDesktop ? 0.36 : isTablet ? 0.48 : 0.58;

          // Compute exact X offset to place the first letter flush at stickyBar's left edge after scaling
          const getTargetX = () => {
            const barRect = stickyBar.getBoundingClientRect();
            const letters = Array.from(heading.querySelectorAll<HTMLElement>(".wif-letter"));
            if (!letters.length) return 0;
            const firstLeft = letters[0].getBoundingClientRect().left;
            const currentX = Number(gsap.getProperty(heading, "x")) || 0;
            const currentScale = Number(gsap.getProperty(heading, "scaleX")) || 1;
            const naturalLeft = (firstLeft - currentX - barRect.left) / currentScale;
            return -(naturalLeft * targetScale);
          };

          gsap.fromTo(
            heading,
            { x: 0, y: 0, scale: 1, transformOrigin: "0% 0%" },
            {
              x: () => getTargetX(),
              y: isDesktop ? -16 : -10,
              scale: targetScale,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 28%",
                end: "top -12%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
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

  const cardsContent = (
    <div
      className="prlx wif-cards-track-catcher wif-ctc-1"
      data-someonesborders=".wif-card-tracker-1"
      data-recovery-comein="up"
    >
      <div
        className="prlx wif-cards-track-catcher wif-ctc-2"
        data-someonesborders=".wif-card-tracker-2"
        data-recovery-comein="up"
      >
        <div
          className="prlx wif-cards-track-catcher wif-ctc-3"
          data-someonesborders=".wif-card-tracker-3"
          data-recovery-comein="up"
        >
          <div
            className="prlx wif-cards-track-catcher wif-ctc-4"
            data-someonesborders=".wif-card-tracker-4"
            data-recovery-comein="up"
          >
            <div
              className="prlx wif-cards-track-catcher wif-ctc-5"
              data-someonesborders=".wif-card-tracker-5"
              data-recovery-comein="up"
            >
              {copy.cards.map((card) => (
                <div key={card.titleLines.join("-")} className="wif-card-wrap">
                  <div className="wif-card-body">
                    <div className="wif-card-content">
                      <div className="wif-head instrument-serif-regular">
                        {card.titleLines.length > 1 ? (
                          <>
                            {card.titleLines[0]} <br />
                            {card.titleLines[1]}
                          </>
                        ) : (
                          card.titleLines[0]
                        )}
                      </div>
                      <div className="wif-card-desc poppins-extrabold">
                        {card.description}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="section-prlx section-pastel bb2">
      <div ref={sectionRef} className="section-wrap section-with-standard-margins who-its-for-section builstry-wif-section">
        <div className="who-its-for-anchor" id="who-its-for" />

        <div ref={stickyBarRef} className="builstry-wif-sticky-bar">
          <div ref={headingRef} className="who-its-for-h3 poppins-extrabold builstry-wif-h3">
            {copy.letters.map((char, idx) =>
              char === " " || char === "\u00A0" ? (
                <div key={idx} className="wif-letter-wrap">
                  <div className="prlx wif-letter">&nbsp;</div>
                </div>
              ) : (
                <div key={idx} className="wif-letter-wrap">
                  <div className="prlx wif-letter" data-begin="50%">
                    {char}
                  </div>
                </div>
              )
            )}
          </div>
        </div>

        <div className="prlx wif-under-header">
          <div className="prlx wif-under-header-wrap">
            <div className="wif-text-desc poppins-extrabold">
              {copy.intro1}
              <br />
              <br />
              {copy.intro2}
            </div>
            <div className="wif-cards">{cardsContent}</div>
          </div>

          <div className="wif-cards-tracker">
            <div className="wif-card-tracker wif-card-tracker-1" />
            <div className="wif-card-tracker wif-card-tracker-2" />
            <div className="wif-card-tracker wif-card-tracker-3" />
            <div className="wif-card-tracker wif-card-tracker-4" />
            <div className="wif-card-tracker wif-card-tracker-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
