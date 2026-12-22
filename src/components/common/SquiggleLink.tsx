import { useCallback, useRef } from "react";
import { SQUIGGLE_VARIANTS } from "../../data/svgPaths";

interface SquiggleLinkProps {
  href?: string;
  className?: string;
  title?: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  children: React.ReactNode;
}

export function SquiggleLink({
  href,
  className = "",
  title,
  target,
  rel,
  onClick,
  children,
}: SquiggleLinkProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const lastIdxRef = useRef<number | null>(null);
  const lenRef = useRef<number>(0);

  const handleEnter = useCallback(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const path = pathRef.current;
    if (!path) return;
    let idx: number;
    do {
      idx = Math.floor(Math.random() * SQUIGGLE_VARIANTS.length);
    } while (idx === lastIdxRef.current && SQUIGGLE_VARIANTS.length > 1);
    lastIdxRef.current = idx;
    path.setAttribute("d", SQUIGGLE_VARIANTS[idx]);
    const len = path.getTotalLength();
    lenRef.current = len;
    path.style.transition = "none";
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    path.getBoundingClientRect();
    path.style.transition = "stroke-dashoffset .5s cubic-bezier(.65,0,.35,1)";
    path.style.strokeDashoffset = "0";
  }, []);

  const handleLeave = useCallback(() => {
    const path = pathRef.current;
    if (!path) return;
    path.style.transition = "stroke-dashoffset .35s ease-in";
    path.style.strokeDashoffset = String(-lenRef.current);
  }, []);

  return (
    <a
      href={href}
      className={className}
      title={title}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      {children}
      <svg className="squiggle" viewBox="0 0 150 10" preserveAspectRatio="none" aria-hidden="true">
        <path ref={pathRef} />
      </svg>
    </a>
  );
}
