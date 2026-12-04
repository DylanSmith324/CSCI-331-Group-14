
interface ScoreboardProps {
  yards: number;
  touchdowns: number;
  strikes: number;
  correctAnswers: number;
}

// Stat cards above the field
export default function Scoreboard({
  yards,
  touchdowns,
  strikes,
  correctAnswers,
}: ScoreboardProps) {
  return (
    <div className="scoreboard">

      <div className="score-card">
        <p className="score-label">TOTAL YARDS</p>
        <h2 className="score-value score-value-accent">{yards}</h2>
      </div>

      <div className="score-card">
        <p className="score-label">TOUCHDOWNS</p>
        <h2 className="score-value">{touchdowns}</h2>
      </div>

      <div className="score-card">
        <p className="score-label">CORRECT ANSWERS</p>
        <h2 className="score-value">{correctAnswers}</h2>
      </div>

      <div className="score-card">
        <p className="score-label">STRIKES</p>

        <div className="strikes" aria-label={`${strikes} of 3 strikes`}>
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`strike-mark ${
                index < strikes ? "strike-mark-active" : ""
              }`}
            >
              X
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}
