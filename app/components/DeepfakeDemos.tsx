"use client";

import { useEffect, useRef, useState } from "react";
import { preparePhotoUpload } from "../lib/image-upload";
import { createRealtimeFaceSwap, type RealtimeFaceSwapEngine } from "../lib/realtime-faceswap";

type DeepfakeAvailability = {
  available: boolean;
  localRealtimeAvailable?: boolean;
  provider?: string | null;
  model?: string;
  ledgerActive?: boolean;
  reason?: string;
};

const facePresets = [
  { id: "portrait", label: "Sample portrait", src: "/images/identity-portrait.jpg" },
  { id: "winter", label: "Snowy caller", src: "/images/family-video-replacement.webp" },
] as const;

async function requestDeepfake(form: FormData, signal: AbortSignal) {
  const response = await fetch("/api/deepfake", {
    method: "POST",
    body: form,
    signal,
  });
  const payload = (await response.json()) as {
    imageDataUrl?: string;
    provider?: string;
    model?: string;
    error?: string;
  };
  if (!response.ok || !payload.imageDataUrl) {
    throw new Error(payload.error || "The image model could not generate the deepfake.");
  }
  return payload as { imageDataUrl: string; provider?: string; model?: string };
}

function SnowPhotoDemo({ available }: { available: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "ready">("idle");
  const [resultUrl, setResultUrl] = useState("");
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function runSwap({ file, useSample }: { file?: File; useSample?: boolean }) {
    if (state === "loading") return;
    setError("");
    if (!available) {
      setError("Photo generation is currently unavailable.");
      return;
    }
    if (file && (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024)) {
      setError("Choose an image under 10 MB.");
      return;
    }

    setState("loading");
    setResultUrl("");
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const form = new FormData();
      form.set("mode", "snow-scene");
      if (useSample) {
        form.set("useSample", "true");
      } else if (file) {
        const prepared = await preparePhotoUpload(file, "face-photo.jpg");
        form.set("photo", prepared);
      } else {
        throw new Error("Choose a photo or try the sample portrait.");
      }

      const result = await requestDeepfake(form, controller.signal);
      setResultUrl(result.imageDataUrl);
      setState("ready");
    } catch (cause) {
      setState("idle");
      if (controller.signal.aborted) {
        setError("Generation cancelled.");
      } else {
        setError(cause instanceof Error ? cause.message : "Could not generate the deepfake image.");
      }
    } finally {
      abortRef.current = null;
    }
  }

  return (
    <article className="deepfake-demo">
      <h3>Put yourself in the snowy call</h3>
      <div className="deepfake-actions">
        <label className="button button-primary deepfake-upload" aria-disabled={state === "loading" || !available}>
          Upload photo
          <input
            type="file"
            accept="image/*"
            disabled={state === "loading" || !available}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void runSwap({ file });
            }}
          />
        </label>
        <button
          type="button"
          className="button"
          disabled={state === "loading" || !available}
          onClick={() => void runSwap({ useSample: true })}
        >
          Try a sample photo
        </button>
        {state === "loading" && (
          <button type="button" className="button button-quiet" onClick={() => abortRef.current?.abort()}>
            Cancel
          </button>
        )}
        {state === "ready" && (
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              setResultUrl("");
              setState("idle");
            }}
          >
            Clear photo
          </button>
        )}
      </div>
      {state === "loading" && <p role="status">Generating composite…</p>}
      {error && <p role="alert">{error}</p>}
      {state === "ready" && resultUrl && (
        <figure style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="deepfake-preview"
            src={resultUrl}
            alt="AI-generated composite placing the selected face into the snowy roadside scene"
          />
          <figcaption className="demo-output-caption">
            <span className="demo-badge">AI-generated</span>
          </figcaption>
        </figure>
      )}
    </article>
  );
}

