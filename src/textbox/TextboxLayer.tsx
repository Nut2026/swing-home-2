import { useEffect, useRef, useState } from "react";
import portalTextbox1 from "../assets/images/textbox-portal/pixel-textbox-portal-1.svg";
import portalTextbox2 from "../assets/images/textbox-portal/pixel-textbox-portal-2.svg";
import portalTextbox3 from "../assets/images/textbox-portal/pixel-textbox-portal-3.svg";
import portalTextbox4 from "../assets/images/textbox-portal/pixel-textbox-portal-4.svg";
import portalTextbox5 from "../assets/images/textbox-portal/pixel-textbox-portal-5.svg";
import phantomTextbox1 from "../assets/images/textbox-phantom/pixel-textbox-phantom-1.svg";
import phantomTextbox2 from "../assets/images/textbox-phantom/pixel-textbox-phantom-2.svg";
import phantomTextbox3 from "../assets/images/textbox-phantom/pixel-textbox-phantom-3.svg";
import phantomTextbox4 from "../assets/images/textbox-phantom/pixel-textbox-phantom-4.svg";
import phantomTextbox5 from "../assets/images/textbox-phantom/pixel-textbox-phantom-5.svg";
import phantomArrow from "../assets/images/textbox-portal/pixel-arrow-phantom.svg";
import portalArrow from "../assets/images/textbox-phantom/pixel-arrow-portal.svg";
import portalEgg from "../assets/images/textbox-portal/pixel-e2egg-portal.svg";
import portalEggOpen from "../assets/images/textbox-portal/pixel-e2egg-portal-open.svg";
import phantomEgg from "../assets/images/textbox-phantom/pixel-e2egg-phantom.svg";
import phantomEggOpen from "../assets/images/textbox-phantom/pixel-e2egg-phantom-open.svg";
import buttonClickingSound from "../assets/audio/button-clicking.mp3";
import buttonLockSound from "../assets/audio/button-lock.mp3";
import buttonOpenSound from "../assets/audio/button-open.mp3";
import buttonCloseSound from "../assets/audio/button-close.mp3";
import { markTextboxDismissed } from "./dismissClickGuard";
import { isPortalWord, containsPortalWord, isPhantomWord } from "../e2egg";
import "./textbox.css";

type TextboxVariant = "portal" | "phantom";

const PING_PONG = [0, 1, 2, 3, 4, 3, 2, 1];
const FRAMES: Record<TextboxVariant, string[]> = {
  portal: PING_PONG.map(
    (i) =>
      [
        portalTextbox1,
        portalTextbox2,
        portalTextbox3,
        portalTextbox4,
        portalTextbox5,
      ][i]
  ),
  phantom: PING_PONG.map(
    (i) =>
      [
        phantomTextbox1,
        phantomTextbox2,
        phantomTextbox3,
        phantomTextbox4,
        phantomTextbox5,
      ][i]
  ),
};

const PLACEHOLDERS: Record<TextboxVariant, string[]> = {
  portal: [
    "What is this, a birthday party?",
    "Dungeons and Dragons",
    "This is why I never had kids",
    "You're not Peter Parker",
    "No, not really",
    "You should talk to your physician",
    "Crawl around",
    "Only the wrists",
    "Is all this for a holiday party?",
    "So long, kid",
    "You know what's cooler than magic?",
    "It didn't work!"
  ],
  phantom: ["Your project knows best", "Yes, there's only one hint!"],
};

const FRAME_DURATION_MS = 1000;

function pickRandomIndex(length: number): number {
  if (length <= 1) return 0;
  return Math.floor(Math.random() * length);
}

const buttonClickSound = new Audio(buttonClickingSound);
buttonClickSound.preload = "auto";

function playButtonClickSound() {
  const sound = buttonClickSound.cloneNode(true) as HTMLAudioElement;
  sound.volume = 0.6;
  void sound.play().catch(() => {});
}

const buttonLockAudio = new Audio(buttonLockSound);
buttonLockAudio.preload = "auto";

function playButtonLockSound() {
  const sound = buttonLockAudio.cloneNode(true) as HTMLAudioElement;
  sound.volume = 0.6;
  void sound.play().catch(() => {});
}

