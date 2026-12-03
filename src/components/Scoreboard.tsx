
interface ScoreboardProps {
  yards: number;
  strikes: number;
  correctAnswers: number;
}

export default function Scoreboard({
  yards,
  strikes,
  correctAnswers,
}: ScoreboardProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">

      {/* Total yardage */}
      <div className="bg-slate-800 rounded-xl p-4 text-center">
        <p className="text-slate-400 text-xs font-bold">
          TOTAL YARDS
        </p>
        <h2 className="text-3xl font-black text-green-400">
          {yards}
        </h2>
      </div>

      {/* Touchdowns */}
      <div className="bg-slate-800 rounded-xl p-4 text-center">
        <p className="text-slate-400 text-xs font-bold">
          TOUCHDOWNS
        </p>
        <h2 className="text-3xl font-black">
          {Math.floor(yards / 100)}
        </h2>
      </div>

      {/* Correct answers */}
      <div className="bg-slate-800 rounded-xl p-4 text-center">
        <p className="text-slate-400 text-xs font-bold">
          CORRECT ANSWERS
        </p>
        <h2 className="text-3xl font-black">
          {correctAnswers}
        </h2>
      </div>

      {/* Strikes */}
      <div className="bg-slate-800 rounded-xl p-4 text-center">
        <p className="text-slate-400 text-xs font-bold">
          STRIKES
        </p>

        <div
          className="flex justify-center gap-2 mt-1"
          aria-label={`${strikes} of 3 strikes`}
        >
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`text-3xl font-black ${
                index < strikes
                  ? "text-red-500"
                  : "text-slate-600"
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
