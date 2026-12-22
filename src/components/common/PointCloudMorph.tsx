import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

interface Particle {
  // Shattered 3D origin
  ox: number;
  oy: number;
  oz: number;
  // Target 2D glyph position relative to center
  tx: number;
  ty: number;
  // Render tuning
  size: number;
  color: string;
  band: number;
  delay: number;
}

const LIGHT_PALETTE = ["#1C1D23", "#1C1D23", "#9139D5", "#FF1724", "#C5EB22"];
const DARK_PALETTE = ["#F7F4E9", "#C5EB22", "#C5EB22", "#9139D5", "#FF1724"];

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function sampleTextTargets(
  text: string,
  width: number,
  height: number,
  step: number,
  maxFontPx: number
): { x: number; y: number }[] {
  const off = document.createElement("canvas");
  const w = Math.max(120, Math.round(width));
  const h = Math.max(80, Math.round(height));
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const label = text.trim() || "Builstry";
  // Fit text cleanly inside canvas width with generous margin
  let fontSize = maxFontPx;
  ctx.font = `800 ${fontSize}px Poppins, "Helvetica Neue", Arial, sans-serif`;
  const measured = ctx.measureText(label).width;
  const targetW = w * 0.84;
  if (measured > targetW && measured > 0) {
    fontSize = Math.max(20, Math.floor((fontSize * targetW) / measured));
  }

  ctx.clearRect(0, 0, w, h);
  ctx.font = `800 ${fontSize}px Poppins, "Helvetica Neue", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(label, w / 2, h / 2);

  const img = ctx.getImageData(0, 0, w, h).data;
  const pts: { x: number; y: number }[] = [];
  const stride = Math.max(2, Math.round(step));
  for (let y = 0; y < h; y += stride) {
    const row = y * w * 4;
    for (let x = 0; x < w; x += stride) {
      if (img[row + x * 4 + 3] > 128) {
        pts.push({ x: x - w / 2, y: y - h / 2 });
      }
    }
  }
  return pts;
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface ParticleMorphCanvasProps {
  text: string;
  active: boolean;
  theme?: "light" | "dark";
  durationMs?: number;
  particleScale?: number;
  showStaticText?: boolean;
  className?: string;
  style?: CSSProperties;
  density?: number;
  onComplete?: () => void;
}

/**
 * Reusable 3D point-cloud particle morphing renderer:
 * 1) Enlarged shattered 3D particle cloud with subtle rotation & pointer parallax
 * 2) Brief horizontal glitch slide with chromatic scan-band split
 * 3) Smooth morph into crisp static text / completion callback
 */
export function ParticleMorphCanvas({
  text,
  active,
  theme = "dark",
  durationMs = 1100,
  particleScale = 1,
  showStaticText = false,
  className = "",
  style,
  density = 1,
  onComplete,
}: ParticleMorphCanvasProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!active) {
      setSettled(false);
      return;
    }

    if (prefersReducedMotion()) {
      setSettled(true);
      const id = window.setTimeout(() => onCompleteRef.current?.(), 0);
      return () => window.clearTimeout(id);
    }

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setSettled(true);
      onCompleteRef.current?.();
      return;
    }

    const rect = wrap.getBoundingClientRect();
    const width = Math.max(240, rect.width || window.innerWidth);
    const height = Math.max(120, rect.height || Math.min(360, window.innerHeight * 0.45));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const maxFontPx = Math.min(width * 0.16, height * 0.44, 150);
    const baseStep = Math.max(3, Math.round((width < 600 ? 4 : 5) / Math.max(0.5, density)));
    let targets = sampleTextTargets(text, width, height, baseStep, maxFontPx);
    // Cap particle count for locked 60fps across mobile & desktop
    const maxCount = width < 600 ? 680 : 1250;
    if (targets.length > maxCount) {
      const pickEvery = targets.length / maxCount;
      const reduced: { x: number; y: number }[] = [];
      for (let i = 0; i < maxCount; i++) {
        reduced.push(targets[Math.floor(i * pickEvery)]);
      }
      targets = reduced;
    }

    const palette = theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
    const spreadX = width * 0.55;
    const spreadY = height * 0.65;
    const spreadZ = 480;

    const particles: Particle[] = targets.map((pt, i) => {
      // Deterministic-ish wide 3D shatter shell
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radial = 0.45 + Math.random() * 0.85;
      return {
        ox: Math.cos(angle) * spreadX * radial + (Math.random() - 0.5) * 90,
        oy: Math.sin(angle) * spreadY * radial + (Math.random() - 0.5) * 90,
        oz: (Math.random() - 0.5) * 2 * spreadZ,
        tx: pt.x,
        ty: pt.y,
        // Enlarged shattered particles that sharpen into glyph dots
        size: (3.2 + Math.random() * 4.4) * particleScale,
        color: palette[i % palette.length],
        band: Math.floor(((pt.y + height / 2) / height) * 8),
        delay: Math.random() * 0.14,
      };
    });

    const fov = 560;
    const start = performance.now();
    let rafId = 0;
    let done = false;

    const render = (now: number) => {
      if (done) return;
      const elapsed = now - start;
      const rawT = Math.min(1, elapsed / durationMs);

      ctx.clearRect(0, 0, width, height);

      // Brief horizontal glitch slide window (0.20 -> 0.44)
      const glitchWin =
        rawT > 0.2 && rawT < 0.44
          ? Math.sin(((rawT - 0.2) / 0.24) * Math.PI)
          : 0;
      const slideOffset =
        glitchWin *
        (Math.sin(rawT * 62) * 34 + (rawT < 0.32 ? -22 : 18)) *
        particleScale;

      // Subtle 3D rotation settles cleanly to 0
      const rotProgress = 1 - easeOutExpo(Math.min(1, rawT / 0.82));
      const ptrX = pointerRef.current.active ? pointerRef.current.x * 0.22 : 0;
      const ptrY = pointerRef.current.active ? pointerRef.current.y * 0.16 : 0;
      const rotY = Math.sin(rawT * Math.PI * 1.1) * 0.48 * rotProgress + ptrX * rotProgress;
      const rotX = Math.cos(rawT * Math.PI * 0.9) * 0.22 * rotProgress - ptrY * rotProgress;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Fade out particles cleanly at end when static text takes over
      const canvasFade =
        showStaticText && rawT > 0.84 ? Math.max(0, 1 - (rawT - 0.84) / 0.16) : 1;
      const settleTextAlpha = showStaticText && rawT > 0.8 ? (rawT - 0.8) / 0.2 : 0;

      const cx = width / 2;
      const cy = height / 2;

      ctx.globalAlpha = canvasFade;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.max(
          0,
          Math.min(1, (rawT - p.delay * 0.7) / (0.86 - p.delay * 0.5))
        );
        const m = easeInOutCubic(localT);

        // Interpolate 3D shattered position -> crisp glyph target (z -> 0)
        let x = p.ox + (p.tx - p.ox) * m;
        let y = p.oy + (p.ty - p.oy) * m;
        const z = p.oz * (1 - m);

        // Horizontal scan-band glitch offset
        if (glitchWin > 0.02) {
          const bandDir = p.band % 2 === 0 ? 1 : -1;
          const jitter = Math.sin(rawT * 95 + p.band * 1.7) * 18 * glitchWin;
          x += bandDir * slideOffset * 0.65 + jitter;
        }

        // Apply 3D rotation
        const rx = x * cosY + z * sinY;
        const rz1 = -x * sinY + z * cosY;
        const ry = y * cosX - rz1 * sinX;
        const rz = y * sinX + rz1 * cosX;

        const persp = fov / (fov + rz + 120);
        const sx = cx + rx * persp;
        const sy = cy + ry * persp;

        // Subtle interactive pointer repulsion while morphing
        let dxRep = 0;
        let dyRep = 0;
        if (pointerRef.current.active && rawT < 0.88) {
          const mx = (pointerRef.current.x + 1) * 0.5 * width;
          const my = (pointerRef.current.y + 1) * 0.5 * height;
          const dx = sx - mx;
          const dy = sy - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < 8100 && d2 > 1) {
            const push = (1 - Math.sqrt(d2) / 90) * 14 * (1 - m * 0.5);
            const inv = 1 / Math.sqrt(d2);
            dxRep = dx * inv * push;
            dyRep = dy * inv * push;
          }
        }

        // Particle size shrinks smoothly from enlarged shattered chunks to crisp dots
        const curSize =
          (p.size * (1 - m * 0.58) + 1.15 * m) * Math.max(0.45, Math.min(2.2, persp));

        const fx = sx + dxRep;
        const fy = sy + dyRep;

        // Chromatic horizontal split ghost during glitch slide
        if (glitchWin > 0.25 && i % 3 === 0) {
          ctx.fillStyle = theme === "dark" ? "#FF1724" : "#9139D5";
          ctx.fillRect(fx - slideOffset * 0.45 - curSize * 0.5, fy - curSize * 0.5, curSize, curSize);
          ctx.fillStyle = "#C5EB22";
          ctx.fillRect(fx + slideOffset * 0.45 - curSize * 0.5, fy - curSize * 0.5, curSize, curSize);
        }

        ctx.fillStyle = p.color;
        ctx.fillRect(fx - curSize * 0.5, fy - curSize * 0.5, curSize, curSize);
      }

      ctx.globalAlpha = 1;

      if (showStaticText && settleTextAlpha > 0) {
        const fontSize = Math.min(width * 0.16, height * 0.44, 150);
        ctx.font = `800 ${fontSize}px Poppins, "Helvetica Neue", Arial, sans-serif`;
        const measured = ctx.measureText(text).width;
        const fitted =
          measured > width * 0.84 && measured > 0
            ? Math.max(20, (fontSize * width * 0.84) / measured)
            : fontSize;
        ctx.font = `800 ${fitted}px Poppins, "Helvetica Neue", Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = Math.min(1, settleTextAlpha);
        ctx.fillStyle = theme === "dark" ? "#F7F4E9" : "#1C1D23";
        ctx.fillText(text, cx, cy);
        ctx.globalAlpha = 1;
      }

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(render);
      } else {
        done = true;
        setSettled(true);
        onCompleteRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      done = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [active, density, durationMs, particleScale, showStaticText, text, theme]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    pointerRef.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointerRef.current.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  return (
    <div
      ref={wrapRef}
      className={`pcm-canvas-wrap ${settled ? "pcm-settled" : ""} ${className}`.trim()}
      style={style}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="pcm-canvas" />
      {showStaticText && (
        <span
          className={`pcm-static-text poppins-extrabold ${settled ? "is-visible" : ""}`.trim()}
          style={{ color: theme === "dark" ? "#F7F4E9" : "#1C1D23" }}
        >
          {text}
        </span>
      )}
    </div>
  );
}

