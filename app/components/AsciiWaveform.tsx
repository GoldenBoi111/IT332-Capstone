"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (peak opacity lives in globals.css: .ascii-waveform)
const SPEED = 0.00035; // wave travel speed (higher = faster)
const CENTER = 0.42; // fade focus (0-1 across width; slightly left of the portrait)
const SPREAD = 0.34; // how wide the bright core is
const CELL_W = 11; // px per character column
const CELL_H = 16; // px per character row
const RAMP = " .:-=+*#";

export default function AsciiWaveform() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let w = 0;
    let h = 0;
    let color = "#d4ff48";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      color = getComputedStyle(canvas).getPropertyValue("--color-accent").trim() || color;
      draw(performance.now());
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${CELL_H - 2}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.globalAlpha = 1;
      const cols = Math.ceil(w / CELL_W);
      const rows = Math.ceil(h / CELL_H);
      const mid = rows / 2;
      for (let c = 0; c < cols; c++) {
        const x = c / cols;
        const g = Math.exp(-(((x - CENTER) / SPREAD) ** 2)); // 1 at center, ~0 at edges
        const env = 0.04 + 0.96 * g;
        if (env < 0.08) continue;
        ctx.globalAlpha = Math.min(1, g * g * 0.9 + 0.1 * g);
        const amp =
          (Math.sin(c * 0.21 + t * SPEED * 6) * 0.5 +
            Math.sin(c * 0.067 - t * SPEED * 4) * 0.35 +
            Math.sin(c * 0.43 + t * SPEED * 9) * 0.15) *
          env * mid * 0.8;
        for (let r = 0; r < rows; r++) {
          const reach = Math.abs(amp);
          const dist = Math.abs(r - mid);
          if (dist > reach + 1) continue;
          const k = Math.min(1, 1 - (dist / (reach + 1)) * 0.85);
          const ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(k * (RAMP.length - 1))))];
          ctx.fillText(ch, c * CELL_W, r * CELL_H + CELL_H / 2);
        }
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!motion.matches && !document.hidden) raf = requestAnimationFrame(loop);
      else draw(performance.now());
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="ascii-waveform" aria-hidden="true" />;
}
