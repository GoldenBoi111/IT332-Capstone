"use client";

import { useEffect, useRef } from "react";

// Tuning knobs (size, position and peak brightness live in globals.css: .ascii-head)
const SCAN_SPEED = 0.00007; // scan band travel, in head-heights per ms (higher = faster)
const SCAN_WIDTH = 0.12; // scan band thickness as a fraction of head height
const BASE_ALPHA = 0.5; // brightness of the head body
const SCAN_BOOST = 0.4; // extra brightness inside the scan band
const CELL_W = 8;
const CELL_H = 12;
const LIGHT = ".,:'`-";
const EDGE = ":;=+*";

// Faint gaps that only suggest features (head-local coords, x in [-1,1], y in [-1,1], y down).
function inGap(x: number, y: number) {
  const eyeY = Math.abs(y + 0.14) < 0.03 && Math.abs(Math.abs(x) - 0.36) < 0.14; // closed eyes
  const browY = Math.abs(y + 0.3 - 0.04 * (Math.abs(x) - 0.36) ** 2 * 6) < 0.022 && Math.abs(Math.abs(x) - 0.38) < 0.17; // brows
  const nose = Math.abs(x) < 0.035 && y > -0.08 && y < 0.2; // nose
  const noseBase = Math.abs(y - 0.22) < 0.02 && Math.abs(x) < 0.1;
  const smile = Math.abs(y - (0.46 + 0.1 * x * x * 4)) < 0.022 && Math.abs(x) < 0.26; // slight smile
  return eyeY || browY || nose || noseBase || smile;
}

function hash(a: number, b: number) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export default function AsciiHead() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let w = 0;
    let h = 0;
    let color = "#d4ff48";

    const draw = (t: number) => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${CELL_H - 1}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      const cols = Math.floor(w / CELL_W);
      const rows = Math.floor(h / CELL_H);
      const scan = motion.matches ? 0.5 : (t * SCAN_SPEED) % 1.4 - 0.2; // sweeps top to bottom, then rests off-head
      for (let r = 0; r < rows; r++) {
        const y = (r + 0.5) / rows * 2 - 1;
        for (let c = 0; c < cols; c++) {
          const x = (c + 0.5) / cols * 2 - 1;
          const d = Math.hypot(x / 0.92, y / 0.96); // rounded, slightly taller than wide
          if (d > 1 || inGap(x, y)) continue;
          const edge = Math.max(0, (d - 0.62) / 0.38); // 0 inside, 1 at rim
          const fade = 1 - Math.max(0, (d - 0.88) / 0.12) ** 1.5; // soft faded rim
          const dense = hash(c, r) < 0.25 + edge * 0.6;
          const set = dense && edge > 0.35 ? EDGE : LIGHT;
          const ch = set[Math.floor(hash(r, c) * set.length)];
          const band = Math.max(0, 1 - Math.abs((y + 1) / 2 - scan) / SCAN_WIDTH);
          ctx.globalAlpha = Math.min(1, (BASE_ALPHA * (0.55 + 0.45 * edge) + SCAN_BOOST * band) * fade);
          ctx.fillText(ch, c * CELL_W, r * CELL_H + CELL_H / 2);
        }
      }
      ctx.globalAlpha = 1;
    };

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
    const loop = (t: number) => {
      if (t - last > 50) { last = t; draw(t); } // ~20fps is plenty for a slow scan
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

  return <canvas ref={ref} className="ascii-head" aria-hidden="true" />;
}
