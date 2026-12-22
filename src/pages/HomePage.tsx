import { useEffect, useRef, useState } from "react";
import {
  ChallengesSection,
  ChallengesSummary,
} from "../components/home/ChallengesSection";
import { HeroSection } from "../components/home/HeroSection";
import { HowItWorksSection } from "../components/home/HowItWorksSection";
import {
  PrefooterGuy,
  PrefooterSection,
} from "../components/home/PrefooterSection";
import { TestimonialsSection } from "../components/home/TestimonialsSection";
import { WeOptimizeSection } from "../components/home/WeOptimizeSection";
import { WhoItsForSection } from "../components/home/WhoItsForSection";
import { WhoWeAreSection } from "../components/home/WhoWeAreSection";
import { WhyNotInternallySection } from "../components/home/WhyNotInternallySection";
import type { SiteCopy } from "../data/translations";
import type { Lang } from "../types/site";

interface HomePageProps {
  lang: Lang;
  copy: SiteCopy;
  isPreloadFinished: boolean;
  onNavigate: (href: string) => void;
}

export function HomePage({
  lang,
  copy,
  isPreloadFinished,
  onNavigate,
}: HomePageProps) {
  const prefooterRef = useRef<HTMLDivElement | null>(null);
  const [testimonialsOuterHeight, setTestimonialsOuterHeight] = useState(1126);

  useEffect(() => {
    const prefooterEl = prefooterRef.current;
    if (!prefooterEl) return;

    const outerEl = prefooterEl.querySelector<HTMLElement>(".testimonials-outer");
    if (!outerEl) return;

    const syncHeight = () => {
      const h = outerEl.offsetHeight;
      if (h > 0) {
        setTestimonialsOuterHeight((prev) => {
          if (prev === h) return prev;
          window.dispatchEvent(new Event("ordix:relayout"));
          return h;
        });
      }
    };

    syncHeight();

    const ro = new ResizeObserver(() => {
      syncHeight();
    });
    ro.observe(outerEl);

    return () => ro.disconnect();
  }, [lang]);

  return (
    <>
      <HeroSection
        lang={lang}
        copy={copy.hero}
        auditTitle={copy.meta.auditTitle}
        isPreloadFinished={isPreloadFinished}
        onNavigate={onNavigate}
      >
        <div className="sub-section section-pastel_">
          <div className="sub-section-body section-with-standard-margins mp-second-section">
            <ChallengesSection copy={copy.challenges} />
          </div>

          <ChallengesSummary summary={copy.challenges.summary} />
          <WeOptimizeSection copy={copy.optimize} />
          <HowItWorksSection copy={copy.howItWorks} />
        </div>
      </HeroSection>

      <WhoItsForSection copy={copy.whoItsFor} />

      <WhyNotInternallySection copy={copy.whyNotInternally} />

      <div
        ref={prefooterRef}
        className="section-prlx prefooter-section"
        style={{
          ["--testimonials-outer-height" as string]: `${testimonialsOuterHeight}px`,
        }}
      >
        <div className="who-we-are-h3-tracker" />
        <div className="who-we-are-lines-tracker">
          <div className="who-we-are-lines-tracker2" />
        </div>
        <div className="who-we-are-anchor" id="who-we-are" />

        <WhoWeAreSection copy={copy.whoWeAre} />
        <TestimonialsSection copy={copy.testimonials}>
          <PrefooterGuy />
        </TestimonialsSection>
        <PrefooterSection
          lang={lang}
          ctaLabel={copy.hero.cta}
          ctaTitle={copy.meta.auditTitle}
          onNavigate={onNavigate}
        />
      </div>
    </>
  );
}
