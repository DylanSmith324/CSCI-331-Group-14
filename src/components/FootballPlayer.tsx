
interface FootballPlayerProps {
  running: boolean;
}

export default function FootballPlayer({
  running,
}: FootballPlayerProps) {
  return (
    <div className={`football-player ${running ? "running" : ""}`}>
      <svg
        viewBox="0 0 80 100"
        width="80"
        height="100"
        aria-label="Football player"
        role="img"
      >
        {/* Shadow */}
        <ellipse
          cx="40"
          cy="94"
          rx="25"
          ry="5"
          fill="#000000"
          opacity="0.25"
        />

        {/* Back leg */}
        <g className="player-leg-back">
          <path
            d="M35 60 L22 76 L13 85"
            stroke="#e2e8f0"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <rect
            x="5"
            y="82"
            width="19"
            height="9"
            rx="3"
            fill="#111827"
          />
        </g>

        {/* Front leg */}
        <g className="player-leg-front">
          <path
            d="M43 60 L56 76 L65 85"
            stroke="#ffffff"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <rect
            x="58"
            y="82"
            width="19"
            height="9"
            rx="3"
            fill="#111827"
          />
        </g>

        {/* Back arm */}
        <path
          d="M29 35 L15 48 L24 57"
          stroke="#d4a373"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />

        {/* Jersey */}
        <rect
          x="23"
          y="27"
          width="34"
          height="37"
          rx="7"
          fill="#f97316"
        />

        {/* Shoulder pads */}
        <rect
          x="17"
          y="27"
          width="46"
          height="13"
          rx="5"
          fill="#ea580c"
        />

        {/* Jersey number */}
        <text
          x="40"
          y="53"
          textAnchor="middle"
          fontSize="19"
          fontWeight="bold"
          fill="white"
        >
          22
        </text>

        {/* Helmet */}
        <rect
          x="25"
          y="4"
          width="33"
          height="28"
          rx="12"
          fill="#172554"
        />

        {/* Helmet stripe */}
        <rect
          x="38"
          y="4"
          width="5"
          height="24"
          fill="#ffffff"
        />

        {/* Face mask */}
        <path
          d="M54 16 H66 V29 H54 M58 22 H66"
          stroke="#cbd5e1"
          strokeWidth="3"
          fill="none"
        />

        {/* Front arm */}
        <path
          d="M55 36 L65 47 L53 54"
          stroke="#d4a373"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />

        {/* Football */}
        <ellipse
          cx="56"
          cy="48"
          rx="13"
          ry="7"
          transform="rotate(-25 56 48)"
          fill="#78350f"
          stroke="#451a03"
          strokeWidth="2"
        />

        {/* Football laces */}
        <path
          d="M51 47 L60 43 M53 44 L55 49 M57 42 L59 47"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
