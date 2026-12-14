import "./quiz.css";

const BORDER = "#A87900";
const BORDER_WIDTH = 6;

export default function QuizPanel() {
  return (
    <svg
      className="quiz-panel"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <g transform="translate(0 -88)">
        {/* quiz box */}
        <rect
          x="245"
          y="260"
          width="950"
          height="540"
          fill="#FFF3B0"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />

        {/* timer circle */}
        <circle
          cx="273"
          cy="204"
          r="28"
          fill="#FFE066"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />

        {/* round box */}
        <rect
          x="559"
          y="180"
          width="220"
          height="48"
          rx="14"
          fill="#FFED9E"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />

        {/* clue box */}
        <rect
          x="791"
          y="180"
          width="90"
          height="48"
          rx="14"
          fill="#FFE58F"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />

        {/* attempt box */}
        <rect
          x="1015"
          y="180"
          width="180"
          height="48"
          fill="#FFF6C9"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />

        {/* riddle pill */}
        <rect
          x="245"
          y="848"
          width="950"
          height="52"
          rx="26"
          fill="#FFE58F"
          stroke={BORDER}
          strokeWidth={BORDER_WIDTH}
        />
      </g>
    </svg>
  );
}