const buttonOpenAudio = new Audio(buttonOpenSound);
buttonOpenAudio.preload = "auto";

function playButtonOpenSound() {
  const sound = buttonOpenAudio.cloneNode(true) as HTMLAudioElement;
  sound.volume = 0.6;
  void sound.play().catch(() => {});
}

const buttonCloseAudio = new Audio(buttonCloseSound);
buttonCloseAudio.preload = "auto";

function playButtonCloseSound() {
  const sound = buttonCloseAudio.cloneNode(true) as HTMLAudioElement;
  sound.volume = 0.6;
  void sound.play().catch(() => {});
}

function normalisePhantomGuess(guess: string): string {
  return guess.replace(/[^\p{L}]/gu, "").toLowerCase();
}

interface TextboxLayerProps {
  visible?: boolean;
  portalUnlocked?: boolean;
  onPortalUnlock?: () => void;
  onPortalLock?: () => void;
  phantomUnlocked?: boolean;
  onPhantomUnlock?: () => void;
  onPhantomLock?: () => void;
}

export function TextboxLayer({
  visible = true,
  portalUnlocked = false,
  onPortalUnlock,
  onPortalLock,
  phantomUnlocked = false,
  onPhantomUnlock,
  onPhantomLock,
}: TextboxLayerProps) {
  const [variant, setVariant] = useState<TextboxVariant>("portal");
  const [frameIndex, setFrameIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [values, setValues] = useState<Record<TextboxVariant, string>>({
    portal: "",
    phantom: "",
  });
  const [cursor, setCursor] = useState(0);
  const [placeholderIndices, setPlaceholderIndices] = useState<
    Record<TextboxVariant, number>
  >({
    portal: pickRandomIndex(PLACEHOLDERS.portal.length),
    phantom: pickRandomIndex(PLACEHOLDERS.phantom.length),
  });

  const bothUnlocked = portalUnlocked && phantomUnlocked;
  const activeValue = values[variant];
  const activeCursor = Math.min(cursor, activeValue.length);
  const variantPlaceholders = PLACEHOLDERS[variant];
  const activePlaceholder = bothUnlocked
    ? variant === "portal"
      ? "You are amazing"
      : "Happy two zero two seven!!"
    : (variantPlaceholders[
        placeholderIndices[variant] % variantPlaceholders.length
      ] ?? "");
  const boxRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const valuesRef = useRef(values);
  valuesRef.current = values;

  const activeFrames = FRAMES[variant];
  const activeArrow = variant === "portal" ? phantomArrow : portalArrow;
  const activeEgg =
    variant === "portal"
      ? portalUnlocked
        ? portalEggOpen
        : portalEgg
      : phantomUnlocked
        ? phantomEggOpen
        : phantomEgg;

  async function submitPortalGuess(guess: string) {
    const ok = await isPortalWord(guess);
    if (ok) {
      if (portalUnlocked) return;
      playButtonOpenSound();
      onPortalUnlock?.();
      return;
    }

    const hasPart = await containsPortalWord(guess);
    if (hasPart) {
      setValues((prev) => ({ ...prev, portal: "" }));
      setCursor(0);
      playButtonLockSound();
      return;
    }

    playButtonLockSound();
    if (portalUnlocked) onPortalLock?.();
  }

  function handleToggleVariant() {
    playButtonClickSound();
    setVariant((prevVariant) => {
      const next: TextboxVariant =
        prevVariant === "portal" ? "phantom" : "portal";
      setCursor(valuesRef.current[next].length);
      setPlaceholderIndices((prev) => ({
        ...prev,
        [next]: pickRandomIndex(PLACEHOLDERS[next].length),
      }));
      setFrameIndex(0);
      return next;
    });
  }

  useEffect(() => {
    if (!visible) return;

    const intervalId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % activeFrames.length);
    }, FRAME_DURATION_MS);

    return () => window.clearInterval(intervalId);
  }, [visible, activeFrames.length]);

  useEffect(() => {
    if (!visible || focused) return;

    function handleToggleKeyDown(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleToggleVariant();
      }
    }

    window.addEventListener("keydown", handleToggleKeyDown);
    return () => window.removeEventListener("keydown", handleToggleKeyDown);
  }, [visible, focused]);

  useEffect(() => {
    if (!focused) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFocused(false);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCursor((prev) => Math.max(0, prev - 1));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCursor((prev) => Math.min(activeValue.length, prev + 1));
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        if (activeCursor === 0) return;
        setValues((prev) => {
          const str = prev[variant];
          return {
            ...prev,
            [variant]: str.slice(0, activeCursor - 1) + str.slice(activeCursor),
          };
        });
        setCursor(activeCursor - 1);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (e.repeat) return;

        if (variant === "portal") {
          if (portalUnlocked) {
            playButtonCloseSound();
            onPortalLock?.();
            return;
          }
          void submitPortalGuess(activeValue);
        } else {
          if (phantomUnlocked) {
            playButtonCloseSound();
            onPhantomLock?.();
            return;
          }
          void isPhantomWord(normalisePhantomGuess(activeValue)).then((ok) => {
            if (ok) {
              playButtonOpenSound();
              onPhantomUnlock?.();
            } else {
              playButtonLockSound();
            }
          });
        }
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setValues((prev) => {
          const str = prev[variant];
          return {
            ...prev,
            [variant]:
              str.slice(0, activeCursor) + e.key + str.slice(activeCursor),
          };
        });
        setCursor(activeCursor + 1);
      }
    }

    function handlePointerDownOutside(e: PointerEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        markTextboxDismissed();
        setFocused(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDownOutside);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [focused, variant, activeValue, activeCursor, portalUnlocked, phantomUnlocked, onPortalUnlock, onPortalLock, onPhantomUnlock, onPhantomLock]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (focused && cursorRef.current) {
      cursorRef.current.scrollIntoView({ block: "nearest", inline: "nearest" });
    } else {
      el.scrollLeft = 0;
    }
  }, [activeValue, activeCursor, focused, variant]);

  function handleFocusTextbox() {
    setCursor(values[variant].length);
    setFocused(true);
    requestAnimationFrame(() => {
      const el = boxRef.current;
      if (el) {
        el.scrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      }
    });
  }

  function handleEggClick() {
    if (variant === "portal") {
      if (portalUnlocked) {
        playButtonCloseSound();
        onPortalLock?.();
        return;
      }

      void submitPortalGuess(activeValue);
      return;
    }

    if (phantomUnlocked) {
      playButtonCloseSound();
      onPhantomLock?.();
      return;
    }

    void isPhantomWord(normalisePhantomGuess(activeValue)).then((ok) => {
      if (ok) {
        playButtonOpenSound();
        onPhantomUnlock?.();
      } else {
        playButtonLockSound();
      }
    });
  }

  if (!visible) return null;

  return (
    <div className="textbox-overlay">
      <div className="textbox-group">
        <div
          className={`textbox-portal ${
            variant === "phantom" ? "textbox-portal--phantom" : ""
          }`}
        >
          <img
            className="textbox-portal__sprite"
            src={activeFrames[frameIndex]}
            alt=""
            draggable={false}
          />
          <div
            ref={boxRef}
            className="textbox-portal__input"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleFocusTextbox}
          >
            {activeValue.length === 0 ? (
              <>
                {focused && (
                  <span
                    ref={cursorRef}
                    className="textbox-cursor"
                    aria-hidden="true"
                  />
                )}
                <span className="textbox-placeholder">{activePlaceholder}</span>
              </>
            ) : (
              <>
                <span>{activeValue.slice(0, activeCursor)}</span>
                {focused && (
                  <span
                    ref={cursorRef}
                    className="textbox-cursor"
                    aria-hidden="true"
                  />
                )}
                <span>{activeValue.slice(activeCursor)}</span>
              </>
            )}
          </div>
        </div>
        <div className="textbox-group__buttons">
          <img
            className="textbox-group__arrow"
            src={activeArrow}
            alt=""
            draggable={false}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleToggleVariant}
            style={{ pointerEvents: "auto", cursor: "pointer" }}
          />
          <img
            className="textbox-group__egg"
            src={activeEgg}
            alt=""
            draggable={false}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleEggClick}
            aria-hidden="true"
            style={{ pointerEvents: "auto", cursor: "pointer" }}
          />
        </div>
      </div>
    </div>
  );
}
