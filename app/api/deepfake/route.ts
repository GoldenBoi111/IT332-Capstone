import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import {
  detectImageMime,
  editImageWithGemini,
  editImageWithOpenAI,
  getAiImageConfig,
  ledgerRequest,
  type ImageInput,
} from "../../lib/ai-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const maxImageUploadBytes = 5 * 1024 * 1024;
const noStore = { "Cache-Control": "no-store" };
const state = globalThis as typeof globalThis & { capstoneDeepfakeBusy?: boolean };

const formSchema = z.object({
  mode: z.enum(["snow-scene", "camera-swap"]),
  useSample: z.enum(["true", "false"]).optional(),
});

async function loadPublicImage(filename: string): Promise<ImageInput> {
  const filePath = join(process.cwd(), "public", "images", filename);
  const bytes = new Uint8Array(await readFile(filePath));
  const mimeType = detectImageMime(bytes);
  if (!mimeType) throw new Error(`Invalid server asset: ${filename}`);
  return { bytes, mimeType, filename };
}

async function hasLocalRealtimeModels() {
  const names = ["arcface_w600k_r50.onnx", "crossface_simswap.onnx", "simswap_256.onnx"];
  const checks = await Promise.all(
    names.map((name) =>
      stat(join(process.cwd(), ".local", "deepfake-models", name))
        .then((info) => info.isFile() && info.size > 0)
        .catch(() => false),
    ),
  );
  return checks.every(Boolean);
}

