import "./obstacle.css";
import pixelBox from "../assets/pixel-box.svg";
import pixelPill from "../assets/pixel-pill.svg";
import pixelRedacted from "../assets/pixel-redacted.svg";

export default function ObstaclePanel() {
  return (
    <svg
      className="obstacle-panel"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g transform="translate(0 -135)">
        <image
          href={pixelBox}
          x="0"
          y="220"
          width="950"
          height="650"
          preserveAspectRatio="none"
        />

        {/* "timer" */}
        <image
          href={pixelBox}
          x="20"
          y="190"
          width="85"
          height="100"
          preserveAspectRatio="none"
        />

        {/* "round box" */}
        <image
          href={pixelBox}
          x="290"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* "clue box" */}
        <image
          href={pixelBox}
          x="480"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* "attempt box" */}
        <image
          href={pixelBox}
          x="745"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* "riddle pill" */}
        <image
          href={pixelPill}
          x="0"
          y="680"
          width="950"
          height="300"
          preserveAspectRatio="none"
        />
      </g>

      <image
        href={pixelRedacted}
        x="900"
        y="0"
        width="800"
        height="800"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}
