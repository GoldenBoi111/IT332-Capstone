import { z } from "zod";
import { cloneVoice, qwenAvailability } from "../../lib/qwen";
import { maxVoiceUploadBytes, validateReferenceWav, voiceScenarios } from "../../lib/voice-demo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 190;

// One GPU job per local Node process; use a persistent queue before running multiple workers.
const state = globalThis as typeof globalThis & { capstoneVoiceBusy?: boolean };
const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  return Response.json({ ...await qwenAvailability(), provider: "Qwen3-TTS Base / audio.cpp", scenarios: voiceScenarios }, { headers: noStore });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return Response.json({ error: "Open the voice demo on this site to generate audio." }, { status: 403, headers: noStore });
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data")) return Response.json({ error: "Upload a voice recording using the demo form." }, { status: 415, headers: noStore });
  const length = Number(request.headers.get("content-length"));
  if (length > maxVoiceUploadBytes + 32_768) return Response.json({ error: "The recording is too large." }, { status: 413, headers: noStore });
  if (state.capstoneVoiceBusy) return Response.json({ error: "Another voice is being generated. Try again when it finishes." }, { status: 429, headers: { ...noStore, "Retry-After": "10" } });
  state.capstoneVoiceBusy = true;
  try {
    // Bound the body while reading as well as checking Content-Length (which clients can omit).
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: "A voice recording is required." }, { status: 400, headers: noStore });
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.length;
      if (size > maxVoiceUploadBytes + 32_768) { await reader.cancel(); return Response.json({ error: "The recording is too large." }, { status: 413, headers: noStore }); }
      chunks.push(next.value);
    }
    let form: FormData;
    try { form = await new Response(Buffer.concat(chunks), { headers: { "Content-Type": request.headers.get("content-type")! } }).formData(); }
    catch { return Response.json({ error: "The upload could not be read. Choose your recording again." }, { status: 400, headers: noStore }); }
    const parsed = z.object({ consent: z.literal("true"), scenario: z.enum(["verification", "payment", "family"]), transcript: z.string().trim().min(5).max(1000) }).safeParse(Object.fromEntries(form));
    const file = form.get("reference");
    if (!parsed.success || !(file instanceof File)) return Response.json({ error: "Choose a recording and scenario, enter its transcript, and confirm permission to use the voice." }, { status: 400, headers: noStore });
    const bytes = new Uint8Array(await file.arrayBuffer());
    try { validateReferenceWav(bytes); } catch (error) { return Response.json({ error: (error as Error).message }, { status: 400, headers: noStore }); }
    const availability = await qwenAvailability();
    if (!availability.available) return Response.json({ error: availability.reason }, { status: 503, headers: noStore });
    const scenario = voiceScenarios.find(item => item.id === parsed.data.scenario)!;
    const audio = await cloneVoice(bytes, parsed.data.transcript, scenario.text, request.signal);
    return new Response(audio, { headers: { ...noStore, "Content-Type": "audio/wav", "Content-Disposition": 'attachment; filename="ai-generated-classroom-demo.wav"', "X-Audio-Disclosure": "AI-generated classroom demonstration" } });
  } catch (error) {
    const timeout = error instanceof Error && (error.name === "AbortError" || ("killed" in error && error.killed === true));
    return Response.json({ error: timeout ? "Generation stopped or took too long. Try a shorter recording." : "Qwen could not generate the audio. Check the local runtime and model setup." }, { status: timeout ? 504 : 502, headers: noStore });
  } finally { state.capstoneVoiceBusy = false; }
}
