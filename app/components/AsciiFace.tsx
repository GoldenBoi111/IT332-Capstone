"use client";
import { useEffect, useRef } from "react";

// Original half face: vector shapes are drawn off screen, then rendered purely as ASCII text.
const W = 420, H = 720, CW = 6, CH = 9;

function drawShape(g: CanvasRenderingContext2D) {
  const path = (d: string, level: number, width = 0) => {
    const p = new Path2D(d);
    const c = `rgb(${level},${level},${level})`;
    if (width) { g.strokeStyle = c; g.lineWidth = width; g.lineCap = "round"; g.stroke(p); }
    else { g.fillStyle = c; g.fill(p); }
  };
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  // narrow silhouette that tapers from the cheekbone to the chin
  const outline = "M420 38 L304 42 Q212 62 180 142 Q160 206 164 282 Q170 312 163 346 Q155 390 164 434 Q174 482 190 522 Q202 556 214 578 Q236 616 264 644 Q290 672 318 684 Q338 691 360 690 L420 690";
  const skin = new Path2D(outline + " Z");
  g.fillStyle = "rgb(62,62,62)"; g.fill(skin);

  // broad planes, heavily blurred so fat softens the bone underneath
  g.save(); g.clip(skin); g.filter = "blur(14px)";
  path("M420 60 L312 66 L236 108 L214 200 L228 262 L420 256 Z", 112);           // front of forehead
  path("M312 66 L236 108 L214 200 L228 262 L146 282 L146 200 L190 110 Z", 74);  // side of forehead
  path("M222 264 L212 320 L148 372 L136 310 L150 280 Z", 56);                   // temple
  path("M222 262 L300 242 L420 256 L420 286 L300 270 L228 292 Z", 145);         // brow
  path("M226 292 C270 270 350 276 392 300 L380 372 C330 388 260 384 222 350 Z", 58); // eye area
  path("M148 400 C180 370 240 368 290 394 C300 440 240 466 170 456 Z", 132);    // cheekbone
  path("M250 390 C300 372 360 378 374 440 C360 500 300 510 250 480 Z", 112);    // full cheek
  path("M150 462 C220 440 320 480 336 540 C290 580 210 580 172 548 Z", 82);     // lower cheek
  path("M176 568 C230 552 300 560 326 612 L292 686 L220 660 Z", 78);            // jaw
  path("M322 520 L420 510 L420 610 L330 612 Z", 88);                            // mouth mound
  path("M306 626 C340 608 390 608 420 612 L420 688 L300 686 Z", 112);           // chin
  g.filter = "blur(6px)";
  path("M396 288 L420 288 L420 470 L378 462 Z", 150);                           // nose front
  path("M392 300 L378 462 L350 456 L380 340 Z", 52);                            // nose side
  path("M322 502 L420 496 L420 524 L326 540 Z", 62);                            // under nose
  path("M334 604 L420 602 L420 624 L346 622 Z", 52);                            // under lip
  g.restore();

  // depth: the side of the face turns away from the light, like a 35 mm portrait
  g.save(); g.clip(skin); g.filter = "blur(18px)";
  const shade = g.createLinearGradient(0, 40, 0, 690);
  shade.addColorStop(0, "rgba(0,0,0,0.2)");
  shade.addColorStop(0.4, "rgba(0,0,0,0.45)");
  shade.addColorStop(0.65, "rgba(0,0,0,0.7)");
  shade.addColorStop(1, "rgba(0,0,0,0.25)");
  g.strokeStyle = shade; g.lineWidth = 96; g.stroke(new Path2D(outline));
  g.fillStyle = "rgba(0,0,0,0.3)";
  g.fill(new Path2D("M158 420 C196 450 222 520 262 566 C288 604 300 636 322 690 L220 690 L140 520 Z"));
  // keep faint characters in the deepest shadow so the cheek never becomes a hole
  g.filter = "none"; g.globalCompositeOperation = "lighten";
  g.fillStyle = "rgb(34,34,34)"; g.fill(skin);
  g.globalCompositeOperation = "source-over"; g.filter = "blur(14px)";
  // light that stays on the front of the cheek and the chin
  g.globalCompositeOperation = "lighter";
  g.fillStyle = "rgb(34,34,34)";
  g.fill(new Path2D("M262 392 C310 374 366 384 376 438 C362 486 306 496 266 466 Z"));
  g.fill(new Path2D("M326 630 C352 614 396 614 420 618 L420 672 L324 672 Z"));
  g.restore();

  path("M244 338 C270 305 340 300 372 340 C340 362 280 364 244 338 Z", 118);    // closed lid
  const rim = g.createLinearGradient(0, 40, 0, 690);
  rim.addColorStop(0, "rgb(130,130,130)");
  rim.addColorStop(0.4, "rgb(88,88,88)");
  rim.addColorStop(0.65, "rgb(60,60,60)");
  rim.addColorStop(1, "rgb(92,92,92)");
  g.strokeStyle = rim; g.lineWidth = 5; g.stroke(new Path2D(outline));
  path("M222 282 C254 252 330 248 378 272", 245, 12);                            // eyebrow
  path("M246 332 C275 310 340 308 372 338", 100, 4);                            // lid crease
  path("M244 338 C280 360 340 362 372 340", 255, 8);                            // closed eye
  path("M392 360 L386 432", 165, 6);                                            // nose bridge edge
  path("M388 428 C346 432 342 482 372 486 C386 470 402 488 420 494", 245, 10);  // nostril
  path("M314 556 C340 546 368 522 394 532 C404 540 412 534 420 534 L420 552 C386 552 350 556 314 556 Z", 225); // upper lip
  path("M314 557 C350 556 390 560 420 556", 25, 5);                             // mouth line
  path("M328 566 C356 598 394 600 420 598 L420 564 C386 566 356 564 328 566 Z", 170); // lower lip
}

