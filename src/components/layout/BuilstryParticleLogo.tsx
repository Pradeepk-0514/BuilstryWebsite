import { useEffect, useRef, useState } from "react";

type Particle = {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  color: string;
  alpha: number;
  size: number;
  phase: number;
};

type LogoStage = "forming" | "formed" | "glitch" | "settled";

const TARGET_WIDTH = 600;
const TARGET_HEIGHT = 180;
const FORM_END_MS = 2400;
const GLITCH_START_MS = 2860;
const FINISH_MS = 3800;
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);

export function BuilstryParticleLogo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stage, setStage] = useState<LogoStage>("forming");

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const source = new Image();
    source.src = "/img/builstry-mark.png";
    let frame = 0;
    let startedAt = 0;
    let disposed = false;
    let imageReady = false;
    let fontReady = false;
    let initialized = false;
    let resizeRequested = false;
    let activeStage: LogoStage = "forming";
    let particles: Particle[] = [];
    let viewportWidth = 1;
    let viewportHeight = 1;
    let dpr = 1;
    let lockupWidth = 1;
    let lockupScale = 1;
    let lockupX = 0;
    let lockupY = 0;
    let randomState = 18491;
    const random = () => {
      randomState = (randomState * 16807) % 2147483647;
      return (randomState - 1) / 2147483646;
    };
    const moveToStage = (nextStage: LogoStage) => {
      if (activeStage === nextStage) return;
      activeStage = nextStage;
      setStage(nextStage);
    };

    const fitCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewportWidth = Math.max(1, window.innerWidth);
      viewportHeight = Math.max(1, window.innerHeight);
      canvas.width = Math.round(viewportWidth * dpr);
      canvas.height = Math.round(viewportHeight * dpr);
      canvas.style.width = "100vw";
      canvas.style.height = "100vh";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const targetCanvas = document.createElement("canvas");
    targetCanvas.width = TARGET_WIDTH;
    targetCanvas.height = TARGET_HEIGHT;
    const targetCtx = targetCanvas.getContext("2d", { willReadFrequently: true });

    const buildParticles = () => {
      if (!targetCtx) return;
      targetCtx.clearRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);
      if (source.naturalWidth > 0) targetCtx.drawImage(source, 2, 7, 137, 166);
      targetCtx.save();
      targetCtx.fillStyle = "#ffffff";
      targetCtx.font = '700 76px "Mirano", sans-serif';
      targetCtx.textBaseline = "alphabetic";
      targetCtx.fillText("UILSTRY", 153, 132, 438);
      targetCtx.restore();

      const pixels = targetCtx.getImageData(0, 0, TARGET_WIDTH, TARGET_HEIGHT).data;
      fitCanvas();
      lockupWidth = Math.min(viewportWidth * 0.88, 480);
      lockupScale = lockupWidth / TARGET_WIDTH;
      lockupX = (viewportWidth - lockupWidth) / 2;
      lockupY = (viewportHeight - TARGET_HEIGHT * lockupScale) / 2;
      particles = [];
      randomState = 18491;

      // Sample the complete mark and word; slightly larger dots keep the formed lettering legible.
      for (let y = 0; y < TARGET_HEIGHT; y += 3) {
        for (let x = 0; x < TARGET_WIDTH; x += 3) {
          const index = (y * TARGET_WIDTH + x) * 4;
          const alpha = pixels[index + 3] / 255;
          if (alpha < 0.32) continue;
          const rgb = `${pixels[index]} ${pixels[index + 1]} ${pixels[index + 2]}`;
          particles.push({
            startX: random() * viewportWidth,
            startY: random() * viewportHeight,
            targetX: lockupX + (x + 1) * lockupScale,
            targetY: lockupY + (y + 1) * lockupScale,
            color: `rgb(${rgb})`,
            alpha,
            size: 2 + random() * 0.9,
            phase: random() * Math.PI * 2,
          });
        }
      }
    };

    const settle = () => {
      if (disposed) return;
      window.cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, viewportWidth, viewportHeight);
      moveToStage("settled");
    };

    const drawGlitchSweep = (progress: number, now: number) => {
      const sweepX = lockupX + lockupWidth * progress;
      const energy = Math.sin(Math.PI * progress);
      const sheen = ctx.createLinearGradient(sweepX - 42, 0, sweepX + 42, 0);
      sheen.addColorStop(0, "rgba(145,57,213,0)");
      sheen.addColorStop(0.32, "rgba(145,57,213,.18)");
      sheen.addColorStop(0.5, "rgba(255,255,255,.78)");
      sheen.addColorStop(0.68, "rgba(197,235,34,.22)");
      sheen.addColorStop(1, "rgba(197,235,34,0)");
      ctx.globalAlpha = energy * 0.82;
      ctx.fillStyle = sheen;
      ctx.fillRect(lockupX, lockupY, lockupWidth, TARGET_HEIGHT * lockupScale);

      // Brief RGB-like horizontal flecks make the sweep feel like a polished glitch, not a wipe.
      for (let index = 0; index < 7; index += 1) {
        const wobble = Math.sin(now * 0.021 + index * 1.73);
        if (wobble < -0.2) continue;
        const y = lockupY + ((index * 23 + 13) % TARGET_HEIGHT) * lockupScale;
        const width = (9 + ((index * 11) % 22)) * lockupScale;
        ctx.globalAlpha = energy * (0.18 + wobble * 0.38);
        ctx.fillStyle = index % 2 === 0 ? "#ffffff" : index % 3 === 0 ? "#c5eb22" : "#9139d5";
        ctx.fillRect(sweepX - width / 2, y, width, Math.max(1, 1.4 * lockupScale));
      }
      ctx.globalAlpha = 1;
    };

    const draw = (now: number) => {
      if (disposed) return;
      if (resizeRequested) {
        resizeRequested = false;
        buildParticles();
      }
      if (!startedAt) startedAt = now;
      const elapsed = now - startedAt;
      ctx.clearRect(0, 0, viewportWidth, viewportHeight);

      const formProgress = easeOutCubic((elapsed - 120) / (FORM_END_MS - 120));
      const scatterWeight = 1 - formProgress;
      const glitchProgress = clamp01((elapsed - GLITCH_START_MS) / (FINISH_MS - GLITCH_START_MS));
      if (elapsed >= FINISH_MS) {
        settle();
        return;
      }
      if (elapsed >= GLITCH_START_MS) moveToStage("glitch");
      else if (elapsed >= FORM_END_MS) moveToStage("formed");

      const sweepX = lockupX + lockupWidth * glitchProgress;
      for (const particle of particles) {
        let x: number;
        let y: number;
        let visibility = 1;
        if (elapsed < FORM_END_MS) {
          const curl = Math.sin(particle.phase + formProgress * Math.PI * 1.35) * scatterWeight;
          x = particle.startX + (particle.targetX - particle.startX) * formProgress + curl * 18;
          y = particle.startY + (particle.targetY - particle.startY) * formProgress + curl * 13;
        } else {
          x = particle.targetX;
          y = particle.targetY;
          if (elapsed >= GLITCH_START_MS) {
            visibility = clamp01((particle.targetX - sweepX + 30) / 30);
            const nearSweep = Math.max(0, 1 - Math.abs(particle.targetX - sweepX) / 34);
            x += Math.sin(now * 0.025 + particle.phase) * nearSweep * 2.8;
            y += Math.cos(now * 0.021 + particle.phase) * nearSweep * 1.4;
          }
        }
        if (visibility <= 0) continue;
        const brightness = elapsed >= GLITCH_START_MS && Math.abs(particle.targetX - sweepX) < 34 ? 1.25 : 1;
        ctx.globalAlpha = particle.alpha * Math.min(1, 0.55 + formProgress * 0.7) * visibility;
        ctx.fillStyle = brightness > 1 ? "#ffffff" : particle.color;
        ctx.fillRect(x, y, particle.size, particle.size);
      }
      ctx.globalAlpha = 1;
      if (elapsed >= GLITCH_START_MS) drawGlitchSweep(glitchProgress, now);
      ctx.globalAlpha = 1;

      frame = window.requestAnimationFrame(draw);
    };

    const maybeStart = () => {
      if (disposed || initialized || !imageReady || !fontReady) return;
      initialized = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        moveToStage("settled");
        return;
      }
      buildParticles();
      frame = window.requestAnimationFrame(draw);
    };

    const onResize = () => {
      if (initialized && !disposed) resizeRequested = true;
    };
    window.addEventListener("resize", onResize, { passive: true });
    source.onload = () => { imageReady = true; maybeStart(); };
    source.onerror = () => { imageReady = true; maybeStart(); };
    void document.fonts.load('700 76px "Mirano"').then(() => {
      fontReady = true;
      maybeStart();
    }).catch(() => {
      fontReady = true;
      maybeStart();
    });
    if (source.complete) {
      imageReady = true;
      maybeStart();
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      source.onload = null;
      source.onerror = null;
    };
  }, []);

  return (
    <div className={`builstry-preloader__visual is-${stage}`} role="status" aria-label="Loading Builstry">
      <canvas ref={canvasRef} className="builstry-particle-canvas" aria-hidden="true" />
      <div className="builstry-preloader__lockup" aria-hidden="true">
        <img className="builstry-preloader__static-mark" src="/img/builstry-mark.png" alt="" />
        <span className="builstry-preloader__static-word">UILSTRY</span>
      </div>
    </div>
  );
}
