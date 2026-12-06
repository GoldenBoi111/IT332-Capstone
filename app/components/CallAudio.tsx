"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Peak amplitudes from the mixed recordings, one per equal time window.
const clipPeaks = {
  emergency: [31, 33, 66, 73, 32, 49, 62, 69, 62, 51, 32, 32, 29, 44, 50, 62,
    64, 71, 58, 24, 24, 30, 60, 47, 81, 77, 100, 66, 52, 45, 25, 20],
  followup: [31, 33, 77, 71, 73, 58, 65, 58, 100, 92, 74, 72, 31, 29, 26, 25,
    25, 34, 66, 88, 27, 24, 24, 42, 78, 77, 58, 56, 50, 51, 25, 20],
  "caller-details": [28, 30, 64, 65, 69, 95, 36, 74, 84, 69, 89, 92, 62, 34, 33, 30,
    84, 100, 71, 56, 25, 25, 80, 44, 87, 74, 54, 71, 66, 36, 24, 18],
  "caller-callback": [26, 29, 30, 30, 64, 53, 36, 35, 30, 34, 32, 35, 83, 100, 66, 36,
    35, 36, 36, 32, 33, 80, 47, 51, 60, 93, 75, 35, 35, 26, 23, 14],
  "relative-payment": [10, 88, 96, 80, 75, 71, 28, 10, 10, 10, 10, 92, 85, 100, 96, 85,
    34, 31, 59, 57, 49, 67, 76, 38, 72, 78, 60, 54, 33, 10, 10, 10],
  "relative-family": [10, 25, 91, 41, 62, 22, 45, 61, 100, 89, 65, 39, 62, 67, 86, 83,
    51, 32, 10, 10, 10, 10, 23, 82, 87, 25, 53, 50, 32, 10, 10, 10],
  "caller-video": [29, 31, 31, 60, 59, 31, 32, 34, 35, 49, 64, 63, 69, 35, 34, 55,
    74, 100, 61, 61, 78, 51, 57, 39, 26, 25, 25, 24, 32, 28, 24, 19],
  "end-report": [10, 100, 81, 85, 47, 82, 52, 63, 36, 30, 14, 10, 10, 10, 10, 13,
    70, 73, 82, 59, 23, 59, 54, 47, 47, 55, 57, 32, 14, 10, 10, 10],
  "end-callback": [10, 44, 52, 58, 70, 64, 68, 59, 67, 80, 59, 30, 10, 10, 10, 17,
    100, 98, 57, 46, 54, 88, 74, 57, 42, 46, 43, 29, 12, 10, 10, 10],
  "end-delete": [10, 70, 90, 89, 58, 94, 76, 70, 59, 41, 34, 20, 11, 97, 100, 71,
    59, 43, 38, 35, 15, 60, 58, 63, 40, 69, 74, 64, 45, 25, 10, 10],
};

export default function CallAudio({ clip }: { clip: keyof typeof clipPeaks }) {
  const peaks = clipPeaks[clip];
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
    <audio ref={audio} src={`/audio/family-${clip}.mp3`} preload="none"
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
    <button className="button button-quiet" type="button" onClick={togglePlayback}>
      {playing ? <Pause className="inline-icon" aria-hidden="true" /> : <Play className="inline-icon" aria-hidden="true" />}
      {playing ? "Pause call" : progress >= 1 ? "Replay call" : "Play call"}
    </button>
    <div className="call-audio-controls">
      <div className="call-audio-waveform" aria-hidden="true">
        {peaks.map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} data-played={progress * peaks.length > index || undefined} />
        ))}
      </div>
      {failed && <p className="call-audio-label" role="status">Audio could not play. Try again.</p>}
    </div>
  </div>;
}
