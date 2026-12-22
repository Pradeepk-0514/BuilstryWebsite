import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Swiper from "swiper";
import { FreeMode } from "swiper/modules";
import type { SiteCopy } from "../../data/translations";
import type { TestimonialItem } from "../../types/site";

interface TestimonialsSectionProps {
  copy: SiteCopy["testimonials"];
  children?: ReactNode;
}

function TestimonialPortrait({
  item,
  index,
  shouldLoad,
}: {
  item: TestimonialItem;
  index: number;
  shouldLoad: boolean;
}) {
  const uniqueId = useId().replace(/:/g, "");
  const maskId = `mask-reveal-${index}-${uniqueId}`;
  const pathRef = useRef<SVGPathElement | null>(null);
  const totalLenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    totalLenRef.current = len;
    path.setAttribute("stroke-dasharray", `0 ${len}`);
    path.setAttribute("stroke-width", "1");

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const animateReveal = (target: number) => {
    const path = pathRef.current;
    const totalLength = totalLenRef.current;
    if (!path || totalLength <= 0) return;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    const startVal = progressRef.current;
    const duration = 600;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = startVal + (target - startVal) * eased;
      progressRef.current = current;

      const dash = current * totalLength;
      const strokeWidth = 1 + (item.maxStroke - 1) * current;
      path.setAttribute("stroke-dasharray", `${dash} ${totalLength}`);
      path.setAttribute("stroke-width", `${strokeWidth}`);

      if (elapsed < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  return (
    <div
      className="testimonials-card__photo"
      onMouseEnter={() => animateReveal(1)}
      onMouseLeave={() => animateReveal(0)}
    >
      <svg
        viewBox="0 0 400 462"
        preserveAspectRatio="none"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <path
            ref={pathRef}
            d={item.maskPath}
            fill="none"
            stroke="white"
            strokeLinejoin="round"
            strokeWidth="1"
            strokeDashoffset="0"
            shapeRendering="geometricPrecision"
            strokeLinecap="butt"
          />
        </mask>
        {shouldLoad && (
          <image
            href={item.photo}
            width="400"
            height="462"
            preserveAspectRatio="xMidYMid slice"
            mask={`url(#${maskId})`}
          />
        )}
      </svg>
    </div>
  );
}

export function TestimonialsSection({ copy, children }: TestimonialsSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const swiperElRef = useRef<HTMLDivElement | null>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setNearViewport(true);
            loadObserver.disconnect();
          }
        }
      },
      { rootMargin: "1000px 0px" }
    );

    const animObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          section.classList.toggle("is-offscreen", !entry.isIntersecting);
        }
      },
      { rootMargin: "200px 0px" }
    );

    loadObserver.observe(section);
    animObserver.observe(section);
    return () => {
      loadObserver.disconnect();
      animObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = swiperElRef.current;
    if (!el) return;

    const swiper = new Swiper(el, {
      modules: [FreeMode],
      slidesPerView: "auto",
      freeMode: {
        enabled: true,
        momentumBounce: true,
      },
      grabCursor: true,
      observer: false,
      watchSlidesProgress: false,
    });

    return () => {
      swiper.destroy(true, true);
    };
  }, [copy]);

  return (
    <div ref={sectionRef} className="prlx testimonials-body is-offscreen" id="testimonials">
      <div
        className="prlx testimonials-outer"
        data-enduptotop="true"
        data-end="70%"
        data-borderradiusfrom="0em"
        data-borderradius="5em"
        data-scale="0.98, 0.98, 1"
        data-reverse="true"
        data-portrait="false"
      >
        <div
          className="prlx testimonials-outer-2"
          data-beginfrombottom="true"
          data-borderradiusfrom="0em"
          data-borderradius="5em"
          data-scale="0.98, 0.98, 1"
          data-someonesborders=".testimonials-outer"
          data-portrait="false"
        >
          <div
            className="testimonials-wrap"
            data-enduptotop="true"
            data-end="70%"
            data-scale="1.0204, 1.0204, 1"
            data-reverse="true"
            data-someonesborders=".testimonials-outer"
            data-portrait="false"
          >
            <div
              className="testimonials-wrap-2"
              data-beginfrombottom="true"
              data-scale="1.0204, 1.0204, 1"
              data-someonesborders=".testimonials-outer"
              data-portrait="false"
            >
              <h3 className="testimonials-h3 poppins-extrabold">
                {copy.headingBefore} <span /> {copy.headingAfter}
                <div className="yoga" />
              </h3>

              <div
                ref={swiperElRef}
                className="testimonials-container swiper"
                data-custom-scroll-axis="horizontal"
              >
                <div
                  className="prlx swiper-wrapper"
                  data-recovery-comein="up"
                  style={{ cursor: "grab" }}
                >
                  <div className="testimonials-card-blank swiper-slide" />

                  {copy.items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="testimonials-card swiper-slide"
                    >
                      <div className="testimonials-card2">
                        <div className="testimonials-card-wrap">
                          <TestimonialPortrait
                            item={item}
                            index={idx}
                            shouldLoad={nearViewport}
                          />

                          <div className="testimonials-card__header">
                            <p className="testimonials-card__name instrument-serif-regular">
                              {item.name}
                            </p>
                            <p className="testimonials-card__role instrument-serif-regular">
                              {item.role}
                            </p>
                          </div>

                          <div className="testimonials-card__bottom">
                            <div className="testimonials-card__indicator poppins-extrabold">
                              {item.quote}
                            </div>
                            <div className="testimonials-card__number" />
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
      </div>

      {children}
    </div>
  );
}
