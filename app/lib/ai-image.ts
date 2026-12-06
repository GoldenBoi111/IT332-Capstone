export type ImageInput = {
  bytes: Uint8Array;
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  filename: string;
};

export function getAiImageConfig() {
  const openaiApiKey = process.env.OPENAI_API_KEY?.trim() || "";
  const openaiImageModel = process.env.OPENAI_IMAGE_MODEL?.trim() || "gpt-image-2.5-flare";
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const geminiImageModel = process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-3.1-flash-image";
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const costCents = Number(process.env.AI_DEMO_COST_CENTS);
  const ledgerIsConfigured = Boolean(
    supabaseUrl && serviceKey && Number.isSafeInteger(costCents) && costCents > 0 && costCents <= 3000,
  );
  return {
    openaiApiKey,
    openaiImageModel,
    geminiApiKey,
    geminiImageModel,
    supabaseUrl,
    serviceKey,
    costCents,
    ledgerIsConfigured,
  };
}

export async function ledgerRequest(rpcName: string, body?: Record<string, number>) {
  const settings = getAiImageConfig();
  if (!settings.supabaseUrl || !settings.serviceKey) throw new Error("The demo usage ledger is not configured.");

  const response = await fetch(`${settings.supabaseUrl}/rest/v1/rpc/${rpcName}`, {
    method: "POST",
    headers: {
      apikey: settings.serviceKey,
      Authorization: `Bearer ${settings.serviceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body ?? {}),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("The demo usage ledger is unavailable.");
  return response.json() as Promise<{ allowed?: boolean; remaining_cents?: number; budget_cents?: number }>;
}

export function detectImageMime(bytes: Uint8Array): ImageInput["mimeType"] | null {
  if (bytes.length < 12) return null;
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
    && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export async function editImageWithOpenAI({
  apiKey,
  model,
  images,
  prompt,
  size = "1024x1024",
  quality = "medium",
  signal,
}: {
  apiKey: string;
  model: string;
  images: ImageInput[];
  prompt: string;
  size?: "1024x1024" | "1024x1536" | "1536x1024";
  quality?: "low" | "medium" | "high";
  signal: AbortSignal;
}) {
  const form = new FormData();
  form.set("model", model);
  form.set("prompt", prompt);
  form.set("size", size);
  form.set("quality", quality);
  form.set("output_format", "webp");
  form.set("n", "1");
  // Newer GPT Image models (2.x+) reject input_fidelity; only 1.x accepts it.
  if (/^gpt-image-1(?:\.5)?$/i.test(model)) {
    form.set("input_fidelity", "high");
  }
  for (const image of images) {
    const copy = new Uint8Array(image.bytes.byteLength);
    copy.set(image.bytes);
    form.append("image[]", new Blob([copy], { type: image.mimeType }), image.filename);
  }

  const response = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = (await response.json()) as { error?: { message?: string } };
      detail = errorBody.error?.message || "";
    } catch {
      detail = "";
    }
    throw new Error(detail ? `OpenAI image edit failed (${response.status}): ${detail}` : `OpenAI image edit failed (${response.status}).`);
  }

  const result = (await response.json()) as { data?: Array<{ b64_json?: string }> };
  const imageBase64 = result.data?.[0]?.b64_json;
  if (!imageBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
    throw new Error("The OpenAI image service returned an unsupported image payload.");
  }
  return `data:image/webp;base64,${imageBase64}`;
}

export async function editImageWithGemini({
  apiKey,
  model,
  images,
  prompt,
  signal,
}: {
  apiKey: string;
  model: string;
  images: ImageInput[];
  prompt: string;
  signal: AbortSignal;
}) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            ...images.map((image) => ({
              inlineData: {
                mimeType: image.mimeType,
                data: Buffer.from(image.bytes).toString("base64"),
              },
            })),
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    }),
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    let detail = "";
    try {
      const errorBody = (await response.json()) as { error?: { message?: string } };
      detail = errorBody.error?.message || "";
    } catch {
      detail = "";
    }
    throw new Error(detail ? `Gemini image edit failed (${response.status}): ${detail}` : `Gemini image edit failed (${response.status}).`);
  }

  const result = (await response.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }>;
      };
    }>;
  };
  const parts = result.candidates?.[0]?.content?.parts ?? [];
  const imagePart = parts.find((part) => part.inlineData?.data && part.inlineData?.mimeType?.startsWith("image/"));
  const data = imagePart?.inlineData?.data;
  const mimeType = imagePart?.inlineData?.mimeType;
  if (!data || !mimeType || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) {
    throw new Error("The Gemini image service did not return an edited image.");
  }
  return `data:${mimeType};base64,${data}`;
}
