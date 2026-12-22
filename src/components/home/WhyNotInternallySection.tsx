import { useEffect, useRef } from "react";
import { ORDIX_ASSETS } from "../../assets/assets";
import { WNDII_UNDERLINES } from "../../data/svgPaths";
import type { SiteCopy } from "../../data/translations";

interface WhyNotInternallySectionProps {
  copy: SiteCopy["whyNotInternally"];
}

export function WhyNotInternallySection({ copy }: WhyNotInternallySectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { rootMargin: "350px 0px" }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} className="section-prlx section-pastel section-internally">
      <div className="section-wrap section-with-standard-margins">
        <div className="wndii-block poppins-extrabold">
          <video
            ref={videoRef}
            loop
            muted
            playsInline
            preload="metadata"
            src={ORDIX_ASSETS.videos.whyNotDoIt.mp4}
          />

          <h3 className="instrument-serif-regular">{copy.heading}</h3>

          <div className="wndii-text font-inherit">
            {copy.items.map((item, idx) => (
              <div key={item} className="prlx wndii-item poppins-extrabold">
                <div
                  className="prlx font-inherit wndii-item-text"
                  data-begin="0%"
                  data-end="10%"
                  data-opacitystart="0.7"
                  data-opacity="1"
                >
                  {item}
                </div>
                <div
                  className="prlx wndii-underline"
                  data-begin="10%"
                  data-end="40%"
                  data-path-paint=""
                  data-tracker="true"
                  data-trackerfrom="0"
                  data-trackerto="1"
                  data-trackeprecisionlevel="4"
                  data-min-stroke="2"
                  data-max-stroke="2"
                >
                  <svg
                    viewBox="0 0 150 10"
                    preserveAspectRatio="none"
                    className="desktopSvg"
                  >
                    <path
                      d={WNDII_UNDERLINES[idx % WNDII_UNDERLINES.length]}
                      strokeLinecap="butt"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            ))}
          </div>

          <div className="wndii-summery instrument-serif-regular">
            {copy.summary}
          </div>
        </div>
      </div>
    </div>
  );
}
