
interface ScoreboardProps {
  yards: number;
  touchdowns: number;
  correctAnswers: number;
  questionNumber: number;
  totalQuestions: number;
}

// Stat cards above the field
export default function Scoreboard({
  yards,
  touchdowns,
  correctAnswers,
  questionNumber,
  totalQuestions,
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
        <p className="score-label">QUESTION</p>
        <h2 className="score-value">
          {questionNumber}/{totalQuestions}
        </h2>
      </div>

    </div>
  );
}
