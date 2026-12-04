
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

  // Message shown after each answer
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<
    "correct" | "incorrect" | "touchdown" | ""
  >("");

  // Run animation timer, plus a lock so a double submit only counts once
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockedRef = useRef(false);

  const currentQuestion = questions[questionIndex];

  // Kill the timer if the page unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function nextQuestion() {
    setQuestionIndex(
      (previous) => (previous + 1) % questions.length
    );

    setQuestionNumber((previous) => previous + 1);
  }

  // Ignore case, punctuation and extra spaces when matching names
  function normalizeName(name: string) {
    return name
      .toLowerCase()
      .replace(/[.'’\-]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Check the answer and update the score
  function handleAnswer(answer: string) {
    if (running || gameOver || lockedRef.current) return;

    lockedRef.current = true;

    const matchedAnswer = currentQuestion.answers.find(
      (validAnswer) =>
        normalizeName(validAnswer.name) ===
        normalizeName(answer)
    );

    if (matchedAnswer) {
      // Right answer: gain yards and start the run
      const gain = matchedAnswer.yards;
      const newYards = yards + gain;

      const previousTouchdowns = Math.floor(yards / 100);
      const newTouchdowns = Math.floor(newYards / 100);

      setYards(newYards);
      setCorrectAnswers((previous) => previous + 1);
      setRunning(true);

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

      // Wait out the 1.5s run before the next question
      timerRef.current = setTimeout(() => {
        setRunning(false);
        nextQuestion();
        lockedRef.current = false;
      }, 1500);

    } else {
      // Wrong answer: add a strike
      const newStrikes = strikes + 1;

      setStrikes(newStrikes);
      setFeedbackType("incorrect");

      setFeedback(
        `Incorrect! "${answer}" was not a valid answer.`
      );

      // 3 strikes and you're out
      if (newStrikes >= 3) {
        setGameOver(true);
      } else {
        nextQuestion();
        lockedRef.current = false;
      }
    }
  }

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
    <main className="game-page">

      <header className="game-header">

        <h1 className="game-title">
          DEEP<span className="game-title-accent">ROUTE</span>
        </h1>

        <p className="game-tagline">
          How far can your football knowledge take you?
        </p>

      </header>

      <Scoreboard
        yards={yards}
        strikes={strikes}
        correctAnswers={correctAnswers}
      />

      <FootballField
        yards={yards}
        running={running}
      />

      {/* Progress bar to the next touchdown */}
      <div className="td-progress">

        <div className="td-progress-labels">
          <span className="td-progress-title">
            Next Touchdown
          </span>

          <span className="td-progress-value">
            {yards % 100} / 100 YDS
          </span>
        </div>

        <div className="td-progress-track">
          <div
            className="td-progress-fill"
            style={{
              width: `${yards % 100}%`,
            }}
          />
        </div>

      </div>

      {feedback && (
        <div
          role="status"
          className={`feedback feedback-${feedbackType}`}
        >
          {feedback}
        </div>
      )}

      {/* Show the question while playing, game over screen after */}
      {!gameOver && (
        <QuestionCard
          key={questionNumber}
          question={currentQuestion}
          questionNumber={questionNumber}
          disabled={running}
          onSubmit={handleAnswer}
        />
      )}

      {gameOver && (
        <section className="game-over">

          <p className="game-over-label">
            THREE STRIKES
          </p>

          <h2 className="game-over-title">
            GAME OVER
          </h2>

          <p className="muted-text">
            Your final drive
          </p>

          <h3 className="final-score">
            {yards}
          </h3>

          <p className="final-score-label">
            TOTAL YARDS
          </p>

          <div className="final-stats">

            <div className="final-stat">
              <p className="final-stat-label">
                TOUCHDOWNS
              </p>

              <p className="final-stat-value">
                {Math.floor(yards / 100)}
              </p>
            </div>

            <div className="final-stat">
              <p className="final-stat-label">
                CORRECT ANSWERS
              </p>

              <p className="final-stat-value">
                {correctAnswers}
              </p>
            </div>

          </div>

          <button
            onClick={resetGame}
            className="play-again-button"
          >
            Play Again
          </button>

        </section>
      )}

      <section className="how-to-play">

        <h2 className="how-to-play-title">
          How to Play
        </h2>

        <div className="how-to-play-steps">

          <div>
            <p className="step-title">
              01. Answer
            </p>

            <p className="step-text">
              Name an NFL player who fits the question.
            </p>
          </div>

          <div>
            <p className="step-title">
              02. Advance
            </p>

            <p className="step-text">
              Obscure players earn more yards.
              Every 100 yards scores a touchdown.
            </p>
          </div>

          <div>
            <p className="step-title">
              03. Survive
            </p>

            <p className="step-text">
              Keep answering questions until you
              receive three strikes.
            </p>
          </div>

        </div>

      </section>

      <footer className="game-footer">
        CSCI 331 Final Project | Group 14
      </footer>

    </main>
  );
}
