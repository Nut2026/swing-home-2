import { useEffect, useRef, useState } from "react";
import frame1 from "../assets/images/textbox-portal/pixel-textbox-portal-1.svg";
import frame2 from "../assets/images/textbox-portal/pixel-textbox-portal-2.svg";
import frame3 from "../assets/images/textbox-portal/pixel-textbox-portal-3.svg";
import frame4 from "../assets/images/textbox-portal/pixel-textbox-portal-4.svg";
import frame5 from "../assets/images/textbox-portal/pixel-textbox-portal-5.svg";
import { markTextboxDismissed } from "./dismissClickGuard";
import "./textbox.css";

const PING_PONG_FRAMES = [
  frame1,
  frame2,
  frame3,
  frame4,
  frame5,
  frame4,
  frame3,
  frame2,
];
const FRAME_DURATION_MS = 1000;

interface TextboxLayerProps {
  visible?: boolean;
}

export function TextboxLayer({ visible = true }: TextboxLayerProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    const intervalId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % PING_PONG_FRAMES.length);
    }, FRAME_DURATION_MS);

    return () => window.clearInterval(intervalId);
  }, [visible]);

  useEffect(() => {
    if (!focused) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFocused(false);
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        setValue((prev) => prev.slice(0, -1));
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setValue((prev) => prev + e.key);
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
  }, [focused]);

  if (!visible) return null;

  return (
    <div className="textbox-overlay">
      <div className="textbox-portal">
        <img
          className="textbox-portal__sprite"
          src={PING_PONG_FRAMES[frameIndex]}
          alt=""
          draggable={false}
        />
        <div
          ref={boxRef}
          className="textbox-portal__input"
          onClick={() => setFocused(true)}
        >
          <span>{value}</span>
          {focused && <span className="textbox-cursor" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}
