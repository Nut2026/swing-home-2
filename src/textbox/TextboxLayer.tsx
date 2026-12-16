import { useEffect, useRef, useState } from "react";
import portalTextbox1 from "../assets/images/textbox-portal/pixel-textbox-portal-1.svg";
import portalTextbox2 from "../assets/images/textbox-portal/pixel-textbox-portal-2.svg";
import portalTextbox3 from "../assets/images/textbox-portal/pixel-textbox-portal-3.svg";
import portalTextbox4 from "../assets/images/textbox-portal/pixel-textbox-portal-4.svg";
import portalTextbox5 from "../assets/images/textbox-portal/pixel-textbox-portal-5.svg";
import phantomArrow from "../assets/images/textbox-portal/pixel-arrow-phantom.svg";
import { markTextboxDismissed } from "./dismissClickGuard";
import "./textbox.css";

const TEXTBOX_PORTAL_FRAMES = [
  portalTextbox1,
  portalTextbox2,
  portalTextbox3,
  portalTextbox4,
  portalTextbox5,
  portalTextbox4,
  portalTextbox3,
  portalTextbox2,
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
      setFrameIndex((prev) => (prev + 1) % TEXTBOX_PORTAL_FRAMES.length);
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
      <div className="textbox-group">
        <div className="textbox-portal">
          <img
            className="textbox-portal__sprite"
            src={TEXTBOX_PORTAL_FRAMES[frameIndex]}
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
        <img
          className="textbox-group__arrow"
          src={phantomArrow}
          alt=""
          draggable={false}
        />
      </div>
    </div>
  );
}
