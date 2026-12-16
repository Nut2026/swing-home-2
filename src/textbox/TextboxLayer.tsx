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
import { markTextboxDismissed } from "./dismissClickGuard";
import "./textbox.css";

type TextboxVariant = "portal" | "phantom";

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

const TEXTBOX_PHANTOM_FRAMES = [
  phantomTextbox1,
  phantomTextbox2,
  phantomTextbox3,
  phantomTextbox4,
  phantomTextbox5,
  phantomTextbox4,
  phantomTextbox3,
  phantomTextbox2,
];

const FRAME_DURATION_MS = 1000;

interface TextboxLayerProps {
  visible?: boolean;
}

export function TextboxLayer({ visible = true }: TextboxLayerProps) {
  const [variant, setVariant] = useState<TextboxVariant>("portal");
  const [frameIndex, setFrameIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const [values, setValues] = useState<Record<TextboxVariant, string>>({
    portal: "",
    phantom: "",
  });
  const activeValue = values[variant];
  const boxRef = useRef<HTMLDivElement | null>(null);

  const activeFrames =
    variant === "portal" ? TEXTBOX_PORTAL_FRAMES : TEXTBOX_PHANTOM_FRAMES;
  const activeArrow = variant === "portal" ? phantomArrow : portalArrow;

  useEffect(() => {
    if (!visible) return;

    const intervalId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % activeFrames.length);
    }, FRAME_DURATION_MS);

    return () => window.clearInterval(intervalId);
  }, [visible, activeFrames.length]);

  useEffect(() => {
    if (!focused) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFocused(false);
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        setValues((prev) => ({
          ...prev,
          [variant]: prev[variant].slice(0, -1),
        }));
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setValues((prev) => ({
          ...prev,
          [variant]: prev[variant] + e.key,
        }));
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
  }, [focused, variant]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.scrollLeft = el.scrollWidth;
  }, [activeValue, focused, variant]);

  function handleToggleVariant() {
    setVariant((prev) => (prev === "portal" ? "phantom" : "portal"));
    setFrameIndex(0);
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
            onClick={() => setFocused(true)}
          >
            <span>{activeValue}</span>
            {focused && <span className="textbox-cursor" aria-hidden="true" />}
          </div>
        </div>
        <img
          className="textbox-group__arrow"
          src={activeArrow}
          alt=""
          draggable={false}
          onClick={handleToggleVariant}
          style={{ pointerEvents: "auto", cursor: "pointer" }}
        />
      </div>
    </div>
  );
}
