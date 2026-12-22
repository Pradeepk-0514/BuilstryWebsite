import { Fragment } from "react";
import { WA_PATHS } from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";

interface WhoWeAreSectionProps {
  copy: SiteCopy["whoWeAre"];
}

export function WhoWeAreSection({ copy }: WhoWeAreSectionProps) {
  return (
    <div className="sub-section section-pastel section-we-are">
      <div className="section-wrap section-with-standard-margins">
        <div className="wa-block">
          <div className="wa-photo">
            <div className="wa-name poppins-extrabold">{copy.ceoCaption}</div>
          </div>

          <h3
            className="prlx poppins-extrabold"
            data-recovery-comein="up"
            data-someonesborders=".who-we-are-h3-tracker"
          >
            {copy.headingWords.map((word, idx) => (
              <Fragment key={`${word}-${idx}`}>
                {idx > 0 ? " " : null}
                <div className="word">
                  <div className="word-content">{word}</div>
                </div>
              </Fragment>
            ))}
          </h3>

          <div
            className="prlx wa-path"
            data-begin="20%"
            data-end="20%"
            data-path-paint=""
            data-tracker="true"
            data-trackerfrom="0"
            data-trackerto="1"
            data-trackeprecisionlevel="4"
            data-min-stroke="3"
            data-max-stroke="3"
            data-someonesborders=".who-we-are-lines-tracker"
          >
            <svg viewBox="0 0 245 376" className="desktopSvg orange-stroke">
              <path
                d={WA_PATHS.desktopPath}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />
            </svg>
            <svg viewBox="0 0 100 352" className="portraitSvg orange-stroke">
              <path
                d={WA_PATHS.portraitPath}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div
            className="prlx wa-arrow"
            data-begin="20%"
            data-end="20%"
            data-path-paint=""
            data-tracker="true"
            data-trackerfrom="0"
            data-trackerto="1"
            data-trackeprecisionlevel="4"
            data-min-stroke="3"
            data-max-stroke="3"
            data-someonesborders=".who-we-are-lines-tracker2"
          >
            <svg viewBox="0 0 245 376" className="desktopSvg orange-stroke">
              <path
                d={WA_PATHS.desktopArrow}
                strokeLinecap="butt"
                strokeLinejoin="round"
              />
            </svg>
            <svg viewBox="0 0 100 352" className="portraitSvg orange-stroke">
              <path
                d={WA_PATHS.portraitArrow}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="wa-text instrument-serif-regular">
            {copy.description}
          </div>
        </div>
      </div>
    </div>
  );
}
