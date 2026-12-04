"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (peak opacity lives in globals.css: .ascii-waveform)
const SPEED = 0.00075; // phase advance per ms (0.75 rad/s)
const MAX_HALF = 0.5; // max half-height as a fraction of hero height
const TEXT_DIM = 0.65; // wave brightness multiplier behind headline/paragraph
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

    let textBox: DOMRect | null = null;
    const measureText = () => {
      const el = canvas.parentElement?.querySelector(".hero-editorial");
      const cb = canvas.getBoundingClientRect();
      const r = el?.getBoundingClientRect();
      textBox = r ? new DOMRect(r.left - cb.left - 30, r.top - cb.top - 20, r.width + 60, r.height + 40) : null;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureText();
      color = getComputedStyle(canvas).getPropertyValue("--color-accent").trim() || color;
      draw(performance.now());
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = `bold ${CELL_H - 2}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.globalAlpha = 1;
      const cols = Math.ceil(w / CELL_W);
      const rows = Math.ceil(h / CELL_H);
      const tt = t * SPEED;
      const TAU = Math.PI * 2;
      for (let c = 0; c < cols; c++) {
        const u = cols > 1 ? c / (cols - 1) : 0;
        const sw =
          0.55 * Math.sin(TAU * 3.1 * u + tt) +
          0.3 * Math.sin(TAU * 5.3 * u - 0.7 * tt + 1.3) +
          0.15 * Math.sin(TAU * 8.7 * u + 1.3 * tt + 4);
        const halfHeight = MAX_HALF * h * (0.1 + 0.9 * Math.pow((sw + 1) / 2, 1.6));
        const cx = c * CELL_W;
        for (let r = 0; r < rows; r++) {
          const cy = r * CELL_H + CELL_H / 2;
          const dist = Math.abs(cy - h / 2);
          if (dist > halfHeight) continue;
          const k = 1 - dist / halfHeight;
          const behindText = textBox && cx > textBox.left && cx < textBox.right && cy > textBox.top && cy < textBox.bottom;
          ctx.globalAlpha = (0.2 + 0.8 * Math.pow(k, 0.9)) * (behindText ? TEXT_DIM : 1);
          const ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(k * (RAMP.length - 1))))];
          ctx.fillText(ch, cx, cy);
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
