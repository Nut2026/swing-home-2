import musicOnButton from "../assets/images/pixel-music.svg";
import musicOffButton from "../assets/images/pixel-music-off.svg";
import "./music-toggle.css";

type MusicToggleProps = {
  muted: boolean;
  onToggle: () => void;
};

export function MusicToggle({ muted, onToggle }: MusicToggleProps) {
  return (
    <button
      type="button"
      className="music-toggle"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={onToggle}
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
