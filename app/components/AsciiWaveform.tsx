"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (peak opacity lives in globals.css: .ascii-waveform)
const SPEED = 0.00035; // wave travel speed (higher = faster)
const SPREAD = 0.6; // max wave height (1 = full hero height)
const WAVELENGTH = 520; // px; the longest layered wave (larger = broader, calmer hills)
const SMOOTH = 3; // columns averaged each side (higher = softer, rounder)
const TEXT_DIM = 0.3; // wave brightness multiplier behind headline/paragraph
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
      ctx.font = `${CELL_H - 2}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.globalAlpha = 1;
      const cols = Math.ceil(w / CELL_W);
      const rows = Math.ceil(h / CELL_H);
      const mid = rows / 2;
      // Layered sines with unrelated frequencies and slow speeds -> rounded, non-repeating hills.
      const raw: number[] = [];
      for (let c = 0; c < cols; c++) {
        const x = ((c * CELL_W) / WAVELENGTH) * Math.PI * 2;
        const v =
          Math.sin(x * 1.0 + t * SPEED * 1.0) * 0.5 +
          Math.sin(x * 1.73 - t * SPEED * 1.3 + 1.2) * 0.3 +
          Math.sin(x * 2.91 + t * SPEED * 0.7 + 2.9) * 0.15 +
          Math.sin(x * 0.47 - t * SPEED * 0.5 + 4.1) * 0.25;
        raw.push(0.5 + 0.5 * (v / 1.2)); // 0..1
      }
      for (let c = 0; c < cols; c++) {
        let sum = 0;
        let n = 0;
        for (let k = -SMOOTH; k <= SMOOTH; k++) {
          const i = c + k;
          if (i >= 0 && i < cols) { sum += raw[i]; n++; }
        }
        const reach = (0.08 + 0.92 * (sum / n)) * mid * SPREAD;
        const cx = c * CELL_W;
        for (let r = 0; r < rows; r++) {
          const dist = Math.abs(r + 0.5 - mid);
          if (dist > reach) continue;
          const k = 1 - dist / reach; // 1 at the center line, 0 at the wave tip
          const cy = r * CELL_H;
          const behindText = textBox && cx > textBox.left && cx < textBox.right && cy > textBox.top && cy < textBox.bottom;
          ctx.globalAlpha = Math.pow(k, FADE_POWER) * (behindText ? TEXT_DIM : 1);
          const ch = RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(k * (RAMP.length - 1))))];
          ctx.fillText(ch, cx, cy + CELL_H / 2);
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
