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
      <div className="intro-overlay__frame">
        <img
          className="intro-overlay__image"
          src={introImage}
          alt=""
          draggable={false}
        />
        <div className="intro-overlay__textbox">
          <h1 className="intro-overlay__title">swing home</h1>
          <br></br>
          <p className="intro-overlay__hint">trust your spidey-sense to explore</p>
          <p className="intro-overlay__hint">(and start)</p>
        </div>
      </div>
    </div>
  );
}
