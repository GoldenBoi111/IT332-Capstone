import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";

export const runtime = "nodejs";

const onnxModels = new Set(["simswap_256.onnx", "arcface_w600k_r50.onnx", "crossface_simswap.onnx"]);
const ortRuntimeFiles = new Map<string, string>([
  ["ort-wasm-simd-threaded.jsep.mjs", "application/javascript; charset=utf-8"],
  ["ort-wasm-simd-threaded.jsep.wasm", "application/wasm"],
  ["ort-wasm-simd-threaded.mjs", "application/javascript; charset=utf-8"],
  ["ort-wasm-simd-threaded.wasm", "application/wasm"],
]);

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;

  let file: string;
  let contentType: string;

  if (onnxModels.has(name)) {
    file = join(process.cwd(), ".local", "deepfake-models", name);
    contentType = "application/octet-stream";
  } else if (ortRuntimeFiles.has(name)) {
    file = join(process.cwd(), "node_modules", "onnxruntime-web", "dist", name);
    contentType = ortRuntimeFiles.get(name)!;
  } else {
    return new Response(null, { status: 404 });
  }

  const info = await stat(/*turbopackIgnore: true*/ file).catch(() => null);
  if (!info?.isFile() || info.size === 0) return new Response(null, { status: 404 });

  return new Response(Readable.toWeb(createReadStream(/*turbopackIgnore: true*/ file)) as ReadableStream<Uint8Array>, {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(info.size),
      "Cache-Control": "public, max-age=86400",
    },
  });
}
