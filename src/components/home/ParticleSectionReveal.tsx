import { useEffect } from "react";

type Particle = {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  alpha: number;
  size: number;
  color: string;
  phase: number;
};

const SECTION_TARGETS = [
  ".mainpage-hero .mp-hero-heading",
  ".mss-header",
  ".we-optimize-h3",
  ".hiw-h3",
  ".who-its-for-h3",
  ".section-internally .wndii-block",
  ".section-we-are .wa-block",
  ".testimonials-h3",
  ".prefooter-cta",
];
const REVEAL_MS = 780;
const MAX_PARTICLES = 520;
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);

function getDisplayText(element: HTMLElement, style: CSSStyleDeclaration) {
  let text = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
  if (style.textTransform === "uppercase") text = text.toLocaleUpperCase();
  if (style.textTransform === "lowercase") text = text.toLocaleLowerCase();
  if (style.textTransform === "capitalize") {
    text = text.replace(/(^|\s)(\S)/g, (_match, space: string, character: string) => `${space}${character.toLocaleUpperCase()}`);
  }
  return text;
}

function splitToLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function ParticleSectionReveal({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let disposed = false;
    let observer: IntersectionObserver | null = null;
    let activationTimer = 0;
    let frame = 0;
    let running = false;
    let activeCanvas: HTMLCanvasElement | null = null;
    const pending: HTMLElement[] = [];
    const seen = new WeakSet<HTMLElement>();

    const removeActiveCanvas = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      activeCanvas?.remove();
      activeCanvas = null;
      running = false;
    };

    const makeParticles = (target: HTMLElement, vw: number, vh: number) => {
      const heading = target.matches("h1,h2,h3,h4")
        ? target
        : target.querySelector<HTMLElement>("h1,h2,h3,h4") ?? target;
      const rect = heading.getBoundingClientRect();
      if (rect.width < 18 || rect.height < 12) return [] as Particle[];

      const style = window.getComputedStyle(heading);
      const fontSize = Number.parseFloat(style.fontSize) || 32;
      const scale = Math.min(2, 1100 / rect.width, 360 / rect.height);
      const bufferWidth = Math.max(1, Math.ceil(rect.width * scale));
      const bufferHeight = Math.max(1, Math.ceil(rect.height * scale));
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = bufferWidth;
      sampleCanvas.height = bufferHeight;
      const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!sampleCtx) return [] as Particle[];
      sampleCtx.setTransform(scale, 0, 0, scale, 0, 0);
      const font = `${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      sampleCtx.font = font;
      sampleCtx.textBaseline = "middle";
      const trackingCtx = sampleCtx as CanvasRenderingContext2D & { letterSpacing?: string };
      if ("letterSpacing" in trackingCtx) trackingCtx.letterSpacing = style.letterSpacing;
      const text = getDisplayText(heading, style);
      if (!text) return [] as Particle[];

      const lines = splitToLines(sampleCtx, text, Math.max(20, rect.width - 8));
      const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.08;
      const blockHeight = lineHeight * lines.length;
      const firstY = Math.max(lineHeight * 0.5, (rect.height - blockHeight) / 2 + lineHeight * 0.5);
      const align = style.textAlign;
      sampleCtx.textAlign = align === "center" ? "center" : align === "right" || align === "end" ? "right" : "left";
      const anchorX = sampleCtx.textAlign === "center" ? rect.width / 2 : sampleCtx.textAlign === "right" ? rect.width : 0;
      const luminanceMatch = style.color.match(/rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/i);
      const luminance = luminanceMatch
        ? 0.2126 * Number(luminanceMatch[1]) + 0.7152 * Number(luminanceMatch[2]) + 0.0722 * Number(luminanceMatch[3])
        : 40;
      const palette = luminance > 160
        ? ["#F7F4E9", "#D8CAA4", "#A69AAE"]
        : ["#655B49", "#AA986D", "#898192"];
      sampleCtx.fillStyle = "#ffffff";
      lines.forEach((line, index) => {
        sampleCtx.fillText(line, anchorX, firstY + index * lineHeight, Math.max(20, rect.width - 4));
      });

      const pixels = sampleCtx.getImageData(0, 0, bufferWidth, bufferHeight).data;
      const stride = Math.max(2, Math.round(Math.sqrt((bufferWidth * bufferHeight) / (MAX_PARTICLES * 3.2))));
      let seed = (text.length * 7919 + Math.round(rect.width) * 17 + Math.round(rect.top) * 31) >>> 0;
      if (seed === 0) seed = 1;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const particles: Particle[] = [];
      for (let y = 0; y < bufferHeight; y += stride) {
        for (let x = 0; x < bufferWidth; x += stride) {
          const alpha = pixels[(y * bufferWidth + x) * 4 + 3] / 255;
          if (alpha < 0.25) continue;
          const colorIndex = Math.floor(random() * palette.length);
          particles.push({
            startX: random() * vw,
            startY: random() * vh,
            targetX: rect.left + (x + stride / 2) / scale,
            targetY: rect.top + (y + stride / 2) / scale,
            alpha,
            size: 1.35 + random() * 0.8,
            color: palette[colorIndex],
            phase: random() * Math.PI * 2,
          });
        }
      }
      return particles;
    };

    const runNext = () => {
      if (disposed || running || motionQuery.matches) return;
      const target = pending.shift();
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) {
        window.requestAnimationFrame(runNext);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const particles = makeParticles(target, vw, vh);
      if (particles.length === 0) {
        window.requestAnimationFrame(runNext);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.className = "particle-section-reveal-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.width = Math.ceil(vw * dpr);
      canvas.height = Math.ceil(vh * dpr);
      Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100vw",
        height: "100vh",
        zIndex: "100",
        pointerEvents: "none",
      });
      document.body.appendChild(canvas);
      activeCanvas = canvas;
      running = true;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        removeActiveCanvas();
        window.requestAnimationFrame(runNext);
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const startedAt = performance.now();

      const draw = (now: number) => {
        if (disposed || activeCanvas !== canvas || motionQuery.matches) {
          removeActiveCanvas();
          return;
        }
        const progress = clamp01((now - startedAt) / REVEAL_MS);
        const eased = easeOutCubic(progress);
        ctx.clearRect(0, 0, vw, vh);
        for (const particle of particles) {
          const fade = progress < 0.78 ? 1 : 1 - (progress - 0.78) / 0.22;
          const drift = Math.sin(particle.phase + progress * Math.PI) * (1 - eased) * 4;
          const x = particle.startX + (particle.targetX - particle.startX) * eased + drift;
          const y = particle.startY + (particle.targetY - particle.startY) * eased - drift * 0.45;
          ctx.globalAlpha = particle.alpha * clamp01(fade) * 0.9;
          ctx.fillStyle = particle.color;
          ctx.fillRect(x, y, particle.size, particle.size);
        }
        ctx.globalAlpha = 1;
        if (progress < 1) {
          frame = window.requestAnimationFrame(draw);
        } else {
          removeActiveCanvas();
          window.requestAnimationFrame(runNext);
        }
      };
      frame = window.requestAnimationFrame(draw);
    };

    const armObserver = () => {
      if (disposed || motionQuery.matches) return;
      const targets = Array.from(document.querySelectorAll<HTMLElement>(SECTION_TARGETS.join(",")));
      if (targets.length === 0) return;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          observer?.unobserve(target);
          if (seen.has(target)) continue;
          seen.add(target);
          pending.push(target);
        }
        runNext();
      }, { threshold: 0.01, rootMargin: "0px 0px -8% 0px" });
      targets.forEach((target) => observer?.observe(target));
    };

    const waitForCurtain = () => {
      if (disposed || motionQuery.matches) return;
      const loader = document.getElementById("loaderLayout");
      if (loader && !loader.classList.contains("invisible")) {
        activationTimer = window.setTimeout(waitForCurtain, 80);
        return;
      }
      armObserver();
    };

    const onMotionPreference = () => {
      if (!motionQuery.matches) return;
      window.clearTimeout(activationTimer);
      observer?.disconnect();
      observer = null;
      pending.length = 0;
      removeActiveCanvas();
    };

    if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionPreference);
    else motionQuery.addListener(onMotionPreference);
    activationTimer = window.setTimeout(waitForCurtain, 0);

    return () => {
      disposed = true;
      window.clearTimeout(activationTimer);
      observer?.disconnect();
      if (motionQuery.removeEventListener) motionQuery.removeEventListener("change", onMotionPreference);
      else motionQuery.removeListener(onMotionPreference);
      pending.length = 0;
      removeActiveCanvas();
    };
  }, [enabled]);

  return null;
}
