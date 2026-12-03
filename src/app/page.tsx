
"use client";

import { useState, useEffect, useRef } from "react";
import FootballField from "@/components/FootballField";
import Scoreboard from "@/components/Scoreboard";
import QuestionCard from "@/components/QuestionCard";
import { questions } from "@/data/questions";

export default function Home() {
  // Game state
  const [yards, setYards] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  // Answer feedback
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<
    "correct" | "incorrect" | "touchdown" | ""
  >("");

  // Animation timer
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockedRef = useRef(false);

  // Current trivia question
  const currentQuestion = questions[questionIndex];

  // Clean up animation timer when leaving the page.
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Advance to the next question.
  function nextQuestion() {
    setQuestionIndex(
      (previous) => (previous + 1) % questions.length
    );

    setQuestionNumber((previous) => previous + 1);
  }

  // Normalize names for answer comparison.
  function normalizeName(name: string) {
    return name
      .toLowerCase()
      .replace(/[.'’\-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Validate the submitted answer.
  function handleAnswer(answer: string) {
    if (running || gameOver || lockedRef.current) return;

    lockedRef.current = true;

    const matchedAnswer = currentQuestion.answers.find(
      (validAnswer) =>
        normalizeName(validAnswer.name) ===
        normalizeName(answer)
    );

    if (matchedAnswer) {
      // Correct answer
      const gain = matchedAnswer.yards;
      const newYards = yards + gain;

      const previousTouchdowns = Math.floor(yards / 100);
      const newTouchdowns = Math.floor(newYards / 100);

      setYards(newYards);
      setCorrectAnswers((previous) => previous + 1);
      setRunning(true);

      // Check whether the player scored a touchdown.
      if (newTouchdowns > previousTouchdowns) {
        setFeedbackType("touchdown");
        setFeedback(
          `TOUCHDOWN! ${matchedAnswer.name} earns ${gain} yards!`
        );
      } else {
        setFeedbackType("correct");
        setFeedback(
          `Correct! ${matchedAnswer.name} earns ${gain} yards!`
        );
      }

      // Wait for the running animation to finish.
      timerRef.current = setTimeout(() => {
        setRunning(false);
        nextQuestion();
        lockedRef.current = false;
      }, 1500);

    } else {
      // Incorrect answer
      const newStrikes = strikes + 1;

      setStrikes(newStrikes);
      setFeedbackType("incorrect");

      setFeedback(
        `Incorrect! "${answer}" was not a valid answer.`
      );

      // Three strikes ends the game.
      if (newStrikes >= 3) {
        setGameOver(true);
      } else {
        nextQuestion();
        lockedRef.current = false;
      }
    }
  }

  // Restart the game.
  function resetGame() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    lockedRef.current = false;

    setYards(0);
    setStrikes(0);
    setCorrectAnswers(0);
    setQuestionIndex(0);
    setQuestionNumber(1);
    setRunning(false);
    setGameOver(false);
    setFeedback("");
    setFeedbackType("");
  }

  return (
    <main className="min-h-screen max-w-5xl mx-auto p-4 sm:p-6">

      {/* Website header */}
      <header className="text-center mb-8">

        <h1 className="text-5xl sm:text-6xl font-black tracking-tight">
          DEEP<span className="text-green-500">ROUTE</span>
        </h1>

        <p className="text-slate-400 mt-2">
          How far can your football knowledge take you?
        </p>

      </header>

      {/* Game scoreboard */}
      <Scoreboard
        yards={yards}
        strikes={strikes}
        correctAnswers={correctAnswers}
      />

      {/* Football field */}
      <FootballField
        yards={yards}
        running={running}
      />

      {/* Progress toward the next touchdown */}
      <div className="mt-4">

        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">
            Next Touchdown
          </span>

          <span className="font-bold text-green-400">
            {yards % 100} / 100 YDS
          </span>
        </div>

        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all duration-700"
            style={{
              width: `${yards % 100}%`,
            }}
          />
        </div>

      </div>

      {/* Answer feedback */}
      {feedback && (
        <div
          role="status"
          className={`mt-5 p-4 rounded-xl text-center font-bold ${
            feedbackType === "correct"
              ? "bg-green-950 border border-green-600 text-green-400"
              : feedbackType === "touchdown"
              ? "bg-yellow-950 border border-yellow-500 text-yellow-400"
              : "bg-red-950 border border-red-600 text-red-400"
          }`}
        >
          {feedback}
        </div>
      )}

      {/* Active game */}
      {!gameOver && (
        <QuestionCard
          key={questionNumber}
          question={currentQuestion}
          questionNumber={questionNumber}
          disabled={running}
          onSubmit={handleAnswer}
        />
      )}

      {/* Game-over screen */}
      {gameOver && (
        <section className="bg-slate-800 rounded-xl p-8 mt-6 text-center">

          <p className="text-red-400 font-bold tracking-widest">
            THREE STRIKES
          </p>

          <h2 className="text-5xl font-black mt-2 mb-3">
            GAME OVER
          </h2>

          <p className="text-slate-400">
            Your final drive
          </p>

          <h3 className="text-7xl font-black text-green-400 mt-3">
            {yards}
          </h3>

          <p className="text-slate-400 font-bold">
            TOTAL YARDS
          </p>

          <div className="grid grid-cols-2 gap-4 mt-6">

            <div className="bg-slate-900 rounded-lg p-4">
              <p className="text-slate-400 text-sm">
                TOUCHDOWNS
              </p>

              <p className="text-3xl font-black">
                {Math.floor(yards / 100)}
              </p>
            </div>

            <div className="bg-slate-900 rounded-lg p-4">
              <p className="text-slate-400 text-sm">
                CORRECT ANSWERS
              </p>

              <p className="text-3xl font-black">
                {correctAnswers}
              </p>
            </div>

          </div>

          <button
            onClick={resetGame}
            className="w-full mt-6 bg-green-600 hover:bg-green-500 rounded-lg p-4 font-bold text-xl"
          >
            Play Again
          </button>

        </section>
      )}

      {/* Game instructions */}
      <section className="mt-8 bg-slate-800/50 rounded-xl p-5">

        <h2 className="font-bold mb-3">
          How to Play
        </h2>

        <div className="grid sm:grid-cols-3 gap-4 text-sm">

          <div>
            <p className="font-bold text-green-400">
              01. Answer
            </p>

            <p className="text-slate-400 mt-1">
              Name an NFL player who fits the question.
            </p>
          </div>

          <div>
            <p className="font-bold text-green-400">
              02. Advance
            </p>

            <p className="text-slate-400 mt-1">
              Obscure players earn more yards.
              Every 100 yards scores a touchdown.
            </p>
          </div>

          <div>
            <p className="font-bold text-green-400">
              03. Survive
            </p>

            <p className="text-slate-400 mt-1">
              Keep answering questions until you
              receive three strikes.
            </p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="text-center text-slate-500 mt-8 text-sm">
        CSCI 331 Final Project | Group 14
      </footer>

    </main>
  );
}
