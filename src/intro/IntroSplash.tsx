import { useEffect, useRef, useState } from "react";
import introImage from "../assets/images/pixel-intro.svg";
import introLockSound from "../assets/audio/intro-lock.mp3";
import introMusic from "../assets/audio/intro-music.mp3";
import "./intro.css";

const DOUBLE_TAP_WINDOW_MS = 400;
const TRIGGERS_PER_HINT = 7;

const HINT_POOL = [
  "trust your spidey-sense!",
  "swing out!",
  "your spidey-sense is tingling...",
  "it's (not?) simple",
  "can you hear the swing this second?",
  "i humbly second your determination",
  "swing home!",
  "when you wish upon so many squares",
  "spam! spam! spam!",
  "sound gives something away, seriously",
  "it's almost so straightforward now",
  "so much for a lucky number?"
];

function pickRandomHint(previousHint?: string | null): string {
  if (HINT_POOL.length === 1) return HINT_POOL[0];
  const candidates = HINT_POOL.filter((hint) => hint !== previousHint);
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}

type IntroSplashProps = {
  muted?: boolean;
  onClose?: () => void;
};

export function IntroSplash({ muted = false, onClose }: IntroSplashProps) {
  const [visible, setVisible] = useState(true);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const lockSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.muted = muted;
    }
    if (lockSoundRef.current) {
      lockSoundRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    if (!visible) return;

    const bgMusic = new Audio(introMusic);
    bgMusic.loop = true;
    bgMusic.preload = "auto";
    bgMusic.volume = 0.6;
    bgMusic.playbackRate = 0.85;
    bgMusic.muted = muted;
    bgMusicRef.current = bgMusic;

    function startMusic() {
      if (!bgMusic.paused) return;
      void bgMusic.play().catch(() => {
      });
    }

    startMusic();

    const lockSound = new Audio(introLockSound);
    lockSound.preload = "auto";
    lockSound.muted = muted;
    lockSoundRef.current = lockSound;

    function playLockSound() {
      lockSound.currentTime = 0;
      void lockSound.play().catch(() => {});
    }

    let lastPressTime = 0;
    let triggerCount = 0;

    function registerTrigger() {
      startMusic();
      triggerCount += 1;
      if (triggerCount % TRIGGERS_PER_HINT === 0) {
        setActiveHint((prev) => pickRandomHint(prev));
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.repeat) return;

      registerTrigger();

      if (e.key.toLowerCase() === "s") {
        const now = Date.now();
        if (now - lastPressTime <= DOUBLE_TAP_WINDOW_MS) {
          setVisible(false);
          onClose?.();
        } else {
          lastPressTime = now;
        }
      } else {
        lastPressTime = 0;
        playLockSound();
      }
    }

    function handleMouseDown(e: MouseEvent) {
      if (e.button === 0 || e.button === 1 || e.button === 2) {
        registerTrigger();
        playLockSound();
      }
    }

    function handleContextMenu(e: MouseEvent) {
      e.preventDefault();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("contextmenu", handleContextMenu);

    return () => {
      bgMusicRef.current = null;
      lockSoundRef.current = null;
      bgMusic.pause();
      bgMusic.currentTime = 0;
      lockSound.pause();
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div className="intro-overlay">
      <div className="intro-overlay__frame">
        <img
          className="intro-overlay__image"
          src={introImage}
          alt=""
          draggable={false}
        />
        <div className="intro-overlay__textbox">
          <h1 className="intro-overlay__title">swing home</h1>
          <p className="intro-overlay__hint">trust your spidey-sense to explore</p>
          <p className="intro-overlay__hint">(and start)</p>
          {activeHint && (
            <p className="intro-overlay__hint--live">
              <em>{activeHint}</em>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
