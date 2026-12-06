import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import type * as Ort from "onnxruntime-web";

type Point = { x: number; y: number };
type SimilarityMatrix = { a: number; b: number; tx: number; ty: number };

const ARCFACE_112_V2: Point[] = [
  { x: 0.34191607, y: 0.46157411 },
  { x: 0.65653393, y: 0.45983393 },
  { x: 0.500225, y: 0.64050536 },
  { x: 0.37097589, y: 0.82469196 },
  { x: 0.63151696, y: 0.82325089 },
];

const ARCFACE_112_V1: Point[] = [
  { x: 0.35473214, y: 0.45658929 },
  { x: 0.64526786, y: 0.45658929 },
  { x: 0.5, y: 0.61154464 },
  { x: 0.37913393, y: 0.776875 },
  { x: 0.62086607, y: 0.776875 },
];

const IMAGENET_MEAN = [0.485, 0.456, 0.406] as const;
const IMAGENET_STD = [0.229, 0.224, 0.225] as const;

const MEDIAPIPE_WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm";
const FACE_LANDMARKER_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

function toFivePoints(landmarks: NormalizedLandmark[], width: number, height: number): Point[] {
  const pt = (index: number) => ({
    x: landmarks[index].x * width,
    y: landmarks[index].y * height,
  });
  const mid = (first: number, second: number) => ({
    x: (landmarks[first].x + landmarks[second].x) * 0.5 * width,
    y: (landmarks[first].y + landmarks[second].y) * 0.5 * height,
  });
  return [mid(33, 133), mid(362, 263), pt(1), pt(61), pt(291)];
}

/**
 * Computes the least-squares 2D similarity transform mapping `src` to `dst`
 * (scaled by `size`), matching OpenCV's `estimateAffinePartial2D`.
 */
function estimateSimilarity2D(src: Point[], template: Point[], size: number): SimilarityMatrix | null {
  const count = src.length;
  let sxMean = 0;
  let syMean = 0;
  let dxMean = 0;
  let dyMean = 0;

  for (let i = 0; i < count; i++) {
    sxMean += src[i].x;
    syMean += src[i].y;
    dxMean += template[i].x * size;
    dyMean += template[i].y * size;
  }
  sxMean /= count;
  syMean /= count;
  dxMean /= count;
  dyMean /= count;

  let denom = 0;
  let numA = 0;
  let numB = 0;
  for (let i = 0; i < count; i++) {
    const sx = src[i].x - sxMean;
    const sy = src[i].y - syMean;
    const dx = template[i].x * size - dxMean;
    const dy = template[i].y * size - dyMean;
    denom += sx * sx + sy * sy;
    numA += sx * dx + sy * dy;
    numB += sx * dy - sy * dx;
  }

  if (denom < 1e-5) return null;
  const a = numA / denom;
  const b = numB / denom;
  const tx = dxMean - (a * sxMean - b * syMean);
  const ty = dyMean - (b * sxMean + a * syMean);
  return { a, b, tx, ty };
}

function invertSimilarity({ a, b, tx, ty }: SimilarityMatrix): SimilarityMatrix | null {
  const det = a * a + b * b;
  if (det < 1e-8) return null;
  const invA = a / det;
  const invB = -b / det;
  const invTx = -(invA * tx - invB * ty);
  const invTy = -(invB * tx + invA * ty);
  return { a: invA, b: invB, tx: invTx, ty: invTy };
}

