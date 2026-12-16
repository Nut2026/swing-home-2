import { useEffect, useState } from "react";
import frame1 from "../assets/pixel-textbox-portal.svg";
import frame2 from "../assets/pixel-textbox-portal-2.svg";
import frame3 from "../assets/pixel-textbox-portal-3.svg";
import frame4 from "../assets/pixel-textbox-portal-4.svg";
import frame5 from "../assets/pixel-textbox-portal-5.svg";
import "./textbox.css";

const PING_PONG_FRAMES = [frame1, frame2, frame3, frame4, frame5, frame4, frame3, frame2,];
const FRAME_DURATION_MS = 1000;

interface TextboxLayerProps {
  visible?: boolean;
}

export function TextboxLayer({ visible = true }: TextboxLayerProps) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const intervalId = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % PING_PONG_FRAMES.length);
    }, FRAME_DURATION_MS);

    return () => window.clearInterval(intervalId);
  }, [visible]);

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
      </div>
    </div>
  );
}
