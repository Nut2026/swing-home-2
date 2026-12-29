import { useEffect, useState } from "react";
import introImage from "../assets/images/pixel-intro.svg";
import "./intro.css";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "Enter") {
        setVisible(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="intro-overlay" onClick={() => setVisible(false)}>
      <img
        className="intro-overlay__image"
        src={introImage}
        alt=""
        draggable={false}
      />
    </div>
  );
}
