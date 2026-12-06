import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, Music2, VolumeX } from "lucide-react";
import { anniversary, photoUrl } from "../config/anniversary";
import { readSession, saveSession } from "../lib/storage";
export default function MusicPlayer({
  pausedForVideo = false,
}: {
  pausedForVideo?: boolean;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(() =>
    readSession("hanouda-volume", 0.45),
  );
  const [expanded, setExpanded] = useState(false);
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    let live = true;
    fetch(photoUrl(anniversary.song.id), { method: "HEAD" })
      .then((r) => {
        if (live) setAvailable(r.ok);
      })
      .catch(() => {
        if (live) setAvailable(false);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (audio.current) audio.current.volume = Math.max(0, Math.min(1, volume));
    saveSession("hanouda-volume", volume);
  }, [volume, available]);
  useEffect(() => {
    if (available && readSession("hanouda-playing", true))
      audio.current?.play().catch(() => {});
  }, [available]);
  useEffect(() => {
    if (pausedForVideo) audio.current?.pause();
  }, [pausedForVideo]);
  // Native gallery video events stop the soundtrack so voices stay audible.
  useEffect(() => {
    const pause = (e: Event) => {
      if (e.target instanceof HTMLVideoElement && !e.target.muted)
        audio.current?.pause();
    };
    document.addEventListener("play", pause, true);
    return () => document.removeEventListener("play", pause, true);
  }, []);
  async function toggle() {
    if (!audio.current || !available) return;
    if (!audio.current.paused) {
      audio.current.pause();
      saveSession("hanouda-playing", false);
    } else {
      try {
        await audio.current.play();
        saveSession("hanouda-playing", true);
        setFeedback("");
      } catch {
        setFeedback("Tap play to try our song again.");
      }
    }
  }
  return (
    <aside
      className={`music-player ${expanded ? "expanded" : ""}`}
      aria-label={"Our song"}
    >
      <audio
        ref={audio}
        src={available ? photoUrl("song") : undefined}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setAvailable(false);
          setPlaying(false);
        }}
      />
      <button
        className="player-play"
        onClick={toggle}
        disabled={!available}
        aria-label={playing ? "Pause music" : "Play music"}
      >
        {available ? (
          playing ? (
            <Pause size={17} fill="currentColor" />
          ) : (
            <Play size={17} fill="currentColor" />
          )
        ) : (
          <Music2 size={18} />
        )}
      </button>
      <button
        className="player-info"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-label={"Music settings"}
      >
        <strong>
          {anniversary.song.title}
          <span
            className={`sound-waves ${playing ? "playing" : ""}`}
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
            <i />
          </span>
        </strong>
        <span>
          {available === false
            ? "A quiet moment for us"
            : anniversary.song.artist}
        </span>
      </button>
      {expanded && (
        <div className="player-volume">
          <label htmlFor="music-volume">
            {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span className="sr-only">{"Volume"}</span>
          </label>
          <input
            id="music-volume"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            disabled={!available}
          />
          {available === false && <p>{"Our song is taking a little rest."}</p>}
        </div>
      )}
      {feedback && (
        <p className="music-feedback" role="status">
          {feedback}
        </p>
      )}
    </aside>
  );
}
