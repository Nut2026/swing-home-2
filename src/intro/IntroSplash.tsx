import { useEffect, useState } from "react";
import introImage from "../assets/images/pixel-intro.svg";
import "./intro.css";

const DOUBLE_TAP_WINDOW_MS = 400;

type IntroSplashProps = {
  onClose?: () => void;
};

export function IntroSplash({ onClose }: IntroSplashProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;

    let lastPressTime = 0;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.repeat) return;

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
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
        </div>
      </div>
    </div>
  );
}