export interface UsePointCloudRevealOptions {
  enabled?: boolean;
  threshold?: number;
  rootMargin?: string;
}

export function usePointCloudReveal({
  enabled = true,
  threshold = 0.01,
  rootMargin = "0px 0px -6% 0px",
}: UsePointCloudRevealOptions = {}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<"pending" | "morphing" | "revealed">(() =>
    prefersReducedMotion() ? "revealed" : "pending"
  );

  useEffect(() => {
    if (!enabled || phase !== "pending") return;
    const el = ref.current;
    if (!el) return;

    const trigger = () => {
      setPhase((prev) => (prev === "pending" ? "morphing" : prev));
    };

    // Check immediate intersection so above-the-fold or jumped sections always trigger
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      trigger();
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          obs.disconnect();
          trigger();
        }
      },
      { threshold, rootMargin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [enabled, phase, rootMargin, threshold]);

  const onMorphComplete = () => {
    setPhase("revealed");
  };

  return { ref, phase, onMorphComplete };
}

export interface PointCloudRevealProps {
  label: string;
  children: ReactNode;
  theme?: "light" | "dark";
  enabled?: boolean;
  durationMs?: number;
  mode?: "viewport" | "local";
  particleScale?: number;
  density?: number;
  className?: string;
  style?: CSSProperties;
  onRevealed?: () => void;
}

