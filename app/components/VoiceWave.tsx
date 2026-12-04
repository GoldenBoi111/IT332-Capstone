"use client";
import { useEffect, useRef } from "react";

// Vertical voice waveform drawn purely as ASCII text.
const W = 300, H = 720, CW = 6, CH = 9;

export default function VoiceWave({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const dpr = window.devicePixelRatio || 1;
    let h = H;
    const fit = () => {
      h = canvas.clientWidth ? Math.round(canvas.clientHeight * W / canvas.clientWidth) : H;
      canvas.width = W * dpr; canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const accent = "#d9ff5f";
    const dim = "01:;i!|", mid = "01il7[]+", bright = "08#%&@";
    const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const TAU = Math.PI * 2;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (t: number) => {
      g.clearRect(0, 0, W, h);
      g.font = `bold ${CH}px monospace`;
      g.textBaseline = "top";
      // loudness rises and falls like someone talking
      const voice = still ? 0.85 : 0.45 + 0.55 * Math.abs(Math.sin(t * 2.3) * 0.65 + Math.sin(t * 3.7 + 1) * 0.35);
      const p = t * 2.2;
      for (let y = 0, j = 0; y < h; y += CH, j++) {
        const u = y / H;
        const s = 0.55 * Math.sin(TAU * 3.1 * u - p) + 0.30 * Math.sin(TAU * 5.3 * u + 0.7 * p + 1.3) + 0.15 * Math.sin(TAU * 8.7 * u - 1.3 * p + 4);
        const taper = Math.pow(Math.sin(Math.PI * (0.03 + (y / h) * 0.94)), 0.5);
        const half = (W / 2 - 8) * (0.10 + 0.90 * Math.pow((s + 1) / 2, 1.6)) * voice * taper;
        for (let x = 0, i = 0; x < W; x += CW, i++) {
          const d = Math.abs(x + CW / 2 - W / 2);
          if (d > half) continue;
          const k = 1 - d / half; // 1 on the center line, 0 at the tips
          const set = k > 0.72 ? bright : k > 0.38 ? mid : dim;
          const pick = Math.floor(hash(i, j + Math.floor(t * 1.5 + hash(j, i) * 5)) * set.length);
          g.fillStyle = k > 0.9 ? "#f6ffd6" : accent;
          g.globalAlpha = 0.20 + 0.80 * Math.pow(k, 0.9);
          g.fillText(set[pick], x, y);
        }
      }
      g.globalAlpha = 1;
    };

    let t = 0;
    draw(t);
    const observer = new ResizeObserver(() => { fit(); draw(t); });
    observer.observe(canvas);
    const timer = still ? undefined : window.setInterval(() => {
      if (!document.hidden) draw((t += 0.05));
    }, 50);
    return () => { window.clearInterval(timer); observer.disconnect(); };
  }, []);

  const glow = "drop-shadow(0 0 3px rgba(217,255,95,0.55)) drop-shadow(0 0 14px rgba(217,255,95,0.22))";
  return <canvas ref={ref} className={className} style={{ filter: glow }} aria-hidden="true" />;
}
