import { HIW_FADER_PATHS } from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";

interface HowItWorksSectionProps {
  copy: SiteCopy["howItWorks"];
}

export function HowItWorksSection({ copy }: HowItWorksSectionProps) {
  return (
    <div className="how-it-works">
      <div className="how-it-works-wrap">
        <div className="hiw-common">
          <h3 className="hiw-h3 poppins-extrabold">{copy.heading}</h3>
          <div className="hiw-desc poppins-extrabold">{copy.description}</div>
        </div>
      </div>

      <div className="hiw-cards">
        {copy.steps.map((step, idx) => {
          const stepNumber = idx + 1;
          const isLast = idx === copy.steps.length - 1;
          const rotation = idx % 2 === 0 ? "0,0,1,20" : "0,0,1,-20";
          const faderTrackerTarget = `.hiw-fader-tracker-${stepNumber}`;

          return (
            <div key={step.image} className="hiw-card-wrap">
              {!isLast && (
                <div className={`hiw-fader-tracker hiw-fader-tracker-${stepNumber + 1}`}>
                  <div className={`hiw-tracker hiw-tracker-${stepNumber}`} />
                </div>
              )}

              <div
                className={isLast ? "hiw-card" : "prlx hiw-card"}
                data-someonesborders={
                  isLast ? undefined : `.hiw-fader-tracker-${stepNumber + 1}`
                }
                data-recovery-comein={isLast ? undefined : "up"}
              >
                <div
                  className={isLast ? "hiw-card-body" : "prlx hiw-card-body"}
                  data-end={isLast ? undefined : "0"}
                  data-rotate={isLast ? undefined : rotation}
                  data-someonesborders={
                    isLast ? undefined : `.hiw-tracker-${stepNumber}`
                  }
                >
                  <img src={step.image} alt={step.titleLines.join(" ")} />
                  <div className="hiw-card-content">
                    <div className="hiw-head instrument-serif-regular">
                      {step.titleLines.length > 1 ? (
                        <>
                          {step.titleLines[0]}
                          <br /> {step.titleLines[1]}
                        </>
                      ) : (
                        step.titleLines[0]
                      )}
                    </div>
                    <div className="hiw-card-desc poppins-extrabold">
                      {step.description}
                    </div>
                  </div>

                  <div
                    className="prlx hiw-fader"
                    data-begin="10%"
                    data-end="0%"
                    data-path-paint=""
                    data-tracker="true"
                    data-trackerfrom="1"
                    data-trackerto="0"
                    data-trackeprecisionlevel="4"
                    data-min-stroke="12"
                    data-max-stroke="100"
                    data-someonesborders={faderTrackerTarget}
                  >
                    <svg
                      viewBox="0 0 475 475"
                      preserveAspectRatio="none"
                      className={
                        idx === 0 ? "desktopSvg" : "desktopSvg _white-stroke"
                      }
                    >
                      <path
                        d={HIW_FADER_PATHS[idx]}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
