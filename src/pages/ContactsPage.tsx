import { useEffect, useState } from "react";
import { ORDIX_ASSETS } from "../assets/assets";
import { AuditButton } from "../components/common/AuditButton";
import { SquiggleLink } from "../components/common/SquiggleLink";
import type { SiteCopy } from "../data/translations";
import { buildRoute } from "../lib/router";
import type { Lang } from "../types/site";

interface ContactsPageProps {
  lang: Lang;
  copy: SiteCopy["contacts"];
  auditTitle: string;
  onNavigate: (href: string) => void;
}

export function ContactsPage({
  lang,
  copy,
  auditTitle,
  onNavigate,
}: ContactsPageProps) {
  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    setRevealedCount(0);
    const timers: number[] = [];
    for (let i = 1; i <= 6; i++) {
      const id = window.setTimeout(() => {
        setRevealedCount(i);
      }, i * 90);
      timers.push(id);
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [lang]);

  const animClass = (step: number) =>
    revealedCount >= step ? "cont-line-anim come-in" : "cont-line-anim";

  return (
    <div
      className="section-prlx section-pastel section-contacts-intro"
      style={{ opacity: 1, pointerEvents: "auto" }}
    >
      <div className="section-wrap section-with-standard-margins">
        <div className="contacts-intro-block poppins-extrabold">
          <video
            className="magic-preload"
            muted
            playsInline
            autoPlay
            loop
            src={ORDIX_ASSETS.videos.contacts.mp4}
          />

          <h1 className={`prlx font-inherit ${animClass(1)}`}>{copy.heading}</h1>

          <div className="contacts-intro-text font-inherit">
            <div className={`cont-line ${animClass(2)}`}>
              {copy.emailPrefix}{" "}
              <SquiggleLink
                href="mailto:info@ordix.org"
                className="cursor-pointer"
              >
                info@ordix.org
              </SquiggleLink>
              <br />
              <br />
            </div>

            <div className={`cont-line ${animClass(3)}`}>
              {copy.callPrefix}{" "}
              <SquiggleLink
                href="tel:+37126816446"
                className="cursor-pointer"
              >
                +371 26816446
              </SquiggleLink>
              <br />
              <br />
            </div>

            <div className={`cont-line ${animClass(4)}`}>
              {copy.closingLine1}
              <br />
            </div>

            <div className={`cont-line ${animClass(5)}`}>
              {copy.closingLine2}
            </div>
          </div>

          <div className={`mp-hero-btn contacts-cta-wrap ${animClass(6)}`}>
            <AuditButton
              href={buildRoute("audit", lang)}
              label={copy.cta}
              title={auditTitle}
              className="magic-link mp-hero-cta poppins-extrabold cursor-pointer"
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
