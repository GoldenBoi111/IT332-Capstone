"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (peak opacity lives in globals.css: .ascii-waveform)
const SPEED = 0.00035; // wave travel speed (higher = faster)
const SPREAD = 0.95; // how far the wave can reach up/down (1 = full hero height)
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
        // Wave height varies along the whole width; no side-to-side fade.
        const wave =
          Math.sin(c * 0.21 + t * SPEED * 6) * 0.5 +
          Math.sin(c * 0.067 - t * SPEED * 4) * 0.35 +
          Math.sin(c * 0.43 + t * SPEED * 9) * 0.15;
        const reach = (0.3 + 0.7 * Math.abs(wave)) * mid * SPREAD;
        for (let r = 0; r < rows; r++) {
          const dist = Math.abs(r + 0.5 - mid);
          if (dist > reach) continue;
          const k = 1 - dist / reach; // 1 at the center line, 0 at the wave tip
          ctx.globalAlpha = Math.pow(k, 1.7); // strongest in the middle, fading up and down
          const ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(k * (RAMP.length - 1))))];
          ctx.fillText(ch, c * CELL_W, r * CELL_H + CELL_H / 2);
        }
      }
      ctx.globalAlpha = 1;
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
