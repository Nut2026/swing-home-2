import { useEffect, useRef } from "react";
import musicOnButton from "../assets/images/pixel-music.svg";
import musicOffButton from "../assets/images/pixel-music-off.svg";
import webShootingReversedSound from "../assets/audio/web-shooting-reversed.mp3";
import "./music-toggle.css";

type MusicToggleProps = {
  muted: boolean;
  onToggle: () => void;
};

export function MusicToggle({ muted, onToggle }: MusicToggleProps) {
  const muteSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(webShootingReversedSound);
    audio.preload = "auto";
    muteSoundRef.current = audio;

    return () => {
      audio.pause();
      muteSoundRef.current = null;
    };
  }, []);

  function handleClick() {
    if (!muted) {
      if (muteSoundRef.current) {
        muteSoundRef.current.currentTime = 0;
        void muteSoundRef.current.play().catch(() => {});
      }
      window.setTimeout(() => {
        onToggle();
      }, 200);
      return;
    }

    onToggle();
  }

  return (
    <button
      type="button"
      className="music-toggle"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={handleClick}
      aria-label={muted ? "Unmute music" : "Mute music"}
      aria-pressed={muted}
    >
      <img
        className="music-toggle__icon"
        src={muted ? musicOffButton : musicOnButton}
        alt=""
        draggable={false}
      />
    </button>
  );
}
