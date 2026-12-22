import { useEffect, useRef, useState } from "react";

interface CustomCursorProps {
  isPreloading: boolean;
}

export function CustomCursor({ isPreloading }: CustomCursorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cursorMode, setCursorMode] = useState<
    "default" | "accent" | "accent-hi" | "play" | "read"
  >("default");
  const [mouseDown, setMouseDown] = useState(false);

  useEffect(() => {
    const isTouch = /Android|BlackBerry|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
      navigator.userAgent
    );
    if (isTouch) return;

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let active = false;
    let rafId = 0;
    let lastMode: "default" | "accent" | "accent-hi" | "play" | "read" = "default";

    const tick = () => {
      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx / 4;
      curY += dy / 4;
      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0px)`;
      }
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        active = false;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX - 47;
      targetY = e.clientY - 46;
      if (!active) {
        active = true;
        rafId = requestAnimationFrame(tick);
      }
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const nextMode = el.closest(".cursor-play")
        ? "play"
        : el.closest(".cursor-read")
          ? "read"
          : el.closest(".cursor-pointer-hi:not(.act)")
            ? "accent-hi"
            : el.closest(".cursor-pointer:not(.act)")
              ? "accent"
              : "default";
      if (nextMode !== lastMode) {
        lastMode = nextMode;
        setCursorMode(nextMode);
      }
    };

    const onDown = () => setMouseDown(true);
    const onUp = () => setMouseDown(false);

    document.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      document.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const modeClass =
    cursorMode === "accent"
      ? "cursor-accent"
      : cursorMode === "accent-hi"
        ? "cursor-accent-hi"
        : cursorMode === "play"
          ? "cursor-playbtn"
          : cursorMode === "read"
            ? "cursor-readbtn"
            : "";

  const cls = [
    "cursor-container",
    modeClass,
    mouseDown ? "mouse-down" : "",
    isPreloading ? "cursorPreloader" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cls} id="cursor_containter" ref={containerRef} aria-hidden="true">
      <div className="cursor-container-wrap">
        <div className="cursor-circle-container">
          <div className="cursor-circle">
            <div className="cursor-circle-regular" />
            <div className="cursor-circle-bg" />
            <div className="cursor-loading-text _invisible" id="cursorLoadingText">
              Loading...
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