function LiveFaceDemo({ localRealtimeAvailable }: { localRealtimeAvailable: boolean }) {
  const camera = useRef<HTMLVideoElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const closeSession = useRef<(() => void) | null>(null);
  const engineRef = useRef<RealtimeFaceSwapEngine | null>(null);
  const customUrlRef = useRef<string>("");

  const [sourceFace, setSourceFace] = useState<string>(facePresets[0].src);
  const [activePreset, setActivePreset] = useState<string>(facePresets[0].id);
  const [state, setState] = useState<"idle" | "starting" | "live">("idle");
  const [loadMessage, setLoadMessage] = useState("");
  const [tracking, setTracking] = useState(false);
  const [fps, setFps] = useState<number>(0);
  const [error, setError] = useState("");

  useEffect(() => () => {
    closeSession.current?.();
    if (customUrlRef.current) URL.revokeObjectURL(customUrlRef.current);
  }, []);

  function stop() {
    closeSession.current?.();
    closeSession.current = null;
    setState("idle");
    setTracking(false);
    setFps(0);
    setLoadMessage("");
  }

  async function selectPreset(id: string, src: string) {
    setError("");
    setActivePreset(id);
    setSourceFace(src);
    if (engineRef.current) {
      try {
        await engineRef.current.setSourceImage(src);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Could not load that replacement face.");
      }
    }
  }

  async function handleCustomFace(file: File) {
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      setError("Choose an image under 10 MB.");
      return;
    }
    setError("");
    const nextUrl = URL.createObjectURL(file);
    if (customUrlRef.current) URL.revokeObjectURL(customUrlRef.current);
    customUrlRef.current = nextUrl;
    setActivePreset("custom");
    setSourceFace(nextUrl);
    if (engineRef.current) {
      try {
        await engineRef.current.setSourceImage(nextUrl);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "No face found in that photo. Try a clearer front-facing portrait.");
      }
    }
  }

  async function start() {
    const video = camera.current;
    const canvas = preview.current;
    const context = canvas?.getContext("2d");
    if (!video || !canvas || !context || closeSession.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access requires localhost or a secure HTTPS page.");
      return;
    }

    setError("");
    setState("starting");
    setLoadMessage("Requesting camera access…");
    let stopped = false;
    let stream: MediaStream | undefined;
    let frame = 0;

    closeSession.current = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      context.clearRect(0, 0, canvas.width, canvas.height);
      const engine = engineRef.current;
      engineRef.current = null;
      void engine?.close();
    };

    try {
      const [mediaStream, engine] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        }),
        createRealtimeFaceSwap(sourceFace, (msg) => {
          if (!stopped) setLoadMessage(msg);
        }),
      ]);

      stream = mediaStream;
      if (stopped) {
        stream.getTracks().forEach((track) => track.stop());
        void engine.close();
        return;
      }

      engineRef.current = engine;
      video.srcObject = stream;
      await video.play();
      if (stopped) return;

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      setLoadMessage("");
      setState("live");

      let inFlight = false;
      let lastVideoTime = -1;
      let wasTracked = false;
      let frameCount = 0;
      let windowStart = performance.now();

      function tick(now: number) {
        if (stopped || !video || !canvas) return;
        if (!inFlight && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          inFlight = true;
          void engine
            .swapVideoFrame(video, canvas, now)
            .then(({ tracked }) => {
              if (stopped) return;
              if (tracked !== wasTracked) {
                wasTracked = tracked;
                setTracking(tracked);
              }
              frameCount++;
              const elapsed = performance.now() - windowStart;
              if (elapsed >= 750) {
                setFps(Math.round((frameCount * 1000) / elapsed));
                frameCount = 0;
                windowStart = performance.now();
              }
            })
            .catch(() => {
              if (stopped) return;
              stop();
              setError("Live face-swap stopped. Start the camera again to retry.");
            })
            .finally(() => {
              inFlight = false;
            });
        }
        frame = requestAnimationFrame(tick);
      }

      stream.getVideoTracks()[0]?.addEventListener(
        "ended",
        () => {
          if (stopped) return;
          stop();
          setError("Camera access ended. Start the camera again to retry.");
        },
        { once: true },
      );
      frame = requestAnimationFrame(tick);
    } catch (cause) {
      if (stopped) return;
      stop();
      setError(
        cause instanceof DOMException && cause.name === "NotAllowedError"
          ? "Camera permission was denied. Allow access and try again."
          : cause instanceof Error
            ? cause.message
            : "Could not start the real-time camera face-swap.",
      );
    }
  }

  return (
    <article className="deepfake-demo">
      <h3>Live webcam face swap</h3>
      <p>Choose a face, turn on your camera, and watch it swap onto your live video.</p>
      <div className="deepfake-actions" role="group" aria-label="Choose a replacement face">
        {facePresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="button"
            aria-pressed={activePreset === preset.id}
            disabled={state === "starting"}
            onClick={() => void selectPreset(preset.id, preset.src)}
          >
            {preset.label}
          </button>
        ))}
        <label className="button deepfake-upload" aria-disabled={state === "starting"}>
          Upload face
          <input
            type="file"
            accept="image/*"
            disabled={state === "starting"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void handleCustomFace(file);
            }}
          />
        </label>
      </div>
      <div className="deepfake-actions">
        {state === "idle" ? (
          <button
            type="button"
            className="button button-primary"
            disabled={!localRealtimeAvailable}
            onClick={() => void start()}
          >
            Start camera
          </button>
        ) : (
          <button type="button" className="button" onClick={stop}>
            Stop camera
          </button>
        )}
      </div>
      {!localRealtimeAvailable && (
        <p className="research-note" role="status">
          Live camera face-swap is currently unavailable.
        </p>
      )}
      <video ref={camera} muted playsInline hidden />
      <canvas
        className="deepfake-preview camera-preview"
        ref={preview}
        hidden={state !== "live"}
        role="img"
        aria-label="Live camera preview with AI face swap"
      />
      {state === "live" && (
        <div className="demo-output-caption">
          <span className="demo-badge">AI-generated</span>
          {fps > 0 && <span>{fps} fps</span>}
        </div>
      )}
      {state !== "idle" && (
        <p role="status">
          {state === "starting"
            ? loadMessage || "Preparing camera face-swap…"
            : tracking
              ? "Live face-swap active."
              : "Look toward the camera so your face can be tracked."}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}

export default function DeepfakeDemos() {
  const [availability, setAvailability] = useState<DeepfakeAvailability | null>(null);

  function checkAvailability() {
    fetch("/api/deepfake", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<DeepfakeAvailability>;
      })
      .then(setAvailability)
      .catch(() => {
        setAvailability({
          available: false,
          localRealtimeAvailable: false,
          reason: "Photo swap is currently unavailable.",
        });
      });
  }

  useEffect(checkAvailability, []);

  const isCloudAvailable = availability?.available === true;
  const isLocalRealtimeAvailable = availability?.localRealtimeAvailable !== false;

  return (
    <section className="deepfake-demos" aria-labelledby="deepfake-demos-heading">
      <h2 id="deepfake-demos-heading">Try two face swaps</h2>
      {availability !== null && !isCloudAvailable && (
        <p className="research-note" role="status">
          Photo swap is currently unavailable.{" "}
          <button type="button" className="text-link" onClick={checkAvailability}>Check again</button>
        </p>
      )}
      <div className="deepfake-demo-grid">
        <SnowPhotoDemo available={isCloudAvailable} />
        <LiveFaceDemo localRealtimeAvailable={isLocalRealtimeAvailable} />
      </div>
    </section>
  );
}
