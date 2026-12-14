import "./quiz.css";
import pixelBox from "../assets/pixel-box.svg";
import pixelPill from "../assets/pixel-pill.svg";

export default function QuizPanel() {
  return (
    <svg
      className="quiz-panel"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g transform="translate(0 -135)">
        <image
          href={pixelBox}
          x="245"
          y="220"
          width="950"
          height="650"
          preserveAspectRatio="none"
        />

        {/* timer */}
        <image
          href={pixelBox}
          x="265"
          y="190"
          width="85"
          height="100"
          preserveAspectRatio="none"
        />

        {/* round box */}
        <image
          href={pixelBox}
          x="535"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* clue box */}
        <image
          href={pixelBox}
          x="725"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* attempt box */}
        <image
          href={pixelBox}
          x="990"
          y="190"
          width="180"
          height="100"
          preserveAspectRatio="none"
        />

        {/* riddle pill */}
        <image
          href={pixelPill}
          x="245"
          y="680"
          width="950"
          height="300"
          preserveAspectRatio="none"
        />
      </g>
    </svg>
  );
}
