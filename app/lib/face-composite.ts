import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

export const snowyScene = "/images/family-video-call.webp";
export const fictionalFace = "/images/family-video-replacement.webp";

type Point = { x: number; y: number };
type Face = { anchors: Point[]; outline: Point[] };
type Mask = { image: HTMLCanvasElement; face: Face };

const outline = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152,
  148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

export async function createFaceTracker() {
  const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
  const files = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm");
  return FaceLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
    },
    runningMode: "IMAGE",
    numFaces: 1,
  });
}

export async function loadFaceImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function contextOf(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not open the image preview.");
  return context;
}

export function limitPhotoSize(image: HTMLImageElement) {
  const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  contextOf(canvas).drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function toFace(landmarks: NormalizedLandmark[], width: number, height: number): Face {
  const point = (index: number) => ({
    x: landmarks[index].x * width,
    y: landmarks[index].y * height,
  });

  // The two eye corners and upper lip anchor position, scale, and roll.
  return { anchors: [point(33), point(263), point(13)], outline: outline.map(point) };
}

function traceOutline(context: CanvasRenderingContext2D, points: Point[]) {
  context.beginPath();
  for (const point of points) context.lineTo(point.x, point.y);
  context.closePath();
}

export function makeFaceMask(photo: HTMLCanvasElement, face: Face): Mask {
  const image = document.createElement("canvas");
  image.width = photo.width;
  image.height = photo.height;
  const context = contextOf(image);
  context.drawImage(photo, 0, 0);
  context.globalCompositeOperation = "destination-in";
  context.filter = "blur(4px)";
  traceOutline(context, face.outline);
  context.fill();
  return { image, face };
}

export function paintFace(
  context: CanvasRenderingContext2D,
  background: CanvasImageSource,
  replacement: Mask,
  target: Face | null,
  filter = "none",
) {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  context.drawImage(background, 0, 0, width, height);
  if (!target) return;

  const [sourceLeft, sourceRight, sourceMouth] = replacement.face.anchors;
  const [left, right, mouth] = target.anchors;
  const sx = sourceRight.x - sourceLeft.x;
  const sy = sourceRight.y - sourceLeft.y;
  const mx = sourceMouth.x - sourceLeft.x;
  const my = sourceMouth.y - sourceLeft.y;
  const divisor = sx * my - sy * mx;
  if (Math.abs(divisor) < 1) return;

  const dx = right.x - left.x;
  const dy = right.y - left.y;
  const tx = mouth.x - left.x;
  const ty = mouth.y - left.y;
  const a = (dx * my - tx * sy) / divisor;
  const b = (dy * my - ty * sy) / divisor;
  const c = (tx * sx - dx * mx) / divisor;
  const d = (ty * sx - dy * mx) / divisor;

  context.save();
  traceOutline(context, target.outline);
  context.clip();
  context.filter = filter;
  context.setTransform(a, b, c, d, left.x - a * sourceLeft.x - c * sourceLeft.y, left.y - b * sourceLeft.x - d * sourceLeft.y);
  context.drawImage(replacement.image, 0, 0);
  context.restore();
}
