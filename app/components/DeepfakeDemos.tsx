"use client";

import { useEffect, useRef, useState } from "react";
import {
  createFaceTracker, fictionalFace, limitPhotoSize, loadFaceImage, makeFaceMask, paintFace, snowyScene, toFace,
} from "../lib/face-composite";

function SnowPhotoDemo() {
  const preview = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready">("idle");
  const [error, setError] = useState("");

  async function compose(file?: File) {
    setError("");
    if (file && (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024)) {
      setState("idle");
      setError("Choose an image under 10 MB.");
      return;
    }

    setState("loading");
    const url = file ? URL.createObjectURL(file) : fictionalFace;
    let tracker: Awaited<ReturnType<typeof createFaceTracker>> | undefined;
    try {
      const [scene, portrait] = await Promise.all([loadFaceImage(snowyScene), loadFaceImage(url)]);
      tracker = await createFaceTracker();
      const photo = limitPhotoSize(portrait);
      const sourcePoints = tracker.detect(photo).faceLandmarks[0];
      if (!sourcePoints) throw new Error("No face found. Try a clear photo with one person facing the camera.");
      const targetPoints = tracker.detect(scene).faceLandmarks[0];
      const canvas = preview.current;
      if (!canvas) return;
      const context = canvas.getContext("2d");
      if (!targetPoints || !context) throw new Error("The snowy scene could not be prepared.");

      const source = makeFaceMask(photo, toFace(sourcePoints, photo.width, photo.height));
      canvas.width = scene.naturalWidth;
      canvas.height = scene.naturalHeight;
      paintFace(context, scene, source, toFace(targetPoints, canvas.width, canvas.height), "brightness(.88) saturate(.82)");
      setState("ready");
    } catch (cause) {
      setError(cause instanceof Error && cause.message.startsWith("No face found") ? cause.message : "Could not apply the face. Try a different photo or check your connection.");
      setState("idle");
    } finally {
      tracker?.close();
      if (file) URL.revokeObjectURL(url);
    }
  }

  return (
    <article className="deepfake-demo">
      <h3>Put yourself in the snowy call</h3>
      <p>Choose a clear photo of your face. The demo places it into the fictional scene from the opening call.</p>
      <div className="deepfake-actions">
        <label className="button button-primary deepfake-upload">
          Upload photo
          <input type="file" accept="image/*" disabled={state === "loading"} onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void compose(file);
          }} />
        </label>
        <button type="button" className="button" disabled={state === "loading"} onClick={() => void compose()}>Try a sample photo</button>
        {state === "ready" && <button type="button" className="button button-quiet" onClick={() => {
          const canvas = preview.current;
          if (canvas) canvas.width = 0;
          setState("idle");
        }}>Clear photo</button>}
      </div>
      {state === "loading" && <p role="status">Preparing your photo…</p>}
      {error && <p role="alert">{error}</p>}
      <canvas className="deepfake-preview" ref={preview} hidden={state !== "ready"} role="img" aria-label="Your face composited into the snowy call scene" />
      {state === "ready" && <p role="status">Composite ready. The winter setting stayed the same while the face changed.</p>}
    </article>
  );
}

function LiveFaceDemo() {
  const camera = useRef<HTMLVideoElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const closeSession = useRef<(() => void) | null>(null);
  const [state, setState] = useState<"idle" | "starting" | "live">("idle");
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => closeSession.current?.(), []);

  function stop() {
    closeSession.current?.();
    closeSession.current = null;
    setState("idle");
    setTracking(false);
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
    let stopped = false;
    let stream: MediaStream | undefined;
    let tracker: Awaited<ReturnType<typeof createFaceTracker>> | undefined;
    let frame = 0;
    closeSession.current = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach(track => track.stop());
      video.srcObject = null;
      context.clearRect(0, 0, canvas.width, canvas.height);
      tracker?.close();
    };

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      if (stopped) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      const portrait = limitPhotoSize(await loadFaceImage(fictionalFace));
      if (stopped) return;
      const detector = await createFaceTracker();
      if (stopped) {
        detector.close();
        return;
      }
      tracker = detector;
      const markers = detector.detect(portrait).faceLandmarks[0];
      if (!markers) throw new Error("The replacement face could not be prepared.");
      const mask = makeFaceMask(portrait, toFace(markers, portrait.width, portrait.height));
      await detector.setOptions({ runningMode: "VIDEO" });
      if (stopped) return;

      video.srcObject = stream;
      await video.play();
      if (stopped) return;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      setState("live");

      let lastFrameTime = -1;
      let lastDetection = -Infinity;
      let wasTracking = false;
      function render(now: number) {
        if (stopped || !video || !context || !canvas) return;
        if (video.readyState >= 2 && video.currentTime !== lastFrameTime && now - lastDetection >= 66) {
          lastFrameTime = video.currentTime;
          lastDetection = now;
          try {
            const points = detector.detectForVideo(video, now).faceLandmarks[0];
            paintFace(context, video, mask, points ? toFace(points, canvas.width, canvas.height) : null);
            if (Boolean(points) !== wasTracking) {
              wasTracking = Boolean(points);
              setTracking(wasTracking);
            }
          } catch {
            stop();
            setError("Face tracking stopped. Start the camera again to retry.");
            return;
          }
        }
        frame = requestAnimationFrame(render);
      }

      stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        if (stopped) return;
        stop();
        setError("Camera access ended. Start the camera again to retry.");
      }, { once: true });
      frame = requestAnimationFrame(render);
    } catch (cause) {
      if (stopped) return;
      stop();
      setError(cause instanceof DOMException && cause.name === "NotAllowedError"
        ? "Camera permission was denied. Allow access and try again."
        : "Could not start the camera demo. Check your camera and connection, then try again.");
    }
  }

  return (
    <article className="deepfake-demo">
      <h3>Put a different face on yours</h3>
      <p>Turn on your camera and slowly move your head. A fictional face follows your face in the preview.</p>
      {state === "idle"
        ? <button type="button" className="button button-primary" onClick={() => void start()}>Start camera</button>
        : <button type="button" className="button" onClick={stop}>Stop camera</button>}
      <video ref={camera} muted playsInline hidden />
      <canvas className="deepfake-preview camera-preview" ref={preview} hidden={state !== "live"} role="img" aria-label="Live camera preview with a fictional face overlay" />
      {state !== "idle" && <p role="status">{state === "starting" ? "Preparing face tracking…" : tracking ? "Face overlay active" : "Look toward the camera so the face can be tracked."}</p>}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}

export default function DeepfakeDemos() {
  return (
    <section className="deepfake-demos" aria-labelledby="deepfake-demos-heading">
      <h2 id="deepfake-demos-heading">Try two face edits</h2>
      <p>Use your own photo or one you have permission to use. Photos and camera frames stay in your browser.</p>
      <div className="deepfake-demo-grid">
        <SnowPhotoDemo />
        <LiveFaceDemo />
      </div>
    </section>
  );
}
