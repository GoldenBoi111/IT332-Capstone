import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

const requestSchema = z.object({
  scenario: z.enum(["fictional-profile", "fictional-scene"]),
});

const prompts = {
  "fictional-profile":
    "Create a photorealistic editorial portrait of a completely fictional adult person who does not resemble any public figure or real person. Neutral background, natural light, shoulders-up framing. This is a synthetic-media awareness demonstration. No text, logos, uniforms, documents, or signs of authority.",
  "fictional-scene":
    "Create a photorealistic editorial image of a completely fictional everyday scene: a person looking at a phone in a quiet kitchen, no visible screen text, no identifiable person, no logos, no emergency or distress depiction. This is a synthetic-media awareness demonstration.",
} as const;

const imageModel = "gpt-image-2.5-flare";
const imageEndpoint = "https://api.openai.com/v1/images/generations";

function config() {
  const apiKey = process.env.OPENAI_API_KEY;
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const costCents = Number(process.env.AI_DEMO_COST_CENTS);
  const ledgerIsConfigured = Boolean(
    supabaseUrl && serviceKey && Number.isSafeInteger(costCents) && costCents > 0 && costCents <= 3000,
  );
  return { apiKey, supabaseUrl, serviceKey, costCents, ledgerIsConfigured };
}

async function ledgerRequest(rpcName: string, body?: Record<string, number>) {
  const settings = config();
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

export async function GET() {
  const settings = config();
  if (!settings.apiKey) {
    return NextResponse.json(
      { available: false, reason: "The live image provider has not been connected." },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!settings.ledgerIsConfigured) {
    return NextResponse.json(
      { available: false, reason: "Live generation needs the usage ledger and per-image cost configured." },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const budget = await ledgerRequest("ai_demo_budget_status");
    const available = typeof budget.remaining_cents === "number" && budget.remaining_cents >= settings.costCents;
    return NextResponse.json(
      { available, reason: available ? undefined : "The project's AI image allowance has been reserved." },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { available: false, reason: "The demo usage ledger is unavailable. No image request was sent." },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: Request) {
  const settings = config();
  if (!settings.apiKey || !settings.ledgerIsConfigured) {
    return NextResponse.json(
      { error: "Live generation is not ready. Connect the image provider, per-image cost, and usage ledger." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "The request could not be read." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose one of the approved demonstration scenes." }, { status: 400 });
  }

  try {
    const reservation = await ledgerRequest("reserve_ai_demo_generation", {
      requested_cost_cents: settings.costCents,
    });
    if (!reservation.allowed) {
      return NextResponse.json(
        { error: "The project's $30 AI image allowance is fully reserved. No provider request was sent." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "The usage ledger could not approve this request. No provider request was sent." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(imageEndpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: imageModel,
        prompt: prompts[parsed.data.scenario],
        size: "1024x1024",
        quality: "low",
        output_format: "webp",
        n: 1,
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: "The image service could not complete this request. Its reserved allowance remains counted; no automatic retry was made." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result: unknown = await response.json();
    const firstImage =
      typeof result === "object" && result !== null && "data" in result && Array.isArray(result.data)
        ? result.data[0]
        : null;
    const imageBase64 =
      typeof firstImage === "object" && firstImage !== null && "b64_json" in firstImage && typeof firstImage.b64_json === "string"
        ? firstImage.b64_json
        : null;
    if (!imageBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
      return NextResponse.json(
        { error: "The image service returned an unsupported result. Its reserved allowance remains counted." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { imageDataUrl: `data:image/webp;base64,${imageBase64}`, label: "AI-generated demonstration" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error && error.name === "AbortError"
      ? "The generation request timed out. Its reserved allowance remains counted; no automatic retry was made."
      : "The image service is unavailable right now. Its reserved allowance remains counted.";
    return NextResponse.json({ error: message }, { status: 504, headers: { "Cache-Control": "no-store" } });
  } finally {
    clearTimeout(timeout);
  }
}