export default function AsciiFace({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true });
    if (!canvas || !g || !o) return;
    drawShape(o);
    const data = o.getImageData(0, 0, W, H).data;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.scale(dpr, dpr);
    const accent = "#d9ff5f";
    const dim = "01:;i!|", mid = "01il7[]+", bright = "08#%&@";
    const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SWEEP = 3.2, PAUSE = 0.8, TRAIL = 130; // seconds, seconds, pixels

    const draw = (t: number) => {
      // scan position runs from the top past the bottom, then rests before the next pass
      const scanY = still ? -999 : ((t % (SWEEP + PAUSE)) / SWEEP) * (H + TRAIL);
      g.clearRect(0, 0, W, H);
      g.font = `bold ${CH}px monospace`;
      g.textBaseline = "top";
      for (let x = 0, i = 0; x < W; x += CW, i++) {
        for (let y = 0, j = 0; y < H; y += CH, j++) {
          const v = data[((y + 4) * W + (x + 3)) * 4] / 255;
          if (v < 0.07) continue;
          const behind = scanY - y;
          const onLine = behind >= 0 && behind < CH * 2;
          const trail = behind >= 0 && behind < TRAIL ? 1 - behind / TRAIL : 0;
          const set = onLine || v > 0.62 ? bright : v > 0.36 ? mid : dim;
          const speed = onLine ? 12 : 0.4; // characters flicker fast while being read
          const pick = Math.floor(hash(i, j + Math.floor(t * speed + hash(j, i) * 5)) * set.length);
          g.fillStyle = onLine ? "#f6ffd6" : accent;
          g.globalAlpha = onLine ? 1 : Math.min(1, 0.12 + Math.pow(v, 1.25) * 1.65 + trail * trail * 0.5);
          g.fillText(set[pick], x, y);
        }
      }
      g.globalAlpha = 1;
    };

    let t = 0;
    draw(t);
    const timer = still ? undefined : window.setInterval(() => {
      if (!document.hidden) draw((t += 0.05));
    }, 50);
    return () => window.clearInterval(timer);
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" style={{ filter: "drop-shadow(0 0 3px rgba(217,255,95,0.55)) drop-shadow(0 0 14px rgba(217,255,95,0.22))" }} />;
}
