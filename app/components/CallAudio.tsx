"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Peak amplitudes for the call recording, one per equal time window.
const peaks = [10, 30, 29, 75, 80, 76, 63, 40, 21, 10, 10, 10, 10, 10, 10, 10,
  11, 66, 82, 90, 87, 83, 100, 94, 86, 77, 75, 72, 66, 45, 26, 10];

export default function CallAudio() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  async function togglePlayback() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }

    setFailed(false);
    if (player.error) player.load();
    try {
      await player.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  }

  return <div className="call-audio">
    <audio ref={audio} src="/audio/family-emergency.mp3" preload="none"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onTimeUpdate={({ currentTarget }) => {
        if (Number.isFinite(currentTarget.duration) && currentTarget.duration > 0) {
          setProgress(currentTarget.currentTime / currentTarget.duration);
        }
      }}
      onEnded={() => {
        setPlaying(false);
        setProgress(1);
      }}
      onError={() => {
        setPlaying(false);
        setFailed(true);
      }}
    />
    <button className="button button-quiet" type="button" onClick={togglePlayback} aria-describedby="call-audio-label">
      {playing ? <Pause className="inline-icon" aria-hidden="true" /> : <Play className="inline-icon" aria-hidden="true" />}
      {playing ? "Pause call" : progress >= 1 ? "Replay call" : "Play call"}
    </button>
    <div className="call-audio-controls">
      <div className="call-audio-waveform" aria-hidden="true">
        {peaks.map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} data-played={progress * peaks.length > index || undefined} />
        ))}
      </div>
      <p className="call-audio-label" id="call-audio-label">AI-generated voice</p>
      {failed && <p className="call-audio-label" role="status">Audio could not play. Try again.</p>}
    </div>
  </div>;
}
