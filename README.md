# AI impersonation and cybercrime

A student project about AI-assisted impersonation and cybercrime. Visitors can practice family, workplace-payment and hiring scenarios, compare U.S.-focused incident records, inspect a 2016–2025 reporting series, compare detection studies and review protection and legal responsibilities.

The image demo is designed to create one fictional image from a fixed scenario. It does not accept face uploads or custom prompts. A generation attempt reserves part of the project’s $30 AI budget before it reaches the provider.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Research references, case analyses, studies and decade data live in `app/research.ts`; existing risk/category datasets live in `app/data.ts`. `/api/research` serves the interactive case/risk data. No user accounts are required. Sources were reviewed November 29, 2026.

Case accounts include the contact channel, target, three-step sequence, evidence of AI use, outcome and source limitations. `app/case-details.ts` holds the additional editorial fields; `app/research.ts` combines them with the original sourced records. The catalog reads `/api/cases?q=...&topic=...`; `/api/cases/[id]` returns one record and `/cases/[id]` provides its shareable page. Unknown topics and searches over 120 characters return 400; missing IDs return 404. These endpoints are read-only and use versioned repository data. No database or admin credentials are needed to run the catalog.

The main lesson starts with the scam scenario at `/`, then covers voice cloning at `/threats/voice-cloning` and `/voice`, deepfakes at `/threats/deepfakes`, and digital impersonation at `/threats/digital-impersonation`. The deepfakes lesson includes a photo composite and a tracked camera overlay. Both run in the browser and download the face-tracking model on first use. The separate image lab generates new media when a provider and the budget ledger are configured.

The default learning views are implemented in `app/components/VisualLearning.tsx`: technology and attack-stage diagrams, case summaries, evidence/study selectors, protection checklists, a legal-issue selector and a searchable reference collection. Full explanations now live in the separate Research notes tab, organized with a topic selector (`ResearchReading.tsx`). These interactions rehearse choices; they are not measured effectiveness results or actual incident resolution.

Run `node --experimental-strip-types scripts/verify-research.mjs` for data-integrity checks. With the local server running, `node --experimental-strip-types scripts/verify-site.mjs` checks routes, responsive widths and learning interactions in headless Chrome. It never sends a paid image request. `npm run build` checks the production build.

The presentation run-of-show and Canvas submission checklist are in [the team presentation outline](research/presentation-outline.md). The public project page summarizes the research approach and links to the learning activities.

## Enable the live image demo

1. Create a Supabase project and run `supabase/migrations/202611290001_ai_demo_budget.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the OpenAI key, Supabase URL, and Supabase service role key. Keep `.env.local` private.
3. Set `AI_DEMO_COST_CENTS` to a conservative per-request reservation based on the model’s current pricing.
4. Restart the development server.

The live button stays unavailable until the provider and usage ledger are both ready. If an attempt fails after its budget reservation, that reservation remains counted; the site never retries automatically.

The image provider can be changed in `app/api/demo/route.ts`. Keep the fixed scenarios, output label, and server-side budget reservation when changing it.

## Local Qwen voice cloning

`/voice` is a separate Voice lab. It records from the microphone or accepts an audio file, converts it in the browser to mono PCM WAV, and sends that recording and its transcript to `/api/voice`. Qwen3-TTS **Base** generates the selected classroom script using the reference voice. Litter-ally's existing **CustomVoice/Aiden** model is a preset speaker model and cannot clone an uploaded recording.

On this Windows laptop, reuse the audio.cpp v0.9.4 CUDA runtime from Litter-ally:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup-qwen.ps1
# If the checkout is elsewhere:
powershell -ExecutionPolicy Bypass -File scripts/setup-qwen.ps1 -LitterRepo C:/path/to/Litter-ally
```

The script discovers a sibling or coordination checkout, downloads the 2.7 GB Qwen Base Q8 model from a pinned Hugging Face revision, verifies SHA-256, and sets the four Qwen variables in `.env.local`. It preserves other settings and does not change Litter-ally. Restart Next.js afterward. Models stay in ignored `.local/qwen`; neither weights nor local paths should be committed.

The runtime and CUDA DLLs must remain together. `QWEN_CPP_EXE` points to `audiocpp_cli.exe`; `QWEN_BASE_MODEL` points to the Base GGUF. `QWEN_BACKEND` defaults to CUDA. `VOICE_DEMO_ENABLED=true` enables the route. No cloud TTS key or paid call is involved. Generation loads the model per request, trading some startup time for independent request cleanup.

The demo asks for speaker permission and accepts 3–20 seconds of mono, 16-bit PCM WAV, up to 3 MB at the server. Only three fixed scripts are accepted; each begins with an audible synthetic/classroom disclosure. No arbitrary text or reference URLs are sent to the runtime. The server checks same-origin requests, bounds the upload while reading it, limits the process to one GPU request at a time, times out after three minutes, and deletes temporary files in `finally`. It does not save a voice library or log recordings/transcripts. Consent is self-reported. Downloads remain on the user's device, and a server crash can leave OS temporary files behind.

This configuration is for a local classroom demo. Leave voice generation disabled on public deployments until you add authentication, durable per-user limits and a worker queue. The concurrency guard is per Node process. A static host or ordinary serverless deployment cannot launch this Windows CUDA executable. The existing image budget is independent of local voice generation.

Run `node --experimental-strip-types scripts/verify-backend.mjs` with the app running for catalog and voice-validation checks. It makes no model call. Add `--generate` only when `.local/qa/synthetic-reference.wav` contains a synthetic test voice and Qwen is configured; that opt-in check runs the real model and writes its output to `.local/qa/ai-generated-clone.wav`.

`node scripts/verify-voice-ui.mjs` uses that same synthetic fixture to exercise browser decoding, consent, real local generation, and playback.

Runtime documentation: [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), [audio.cpp v0.9.4 Qwen cloning](https://github.com/0xShug0/audio.cpp/blob/v0.9.4/docs/models/qwen3_tts.md). Qwen3-TTS and audio.cpp use Apache-2.0 licenses; no third-party source or runtime binaries are copied into this repository.