function makeBlendMask256(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.filter = "blur(14px)";
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  // Soft inner face oval that keeps the outer hair, ears, and background clean.
  ctx.ellipse(128, 134, 82, 92, 0, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

async function loadImageElement(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function createSessionWithPreferredGpu(
  ort: typeof Ort,
  modelUrl: string,
  preferWebGpu: boolean,
): Promise<{ session: Ort.InferenceSession; backend: "webgpu" | "wasm" }> {
  if (preferWebGpu) {
    try {
      const session = await ort.InferenceSession.create(modelUrl, {
        executionProviders: ["webgpu"],
      });
      return { session, backend: "webgpu" };
    } catch {
      // Fall back to WASM if WebGPU rejects an operator or adapter is unavailable.
    }
  }
  const session = await ort.InferenceSession.create(modelUrl, {
    executionProviders: ["wasm"],
  });
  return { session, backend: "wasm" };
}

export type RealtimeFaceSwapEngine = {
  backend: "webgpu" | "wasm";
  setSourceImage: (src: string) => Promise<void>;
  swapVideoFrame: (
    video: HTMLVideoElement,
    outputCanvas: HTMLCanvasElement,
    timestampMs: number,
  ) => Promise<{ tracked: boolean }>;
  swapImageElement: (
    image: HTMLImageElement,
    outputCanvas: HTMLCanvasElement,
  ) => Promise<{ tracked: boolean }>;
  close: () => Promise<void>;
};

export async function createRealtimeFaceSwap(
  initialSourceUrl: string,
  onProgress?: (status: string) => void,
): Promise<RealtimeFaceSwapEngine> {
  onProgress?.("Loading face tracker…");
  const [{ FaceLandmarker, FilesetResolver }, ort] = await Promise.all([
    import("@mediapipe/tasks-vision"),
    import("onnxruntime-web"),
  ]);

  ort.env.wasm.wasmPaths = "/api/deepfake-model/";
  const hasWebGpu =
    typeof navigator !== "undefined" &&
    "gpu" in navigator &&
    Boolean((navigator as { gpu?: { requestAdapter?: () => Promise<unknown> } }).gpu);

  const visionFiles = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
  const imageLandmarker: FaceLandmarker = await FaceLandmarker.createFromOptions(visionFiles, {
    baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL },
    runningMode: "IMAGE",
    numFaces: 1,
  });
  const videoLandmarker: FaceLandmarker = await FaceLandmarker.createFromOptions(visionFiles, {
    baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL },
    runningMode: "VIDEO",
    numFaces: 1,
  });

  onProgress?.("Loading local AI face-swap models…");
  const [arcfaceRes, crossfaceRes, simswapRes] = await Promise.all([
    createSessionWithPreferredGpu(ort, "/api/deepfake-model/arcface_w600k_r50.onnx", hasWebGpu),
    createSessionWithPreferredGpu(ort, "/api/deepfake-model/crossface_simswap.onnx", hasWebGpu),
    createSessionWithPreferredGpu(ort, "/api/deepfake-model/simswap_256.onnx", hasWebGpu),
  ]);

  const arcfaceCanvas = document.createElement("canvas");
  arcfaceCanvas.width = 112;
  arcfaceCanvas.height = 112;
  const arcfaceCtx = arcfaceCanvas.getContext("2d", { willReadFrequently: true })!;
  const arcfaceInputData = new Float32Array(1 * 3 * 112 * 112);

  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = 256;
  cropCanvas.height = 256;
  const cropCtx = cropCanvas.getContext("2d", { willReadFrequently: true })!;
  const simswapInputData = new Float32Array(1 * 3 * 256 * 256);

  const swapCanvas = document.createElement("canvas");
  swapCanvas.width = 256;
  swapCanvas.height = 256;
  const swapCtx = swapCanvas.getContext("2d")!;
  const swapImageData = swapCtx.createImageData(256, 256);
  const blendMask = makeBlendMask256();

  let sourceEmbedding: Float32Array | null = null;
  let closed = false;

  async function computeSourceEmbedding(src: string) {
    const img = await loadImageElement(src);
    if (closed) return;
    const landmarks = imageLandmarker.detect(img).faceLandmarks[0];
    if (!landmarks) throw new Error("No face found in the replacement portrait.");
    const points = toFivePoints(landmarks, img.naturalWidth, img.naturalHeight);
    const matrix = estimateSimilarity2D(points, ARCFACE_112_V2, 112);
    if (!matrix) throw new Error("Could not align the replacement portrait.");

    arcfaceCtx.setTransform(1, 0, 0, 1, 0, 0);
    arcfaceCtx.clearRect(0, 0, 112, 112);
    arcfaceCtx.setTransform(matrix.a, matrix.b, -matrix.b, matrix.a, matrix.tx, matrix.ty);
    arcfaceCtx.drawImage(img, 0, 0);

    const { data } = arcfaceCtx.getImageData(0, 0, 112, 112);
    const plane = 112 * 112;
    for (let i = 0; i < plane; i++) {
      const p = i * 4;
      arcfaceInputData[i] = data[p] / 127.5 - 1;
      arcfaceInputData[plane + i] = data[p + 1] / 127.5 - 1;
      arcfaceInputData[plane * 2 + i] = data[p + 2] / 127.5 - 1;
    }

    const arcInput = new ort.Tensor("float32", arcfaceInputData, [1, 3, 112, 112]);
    const arcOut = await arcfaceRes.session.run({ input: arcInput });
    const rawEmb = new Float32Array(arcOut.output.data as Float32Array);
    arcOut.output.dispose?.();
    if (closed) return;

    const crossInput = new ort.Tensor("float32", rawEmb, [1, 512]);
    const crossOut = await crossfaceRes.session.run({ input: crossInput });
    const converted = new Float32Array(crossOut.output.data as Float32Array);
    crossOut.output.dispose?.();

    let normSq = 0;
    for (let i = 0; i < converted.length; i++) normSq += converted[i] * converted[i];
    const norm = Math.sqrt(normSq) || 1;
    for (let i = 0; i < converted.length; i++) converted[i] /= norm;
    sourceEmbedding = converted;
  }

  onProgress?.("Encoding replacement face…");
  await computeSourceEmbedding(initialSourceUrl);

  async function runSwapOnDrawable(
    drawable: CanvasImageSource,
    width: number,
    height: number,
    landmarks: NormalizedLandmark[] | undefined,
    outputCanvas: HTMLCanvasElement,
  ): Promise<{ tracked: boolean }> {
    const outCtx = outputCanvas.getContext("2d");
    if (!outCtx) return { tracked: false };

    if (!landmarks || !sourceEmbedding) {
      outCtx.setTransform(1, 0, 0, 1, 0, 0);
      outCtx.drawImage(drawable, 0, 0, outputCanvas.width, outputCanvas.height);
      return { tracked: false };
    }

    const points = toFivePoints(landmarks, width, height);
    const matrix = estimateSimilarity2D(points, ARCFACE_112_V1, 256);
    const inverse = matrix ? invertSimilarity(matrix) : null;
    if (!matrix || !inverse) {
      outCtx.setTransform(1, 0, 0, 1, 0, 0);
      outCtx.drawImage(drawable, 0, 0, outputCanvas.width, outputCanvas.height);
      return { tracked: false };
    }

    cropCtx.setTransform(1, 0, 0, 1, 0, 0);
    cropCtx.clearRect(0, 0, 256, 256);
    cropCtx.setTransform(matrix.a, matrix.b, -matrix.b, matrix.a, matrix.tx, matrix.ty);
    cropCtx.drawImage(drawable, 0, 0, width, height);

    const { data } = cropCtx.getImageData(0, 0, 256, 256);
    const plane = 256 * 256;
    for (let i = 0; i < plane; i++) {
      const p = i * 4;
      simswapInputData[i] = (data[p] / 255 - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
      simswapInputData[plane + i] = (data[p + 1] / 255 - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
      simswapInputData[plane * 2 + i] = (data[p + 2] / 255 - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
    }

    const targetTensor = new ort.Tensor("float32", simswapInputData, [1, 3, 256, 256]);
    const sourceTensor = new ort.Tensor("float32", sourceEmbedding, [1, 512]);
    const result = await simswapRes.session.run({ target: targetTensor, source: sourceTensor });
    const out = result.output.data as Float32Array;

    const rgba = swapImageData.data;
    for (let i = 0; i < plane; i++) {
      const p = i * 4;
      const r = out[i];
      const g = out[plane + i];
      const b = out[plane * 2 + i];
      rgba[p] = r <= 0 ? 0 : r >= 1 ? 255 : (r * 255) | 0;
      rgba[p + 1] = g <= 0 ? 0 : g >= 1 ? 255 : (g * 255) | 0;
      rgba[p + 2] = b <= 0 ? 0 : b >= 1 ? 255 : (b * 255) | 0;
      rgba[p + 3] = 255;
    }
    result.output.dispose?.();

    swapCtx.globalCompositeOperation = "source-over";
    swapCtx.putImageData(swapImageData, 0, 0);
    swapCtx.globalCompositeOperation = "destination-in";
    swapCtx.drawImage(blendMask, 0, 0);
    swapCtx.globalCompositeOperation = "source-over";

    outCtx.setTransform(1, 0, 0, 1, 0, 0);
    outCtx.drawImage(drawable, 0, 0, outputCanvas.width, outputCanvas.height);

    const scaleX = outputCanvas.width / width;
    const scaleY = outputCanvas.height / height;
    outCtx.save();
    outCtx.setTransform(
      inverse.a * scaleX,
      inverse.b * scaleY,
      -inverse.b * scaleX,
      inverse.a * scaleY,
      inverse.tx * scaleX,
      inverse.ty * scaleY,
    );
    outCtx.drawImage(swapCanvas, 0, 0);
    outCtx.restore();

    return { tracked: true };
  }

  return {
    backend: simswapRes.backend,
    async setSourceImage(src: string) {
      await computeSourceEmbedding(src);
    },
    async swapVideoFrame(video: HTMLVideoElement, outputCanvas: HTMLCanvasElement, timestampMs: number) {
      if (closed || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        return { tracked: false };
      }
      const landmarks = videoLandmarker.detectForVideo(video, timestampMs).faceLandmarks[0];
      return runSwapOnDrawable(video, video.videoWidth, video.videoHeight, landmarks, outputCanvas);
    },
    async swapImageElement(image: HTMLImageElement, outputCanvas: HTMLCanvasElement) {
      if (closed || !image.naturalWidth || !image.naturalHeight) return { tracked: false };
      const landmarks = imageLandmarker.detect(image).faceLandmarks[0];
      return runSwapOnDrawable(image, image.naturalWidth, image.naturalHeight, landmarks, outputCanvas);
    },
    async close() {
      if (closed) return;
      closed = true;
      imageLandmarker.close();
      videoLandmarker.close();
      await Promise.all([
        arcfaceRes.session.release().catch(() => {}),
        crossfaceRes.session.release().catch(() => {}),
        simswapRes.session.release().catch(() => {}),
      ]);
    },
  };
}
