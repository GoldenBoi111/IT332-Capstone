# AI Impersonation & Cybercrime

An interactive IT-332 capstone web application exploring AI-assisted voice cloning, visual deepfakes, digital impersonation, and out-of-band verification defenses.

![Full application flow walkthrough](docs/showcase/flow-walkthrough.gif)

[Watch full MP4 walkthrough](docs/showcase/flow-walkthrough.mp4)

## Demo Results Showcase

Real outputs captured directly from the running application:

### Snowy Call AI Image Swap (`POST /api/deepfake`)

| Uploaded Photo | Target Scene | AI-Generated Composite |
| :---: | :---: | :---: |
| ![Input photo](docs/showcase/demo-user-input.jpg) | ![Snowy roadside scene](public/images/family-video-call.webp) | ![AI-generated snowy composite](docs/showcase/demo-snow-output.webp) |

### Real-Time Local GPU Webcam Swap (WebGPU SimSwap 256)

| Original Webcam Frame | Swapped with Sample Portrait | Swapped with Snowy Caller |
| :---: | :---: | :---: |
| ![Original webcam frame](docs/showcase/demo-user-input.jpg) | ![Webcam swapped with sample portrait](docs/showcase/demo-webcam-portrait.png) | ![Webcam swapped with snowy caller](docs/showcase/demo-webcam-winter.png) |

## Learning flow

The top navigation guides visitors sequentially through five core stages, supported by research, scenario, and defense pages in the footer:

1. **Scam scenario (`/`)** — Branching family-emergency phone scenario with audio dialogue and a simulated video-call branch showing how urgency and secrecy pressure bypass verification.

   ![Scam scenario opening call](docs/showcase/01-scam-scenario.png)
   ![Simulated snowy video call branch](docs/showcase/01b-video-branch.png)

2. **Voice cloning (`/threats/voice-cloning`)** — Overview of how voice synthesis models copy vocal traits from short recordings and why familiar audio alone cannot confirm identity.

   ![How voice cloning works](docs/showcase/02-voice-cloning.png)

3. **Voice Lab (`/voice`)** — Interactive voice-cloning exercise powered locally by **Qwen3-TTS Base** (`audio.cpp`). Visitors record 3–20 seconds of audio (or upload a recording), confirm speaker permission, and compare their reference clip against realistic impersonation scripts (*New number check-in*, *Urgent Zelle request*, and *Flat tire on US-1*).

   ![Voice Lab with generated impersonation clip](docs/showcase/03-voice-lab.png)

4. **Deepfakes (`/threats/deepfakes`)** — Two live face-swap experiences:
   - **Snowy photo composite (`POST /api/deepfake`)**: Places an uploaded portrait (or the sample portrait) into the opening snowy video-call scene via an AI image-editing model (`OpenAI Images` by default, or `Gemini Image`).
   - **Live webcam face swap (`/api/deepfake-model/[name]`)**: Runs **SimSwap 256** + **ArcFace** locally in the browser on the user's GPU via `onnxruntime-web` (**WebGPU**, with WASM fallback) and `@mediapipe/tasks-vision` 5-point facial landmarks, allowing visitors to switch between preset faces or upload a custom face live.

   ![Deepfakes photo composite and live WebGPU webcam swap](docs/showcase/04-deepfakes.png)

5. **Digital impersonation (`/threats/digital-impersonation`)** — Interactive AI pretext simulator (`POST /api/impersonation`) powered by structured JSON output (`gpt-4.1-mini`). Visitors select a scenario (*Executive / Manager*, *IT Helpdesk*, *Remote Applicant*, or *New Phone Number*) with optional custom context, inspect generated red-flag clues, and test out-of-band verification against trusting the spoofed message.

   ![Digital impersonation pretext simulator](docs/showcase/05-digital-impersonation.png)

### Supporting pages

- **Protection (`/protect`)**: Four interactive response checklists with step rationales and boundary scripts, an offline **personal verification plan builder** (private code phrase, backup contact, account hardening checklist, copy & print), and reporting links (**FBI IC3**, **FTC ReportFraud**, **IdentityTheft.gov**).

  ![Protection checklists and personal verification plan builder](docs/showcase/06-protect.png)

- **Evidence (`/evidence`)**: 2016–2025 FBI IC3 decade reporting chart, AI-linked complaint breakdown, CSV export, and human-versus-detector study comparisons.

  ![Evidence reporting trend chart](docs/showcase/07-evidence.png)

- **Other scenarios (`/call`)**, **All threats (`/threats`)**, **References (`/references`)**, **Research notes (`/research-notes`)**, **About the project (`/project`)**: Additional workplace/hiring scenarios, attack-stage explorer, searchable bibliography, and methodology.

## Local setup

### 1. Install and run

```bash
npm install
npm run build
npm run start
```

Open `http://localhost:3000`. (For development, use `npm run dev`.)

### 2. Environment variables (`.env.local`)

Copy `.env.example` to `.env.local` and configure the capabilities you want enabled:

- **AI image & impersonation routes (`/api/deepfake`, `/api/impersonation`):**
  - `OPENAI_API_KEY` — enables OpenAI `gpt-image-2.5-flare` (`/v1/images/edits` for snowy photo composites) and `gpt-4.1-mini` (structured impersonation pretext generation). Optional override: `OPENAI_IMAGE_MODEL`.
  - `GEMINI_API_KEY` — alternative image provider for `/api/deepfake` when `OPENAI_API_KEY` is unset (defaults to `gemini-3.1-flash-image`, overridable with `GEMINI_IMAGE_MODEL`).
  - Optional Supabase budget ledger: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `AI_DEMO_COST_CENTS` (enforces the $30 cap from `supabase/migrations/202611290001_ai_demo_budget.sql` when configured).
- **Local Qwen3-TTS Voice Lab (`/api/voice`):**
  - Run `powershell -ExecutionPolicy Bypass -File scripts/setup-qwen.ps1` (Windows CUDA) to download/configure the `qwen3_tts` Base GGUF model and set `VOICE_DEMO_ENABLED`, `QWEN_CPP_EXE`, `QWEN_BASE_MODEL`, and `QWEN_BACKEND` in `.env.local`.
- **Real-time webcam face swap (`/api/deepfake-model/[name]`):**
  - Streams `arcface_w600k_r50.onnx`, `crossface_simswap.onnx`, and `simswap_256.onnx` from `.local/deepfake-models/` alongside local `onnxruntime-web` JSEP/WASM runtime assets.

## Verification

With the server running on `http://localhost:3000`:

```bash
node --experimental-strip-types scripts/verify-research.mjs
node --experimental-strip-types scripts/verify-backend.mjs
node --experimental-strip-types scripts/verify-site.mjs
```

Optional live Qwen GPU audio checks (requires `.local/qa/synthetic-reference.wav` and `VOICE_DEMO_ENABLED=true`):

```bash
node --experimental-strip-types scripts/verify-backend.mjs --generate
node --experimental-strip-types scripts/verify-voice-ui.mjs
```
