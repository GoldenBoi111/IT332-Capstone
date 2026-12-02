export const voiceScenarios = [
  { id: "verification", title: "A familiar voice", text: "This is an AI-generated voice for a classroom demonstration. A familiar voice does not prove who is calling. Call the person back on a number you already know." },
  { id: "payment", title: "A payment request", text: "This is a fictional classroom example spoken by an AI-generated voice. Please pause the transfer and call the approver using the company directory. Keep the usual payment checks in place." },
  { id: "family", title: "An urgent call", text: "This is a fictional classroom example spoken by an AI-generated voice. Someone says a relative needs help right away. End the call and contact your relative on their saved number before sending money." },
] as const;

export const maxVoiceUploadBytes = 3 * 1024 * 1024;

export function validateReferenceWav(bytes: Uint8Array) {
  const data = Buffer.from(bytes);
  if (data.length < 44 || data.length > maxVoiceUploadBytes || data.toString("ascii", 0, 4) !== "RIFF" || data.toString("ascii", 8, 12) !== "WAVE" || data.readUInt32LE(4) + 8 !== data.length) throw new Error("Upload an uncompressed PCM WAV recording.");
  let format: { channels: number; rate: number; bits: number } | undefined;
  let audioBytes = 0;
  for (let offset = 12; offset + 8 <= data.length;) {
    const name = data.toString("ascii", offset, offset + 4);
    const size = data.readUInt32LE(offset + 4);
    if (offset + 8 + size > data.length) throw new Error("The WAV file is incomplete.");
    if (name === "fmt ") {
      if (size < 16 || data.readUInt16LE(offset + 8) !== 1) throw new Error("Use a 16-bit PCM WAV recording.");
      format = { channels: data.readUInt16LE(offset + 10), rate: data.readUInt32LE(offset + 12), bits: data.readUInt16LE(offset + 22) };
      if (data.readUInt16LE(offset + 20) !== format.channels * 2 || data.readUInt32LE(offset + 16) !== format.rate * format.channels * 2) throw new Error("The WAV audio format is invalid.");
    }
    if (name === "data") audioBytes += size;
    offset += 8 + size + (size % 2);
  }
  if (!format || format.channels !== 1 || format.bits !== 16 || ![16000, 22050, 24000, 44100, 48000].includes(format.rate)) throw new Error("Use a mono, 16-bit PCM WAV at 16, 22.05, 24, 44.1 or 48 kHz.");
  const seconds = audioBytes / (format.rate * 2);
  if (seconds < 3 || seconds > 20) throw new Error("Use a voice recording between 3 and 20 seconds long.");
  return { seconds, sampleRate: format.rate };
}
