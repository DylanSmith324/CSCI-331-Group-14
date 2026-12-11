
"use client";

import { useState, useEffect, useRef } from "react";
import FootballField from "@/components/FootballField";
import Scoreboard from "@/components/Scoreboard";
import QuestionCard from "@/components/QuestionCard";
import { getQuestions, checkAnswer, type ApiQuestion } from "@/lib/api";

// Every drive starts on our own 20. Their goal line is the 100.
const DRIVE_START = 20;
const GOAL_LINE = 100;

// Every game is exactly this many questions, right or wrong
const QUESTIONS_PER_GAME = 10;

export default function Home() {
  // Game state
  const [yards, setYards] = useState(0);
  const [ballOn, setBallOn] = useState(DRIVE_START);
  const [touchdowns, setTouchdowns] = useState(0);
  const [drive, setDrive] = useState(1);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameQuestions, setGameQuestions] = useState<ApiQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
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

  const currentQuestion = gameQuestions[questionNumber - 1];
  const lastQuestion = questionNumber >= QUESTIONS_PER_GAME;

  // Kill the timer if the page unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Bumping the drive remounts the field (it's the key below),
  // so it jumps back to the 20 instead of sliding there
  function startNewDrive() {
    setBallOn(DRIVE_START);
    setDrive((previous) => previous + 1);
  }

  // Next question, or the end screen after question 10
  function nextQuestion() {
    if (lastQuestion) {
      setGameOver(true);
    } else {
      setQuestionNumber((previous) => previous + 1);
    }
  }

  // Load a fresh set of questions from MariaDB
  async function loadQuestions() {
    setLoading(true);
    setError("");

    try {
      const questions = await getQuestions(QUESTIONS_PER_GAME);

      if (!Array.isArray(questions) ||
          questions.length !== QUESTIONS_PER_GAME) {
        throw new Error("Not enough questions");
      }

      setGameQuestions(questions);
    } catch {
      setError("Unable to load questions. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadQuestions();
  }, []);

  // Validate the answer using the PHP API
  async function handleAnswer(answer: string) {
    if (running || gameOver || lockedRef.current ||
        !currentQuestion) return;

    lockedRef.current = true;
    setChecking(true);
    setError("");

    let matchedAnswer;

    try {
      const result = await checkAnswer(
        currentQuestion.id,
        answer
      );

      matchedAnswer = result.correct
        ? { name: result.player, yards: result.yards }
        : null;
    } catch {
      setError("Unable to check your answer. Please try again.");
      lockedRef.current = false;
      return;
    } finally {
      setChecking(false);
    }

    if (matchedAnswer) {
      // Right answer: full gain counts toward yards, then run
      const gain = matchedAnswer.yards;
      const touchdown = ballOn + gain >= GOAL_LINE;

      setYards(yards + gain);
      setCorrectAnswers((previous) => previous + 1);
      setRunning(true);

      if (touchdown) {
        // Run a few yards into the end zone, extra yards don't carry over
        setBallOn(Math.min(ballOn + gain, GOAL_LINE + 5));
        setTouchdowns((previous) => previous + 1);
        setFeedbackType("touchdown");
        setFeedback(
          `TOUCHDOWN! ${matchedAnswer.name} earns ${gain} yards!`
        );
      } else {
        setBallOn(ballOn + gain);
        setFeedbackType("correct");
        setFeedback(
          `Correct! ${matchedAnswer.name} earns ${gain} yards!`
        );
      }

      // Wait out the 1.5s run before the next question
      timerRef.current = setTimeout(() => {
        setRunning(false);

        // After a TD, new drive from the 20
        if (touchdown) {
          startNewDrive();
        }

        nextQuestion();
        lockedRef.current = false;
      }, 1500);

    } else {
      // Wrong answer: no yards, just move on
      setFeedbackType("incorrect");

      setFeedback(
        `Incorrect! "${answer}" was not a valid answer.`
      );

      nextQuestion();
      lockedRef.current = false;
    }
  }

  function resetGame() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    lockedRef.current = false;

    setYards(0);
    setTouchdowns(0);
    startNewDrive();
    setCorrectAnswers(0);
    setGameQuestions([]);
    void loadQuestions();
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
        touchdowns={touchdowns}
        correctAnswers={correctAnswers}
        questionNumber={questionNumber}
        totalQuestions={QUESTIONS_PER_GAME}
      />

      <FootballField
        key={`drive-${drive}`}
        ballOn={ballOn}
        running={running}
      />

      {feedback && (
        <div
          role="status"
          className={`feedback feedback-${feedbackType}`}
        >
          {feedback}
        </div>
      )}

      {/* Show the question while playing, game over screen after */}
      {loading && (
        <p role="status">Loading questions...</p>
      )}

      {error && (
        <div role="alert">
          <p>{error}</p>
          {!currentQuestion && !loading && (
            <button
              className="submit-button"
              onClick={loadQuestions}
            >
              Try Again
            </button>
          )}
        </div>
      )}

      {!gameOver && !loading && currentQuestion && (
        <QuestionCard
          key={questionNumber}
          question={currentQuestion}
          questionNumber={questionNumber}
          disabled={running || checking}
          onSubmit={handleAnswer}
        />
      )}

      {gameOver && (
        <section className="game-over">

          <p className="game-over-label">
            FINAL WHISTLE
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
                {touchdowns}
              </p>
            </div>

            <div className="final-stat">
              <p className="final-stat-label">
                CORRECT ANSWERS
              </p>

              <p className="final-stat-value">
                {correctAnswers}/{QUESTIONS_PER_GAME}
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
              Reach the end zone to score. Each drive
              starts at your own 20.
            </p>
          </div>

          <div>
            <p className="step-title">
              03. Finish
            </p>

            <p className="step-text">
              Every game is {QUESTIONS_PER_GAME} questions.
              A wrong answer just means no yards.
            </p>
          </div>

        </div>

      </section>

      <footer className="game-footer">
        CSCI 331 Final Project | Group 14
        <p>
          Data sourced from{" "}
          <a href="https://github.com/nflverse/nflverse-data">
            nflverse
          </a>
          {" "}(CC BY 4.0; modified for trivia).
        </p>
      </footer>

    </main>
  );
}