/**
 * Reusable scroll-triggered 3D point-cloud particle morphing wrapper.
 * Preserves exact DOM flow, heights, and sticky positioning (no overflow:hidden/transform).
 * Content stays hidden until the particle morph finishes, then reveals crisply.
 */
export function PointCloudReveal({
  label,
  children,
  theme = "light",
  enabled = true,
  durationMs = 920,
  mode = "viewport",
  particleScale = 1,
  density = 0.9,
  className = "",
  style,
  onRevealed,
}: PointCloudRevealProps) {
  const { ref, phase, onMorphComplete } = usePointCloudReveal({ enabled });
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (phase === "revealed" && !notifiedRef.current) {
      notifiedRef.current = true;
      onRevealed?.();
    }
  }, [onRevealed, phase]);

  return (
    <div
      ref={ref}
      className={`pcm-wrap pcm-mode-${mode} ${className}`.trim()}
      data-pcm={phase}
      style={style}
    >
      {phase === "morphing" && (
        <div className={`pcm-overlay pcm-overlay-${mode}`} aria-hidden="true">
          <div className="pcm-overlay-inner">
            <ParticleMorphCanvas
              text={label}
              active
              theme={theme}
              durationMs={durationMs}
              particleScale={particleScale}
              density={density}
              onComplete={onMorphComplete}
            />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
