import { useEffect, useRef } from "react";
import { BuilstryParticleLogo } from "./BuilstryParticleLogo";
import { gsap } from "../../lib/gsap";
import { WAVE_MORPH_PATHS } from "../../data/svgPaths";

interface WavePreloaderProps {
  visible: boolean;
  firstTime: boolean;
  phase: "loading" | "opening" | "closing" | "idle";
  progress: number;
  onFirstTimeSequenceComplete?: () => void;
}

export function WavePreloader({ visible, firstTime, phase, progress, onFirstTimeSequenceComplete }: WavePreloaderProps) {
  const pbg1Ref = useRef<HTMLDivElement | null>(null);
  const pbg2Ref = useRef<HTMLDivElement | null>(null);
  const pbg3Ref = useRef<HTMLDivElement | null>(null);
  const path1Ref = useRef<SVGPathElement | null>(null);
  const path2Ref = useRef<SVGPathElement | null>(null);
  const path3Ref = useRef<SVGPathElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!firstTime || !visible || phase !== "loading" || completedRef.current) return;
    const timeout = window.setTimeout(() => {
      completedRef.current = true;
      onFirstTimeSequenceComplete?.();
    }, 4300);
    return () => window.clearTimeout(timeout);
  }, [firstTime, visible, phase, onFirstTimeSequenceComplete]);

  // Keep the original wave curtain choreography for subsequent in-app navigation.
  useEffect(() => {
    if (phase !== "opening" && phase !== "closing") return;
    const pbgs = [pbg1Ref.current, pbg2Ref.current, pbg3Ref.current];
    const paths = [path1Ref.current, path2Ref.current, path3Ref.current];
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const leftX = -0.501 * winH;
    const rightX = winW + 0.501 * winH;
    gsap.killTweensOf([...pbgs, ...paths]);
    if (phase === "opening") {
      gsap.set(pbgs, { x: rightX });
      paths.forEach((path) => path?.setAttribute("d", WAVE_MORPH_PATHS.from));
      gsap.to(pbg3Ref.current, { x: -0.511 * winH, duration: 0.9, ease: "sine.out" });
      gsap.to(pbg2Ref.current, { x: -0.511 * winH, duration: 0.9, ease: "sine.out", delay: 0.08 });
      gsap.to(pbg1Ref.current, { x: -0.511 * winH, duration: 0.9, ease: "sine.out", delay: 0.16 });
      paths.forEach((path, index) => {
        if (path) gsap.to(path, { attr: { d: WAVE_MORPH_PATHS.to }, duration: 0.95, ease: "sine.out", delay: index * 0.08 });
      });
    } else {
      if (firstTime) {
        gsap.set(pbgs, { x: leftX });
        paths.forEach((path) => path?.setAttribute("d", WAVE_MORPH_PATHS.to));
      }
      gsap.to(pbg1Ref.current, { x: rightX, duration: 1.07, ease: "sine.inOut" });
      gsap.to(pbg2Ref.current, { x: rightX, duration: 1.07, ease: "sine.inOut", delay: 0.1 });
      gsap.to(pbg3Ref.current, { x: rightX, duration: 1.07, ease: "sine.inOut", delay: 0.23 });
      paths.forEach((path, index) => {
        if (path) gsap.to(path, { attr: { d: WAVE_MORPH_PATHS.from }, duration: 1.07, ease: "sine.inOut", delay: index * 0.1 });
      });
    }
    return () => gsap.killTweensOf([...pbgs, ...paths]);
  }, [phase, firstTime]);

  const cls = ["loader-layout", visible ? "" : "invisible", phase === "opening" ? "loaderAnimOpening" : "", phase === "closing" ? "loaderAnimClosing" : ""].filter(Boolean).join(" ");
  const showBrand = firstTime && visible && phase === "loading";
  return (
    <div className={cls} id="loaderLayout" aria-hidden={!visible}>
      <div className="loader-wrapper1">
        <div className="preloader-background">
          <div className="pbg pbg-3" ref={pbg3Ref}><svg viewBox="0 0 3000 1000" preserveAspectRatio="none"><path ref={path3Ref} d={WAVE_MORPH_PATHS.to} /></svg></div>
          <div className="pbg pbg-2" ref={pbg2Ref}><svg viewBox="0 0 3000 1000" preserveAspectRatio="none"><path ref={path2Ref} d={WAVE_MORPH_PATHS.to} /></svg></div>
          <div className="pbg pbg-1" ref={pbg1Ref}><svg viewBox="0 0 3000 1000" preserveAspectRatio="none"><path ref={path1Ref} d={WAVE_MORPH_PATHS.to} /></svg></div>
        </div>
        {showBrand && (
          <div className="builstry-preloader" aria-label="Loading Builstry" role="status">
            <BuilstryParticleLogo />
          </div>
        )}
        {!firstTime && visible && (
          <div className="preloader-allpages" id="preloaderAllpages">
            <div className="lm-loadin-text"><div className="lm-lt-progress">{Math.round(progress)}%</div></div>
          </div>
        )}
      </div>
    </div>
  );
}
