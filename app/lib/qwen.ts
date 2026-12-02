import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execute = promisify(execFile);

export async function qwenAvailability() {
  if (process.env.VOICE_DEMO_ENABLED !== "true") return { available: false, reason: "Voice generation is not enabled on this server." };
  const executable = process.env.QWEN_CPP_EXE;
  const model = process.env.QWEN_BASE_MODEL;
  if (!executable || !model || !model.toLowerCase().includes("base")) return { available: false, reason: "The Qwen Base voice-cloning model has not been configured." };
  try { await Promise.all([access(executable), access(model)]); }
  catch { return { available: false, reason: "The local Qwen runtime or model file is missing." }; }
  return { available: true, reason: "" };
}

export async function cloneVoice(reference: Uint8Array, transcript: string, text: string, signal: AbortSignal) {
  const directory = await mkdtemp(join(tmpdir(), "capstone-qwen-"));
  try {
    const input = join(directory, "reference.wav");
    const output = join(directory, "synthetic-classroom-demo.wav");
    await writeFile(input, reference);
    const executable = resolve(process.env.QWEN_CPP_EXE!);
    await execute(executable, [
      "--task", "tts", "--family", "qwen3_tts", "--model", resolve(process.env.QWEN_BASE_MODEL!),
      "--backend", process.env.QWEN_BACKEND === "cpu" ? "cpu" : "cuda",
      "--voice-ref", input, "--reference-text", transcript, "--text", text,
      "--language", "English", "--seed", "42", "--max-tokens", "600",
      "--session-option", `qwen3_tts.perf_mode=${process.env.QWEN_BACKEND === "cpu" ? "off" : "cuda_perf"}`, "--out", output,
    ], { cwd: dirname(executable), windowsHide: true, timeout: 180_000, maxBuffer: 1024 * 1024, signal });
    const wav = await readFile(output);
    if (wav.length < 44 || wav.length > 12 * 1024 * 1024 || wav.toString("ascii", 0, 4) !== "RIFF" || wav.toString("ascii", 8, 12) !== "WAVE") throw new Error("Invalid Qwen output");
    return wav;
  } finally { await rm(directory, { recursive: true, force: true }); }
}