export async function GET() {
  const [settings, localRealtimeAvailable] = await Promise.all([
    Promise.resolve(getAiImageConfig()),
    hasLocalRealtimeModels(),
  ]);
  const hasProvider = Boolean(settings.openaiApiKey || settings.geminiApiKey);
  if (!hasProvider) {
    return Response.json(
      {
        available: false,
        localRealtimeAvailable,
        provider: null,
        ledgerActive: settings.ledgerIsConfigured,
        reason: "Add OPENAI_API_KEY (or GEMINI_API_KEY) to .env.local to enable live AI image-model deepfakes.",
      },
      { headers: noStore },
    );
  }

  const provider = settings.openaiApiKey ? "OpenAI Images" : "Gemini Image";
  const model = settings.openaiApiKey ? settings.openaiImageModel : settings.geminiImageModel;

  if (settings.ledgerIsConfigured) {
    try {
      const budget = await ledgerRequest("ai_demo_budget_status");
      const available = typeof budget.remaining_cents === "number" && budget.remaining_cents >= settings.costCents;
      return Response.json(
        {
          available,
          localRealtimeAvailable,
          provider,
          model,
          ledgerActive: true,
          reason: available ? undefined : "The project's $30 AI image allowance has been reserved.",
        },
        { headers: noStore },
      );
    } catch {
      return Response.json(
        {
          available: false,
          localRealtimeAvailable,
          provider,
          model,
          ledgerActive: true,
          reason: "The demo usage ledger is unavailable. No image request was sent.",
        },
        { headers: noStore },
      );
    }
  }

  return Response.json({ available: true, localRealtimeAvailable, provider, model, ledgerActive: false }, { headers: noStore });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "Open the deepfake demo on this site to generate images." }, { status: 403, headers: noStore });
  }
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) {
    return Response.json({ error: "Submit a photo using the deepfake demo form." }, { status: 415, headers: noStore });
  }
  const length = Number(request.headers.get("content-length"));
  if (length > maxImageUploadBytes + 65_536) {
    return Response.json({ error: "The image is too large. Choose one under 5 MB." }, { status: 413, headers: noStore });
  }
  if (state.capstoneDeepfakeBusy) {
    return Response.json(
      { error: "Another deepfake image is currently generating. Try again in a moment." },
      { status: 429, headers: { ...noStore, "Retry-After": "5" } },
    );
  }

  const settings = getAiImageConfig();
  if (!settings.openaiApiKey && !settings.geminiApiKey) {
    return Response.json(
      { error: "No image model API key is configured on the server yet. Add OPENAI_API_KEY or GEMINI_API_KEY in .env.local." },
      { status: 503, headers: noStore },
    );
  }

  state.capstoneDeepfakeBusy = true;
  try {
    const reader = request.body?.getReader();
    if (!reader) {
      return Response.json({ error: "An image upload is required." }, { status: 400, headers: noStore });
    }
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      total += next.value.length;
      if (total > maxImageUploadBytes + 65_536) {
        await reader.cancel();
        return Response.json({ error: "The image is too large. Choose one under 5 MB." }, { status: 413, headers: noStore });
      }
      chunks.push(next.value);
    }

    let form: FormData;
    try {
      form = await new Response(Buffer.concat(chunks), {
        headers: { "Content-Type": request.headers.get("content-type")! },
      }).formData();
    } catch {
      return Response.json({ error: "The uploaded image could not be read. Try choosing it again." }, { status: 400, headers: noStore });
    }

    const parsed = formSchema.safeParse({
      mode: form.get("mode"),
      useSample: form.get("useSample") ?? undefined,
    });
    if (!parsed.success) {
      return Response.json({ error: "Choose an approved deepfake demonstration mode." }, { status: 400, headers: noStore });
    }

    let userPhoto: ImageInput | null = null;
    const useSample = parsed.data.mode === "snow-scene" && parsed.data.useSample === "true";
    if (!useSample) {
      const file = form.get("photo");
      if (!(file instanceof File)) {
        return Response.json({ error: "Upload a photo or capture a camera frame first." }, { status: 400, headers: noStore });
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.length === 0 || bytes.length > maxImageUploadBytes) {
        return Response.json({ error: "Choose an image smaller than 5 MB." }, { status: 400, headers: noStore });
      }
      const mimeType = detectImageMime(bytes);
      if (!mimeType) {
        return Response.json({ error: "Use a PNG, JPEG, or WebP photo." }, { status: 400, headers: noStore });
      }
      const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
      userPhoto = { bytes, mimeType, filename: `input.${ext}` };
    }

    if (settings.ledgerIsConfigured) {
      try {
        const reservation = await ledgerRequest("reserve_ai_demo_generation", {
          requested_cost_cents: settings.costCents,
        });
        if (!reservation.allowed) {
          return Response.json(
            { error: "The project's $30 AI image allowance is fully reserved. No provider request was sent." },
            { status: 429, headers: noStore },
          );
        }
      } catch {
        return Response.json(
          { error: "The usage ledger could not approve this request. No provider request was sent." },
          { status: 503, headers: noStore },
        );
      }
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55_000);
    const abortListener = () => controller.abort();
    request.signal.addEventListener("abort", abortListener, { once: true });

    try {
      let images: ImageInput[];
      let prompt: string;
      let size: "1024x1024" | "1024x1536" = "1024x1024";

      if (parsed.data.mode === "snow-scene") {
        const [scene, sampleFace] = await Promise.all([
          loadPublicImage("family-video-call.webp"),
          useSample ? loadPublicImage("identity-portrait.jpg") : Promise.resolve(userPhoto!),
        ]);
        images = [scene, sampleFace];
        size = "1024x1536";
        prompt =
          "Edit the first image so the person inside the dark hooded winter coat has the face, facial features, skin tone, and likeness of the person in the second reference photo. Keep the exact same snowy nighttime street background, falling snow, dark winter parka hood, lighting, red and blue ambient reflections, framing, and candid phone video-call realism.";
      } else {
        const referenceFace = await loadPublicImage("identity-portrait.jpg");
        images = [userPhoto!, referenceFace];
        size = "1024x1024";
        prompt =
          "Edit the first webcam photo so the person in it has the face, facial features, and likeness of the person in the second reference portrait. Keep the exact same room background, lighting, pose, clothing, and natural webcam photo quality from the first image.";
      }

      const ledgerNote = settings.ledgerIsConfigured ? " Its reserved allowance remains counted; no automatic retry was made." : "";

      let imageDataUrl: string;
      let provider: string;
      let model: string;

      if (settings.openaiApiKey) {
        provider = "OpenAI Images";
        model = settings.openaiImageModel;
        imageDataUrl = await editImageWithOpenAI({
          apiKey: settings.openaiApiKey,
          model,
          images,
          prompt,
          size,
          quality: "medium",
          signal: controller.signal,
        });
      } else {
        provider = "Gemini Image";
        model = settings.geminiImageModel;
        imageDataUrl = await editImageWithGemini({
          apiKey: settings.geminiApiKey,
          model,
          images,
          prompt,
          signal: controller.signal,
        });
      }

      return Response.json(
        {
          imageDataUrl,
          provider,
          model,
          label: "AI-generated deepfake demonstration",
          ledgerNote: ledgerNote || undefined,
        },
        { headers: noStore },
      );
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "AbortError";
      const message = timedOut
        ? "The image model request timed out. No automatic retry was made."
        : error instanceof Error
          ? error.message
          : "The image model could not complete this deepfake edit.";
      return Response.json({ error: message }, { status: timedOut ? 504 : 502, headers: noStore });
    } finally {
      clearTimeout(timeout);
      request.signal.removeEventListener("abort", abortListener);
    }
  } finally {
    state.capstoneDeepfakeBusy = false;
  }
}
