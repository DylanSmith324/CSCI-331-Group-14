
interface FootballPlayerProps {
  running: boolean;
}

// The runner, side view facing right. Later shapes draw on top of earlier ones.
// Black jersey, silver helmet and pants, #2.
// Far-side limbs are a shade darker so the body reads as 3D.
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
        <ellipse cx="40" cy="93" rx="22" ry="3.5" fill="#000000" opacity="0.28" />

        {/* Far arm (swings when running) */}
        <g className="player-arm-back">
          <path d="M36 35 L33 41" stroke="#0a0a0a" strokeWidth="9" strokeLinecap="round" />
          <path
            d="M33 41 L29 47 L34 52"
            stroke="#5a3620"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="34.5" cy="52.5" r="3.3" fill="#0a0a0a" />
        </g>

        {/* Far leg: pants, sock, cleat */}
        <g className="player-leg-back">
          <path d="M37 60 L33 73" stroke="#8e959a" strokeWidth="11" strokeLinecap="round" />
          <path d="M33 73 L29.5 84" stroke="#0a0a0a" strokeWidth="7" strokeLinecap="round" />
          <rect x="24" y="83" width="12" height="5" rx="2.5" fill="#020617" />
        </g>

        {/* Near leg */}
        <g className="player-leg-front">
          <path d="M43 60 L51 71" stroke="#c4cacd" strokeWidth="11.5" strokeLinecap="round" />
          <path d="M51 71 L49 83" stroke="#1c1c1c" strokeWidth="7.5" strokeLinecap="round" />
          <path d="M47.5 76 L50.5 76" stroke="#c4cacd" strokeWidth="2" />
          <rect x="44.5" y="82" width="13.5" height="5.5" rx="2.5" fill="#0a0a0a" />
        </g>

        {/* Pants and belt */}
        <path d="M31 56 L53 56 L54 64 Q47 66.5 42 64 Q36 66.5 30.5 63.5 Z" fill="#b8bec2" />
        <rect x="31" y="55" width="22" height="2.5" rx="1" fill="#0a0a0a" />

        {/* Jersey, with a darker back edge */}
        <path
          d="M30 37 Q30 31 36 30 L48 30 Q54 31 54 37 L52.5 55.5 L31.5 55.5 Z"
          fill="#1c1c1c"
        />
        <path d="M30 37 Q30 31 36 30 L37 30 L34.5 55.5 L31.5 55.5 Z" fill="#0d0d0d" />

        {/* Shoulder pads */}
        <path
          d="M27 38 Q27 29 37 28 L49 28 Q58 29 58 38 Q50 34.5 42 34.5 Q34 34.5 27 38 Z"
          fill="#2b2b2b"
        />

        <text
          x="38"
          y="52"
          textAnchor="middle"
          fontSize="15"
          fontWeight="bold"
          fill="#ffffff"
          stroke="#a5acaf"
          strokeWidth="1.4"
          paintOrder="stroke"
        >
          2
        </text>

        {/* Neck */}
        <rect x="39" y="24" width="8" height="7" rx="2" fill="#5a3620" />

        {/* Helmet: shell, face, stripe, shine, ear hole, face mask */}
        <path
          d="M30 18 Q30 4 44 4 Q56 4 58.5 15 L58.5 22 Q58.5 27 53 27 L36 27 Q30 27 30 22 Z"
          fill="#b8bec2"
        />
        <path d="M52 13.5 Q57 13 58.5 16 L58.5 24 Q56.5 26.5 52 25.5 Z" fill="#6b4226" />
        <path
          d="M31.5 13 Q35 5 45 4.8 Q53 5 57 11"
          stroke="#111111"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M35 15 Q37 9.5 42 8.5"
          stroke="#eef0f1"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="42" cy="18" r="2.2" fill="#1f2937" />
        <circle cx="55.5" cy="17.5" r="1" fill="#020617" />
        <path
          d="M54 13 L61.5 14 Q63.5 15 63 18 L62 25.5 Q61 28 57 28 L51 28 M56 19 H62.5 M55 23.5 H62"
          stroke="#2a2a2a"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Near arm with the ball tucked under it */}
        <path d="M47 35 L46 41" stroke="#1c1c1c" strokeWidth="10" strokeLinecap="round" />
        <path d="M43.5 39 L49 39.5" stroke="#a5acaf" strokeWidth="1.8" />

        <ellipse
          cx="51"
          cy="45"
          rx="8.5"
          ry="5"
          transform="rotate(-15 51 45)"
          fill="#7c3a12"
          stroke="#4a1f08"
          strokeWidth="1.2"
        />
        <path
          d="M47 42.5 L54.5 40.5 M49 41 L49.6 43 M51.5 40.4 L52.1 42.4"
          stroke="#ffffff"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        <path
          d="M46 41 L44 48 L56 47"
          stroke="#6b4226"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="57" cy="46.5" r="3.5" fill="#111111" />
      </svg>
    </div>
  );
}
