"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Peak amplitudes from the mixed recordings, one per equal time window.
const clips = {
  emergency: {
    src: "/audio/family-emergency.mp3",
    peaks: [31, 33, 66, 73, 32, 49, 62, 69, 62, 51, 32, 32, 29, 44, 50, 62,
      64, 71, 58, 24, 24, 30, 60, 47, 81, 77, 100, 66, 52, 45, 25, 20],
  },
  followup: {
    src: "/audio/family-followup.mp3",
    peaks: [31, 33, 77, 71, 73, 58, 65, 58, 100, 92, 74, 72, 31, 29, 26, 25,
      25, 34, 66, 88, 27, 24, 24, 42, 78, 77, 58, 56, 50, 51, 25, 20],
  },
};

export default function CallAudio({ clip }: { clip: keyof typeof clips }) {
  const { src, peaks } = clips[clip];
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
    <audio ref={audio} src={src} preload="none"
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
      <p className="call-audio-label" id="call-audio-label">AI-generated voice with sirens and traffic</p>
      {failed && <p className="call-audio-label" role="status">Audio could not play. Try again.</p>}
    </div>
  </div>;
}
