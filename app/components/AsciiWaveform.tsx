"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (peak opacity lives in globals.css: .ascii-waveform)
const SPEED = 0.00035; // wave travel speed (higher = faster)
const SPREAD = 0.9; // peak height reach (1 = full hero height)
const PEAK_SPACING = 170; // px between peaks (smaller = more peaks)
const FADE_POWER = 2.2; // higher = fainter peak tips, tighter bright core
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
        // Evenly spaced peaks across the full width, each with its own slowly changing height.
        const px = (c * CELL_W) / PEAK_SPACING;
        const peak = Math.abs(Math.sin(px * Math.PI + t * SPEED * 3));
        const vary = 0.55 + 0.45 * Math.sin(px * 2.3 + 1.7 - t * SPEED * 2.5) * Math.sin(px * 0.9 + t * SPEED);
        const reach = (0.12 + 0.88 * peak * Math.abs(vary + 0.45)) * mid * SPREAD;
        for (let r = 0; r < rows; r++) {
          const dist = Math.abs(r + 0.5 - mid);
          if (dist > reach) continue;
          const k = 1 - dist / reach; // 1 at the center line, 0 at the wave tip
          ctx.globalAlpha = Math.pow(k, FADE_POWER); // strongest in the middle, fading up and down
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
