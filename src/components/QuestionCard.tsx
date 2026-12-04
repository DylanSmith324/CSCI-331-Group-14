
"use client";

import { useState } from "react";
import { Question, players } from "@/data/questions";

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  disabled: boolean;
  onSubmit: (answer: string) => void;
}

export default function QuestionCard({
  question,
  questionNumber,
  disabled,
  onSubmit,
}: QuestionCardProps) {
  const [search, setSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState("");

  // Up to 6 name suggestions once you've typed 2+ letters
  const suggestions =
    search.trim().length >= 2 && !selectedPlayer
      ? players
          .filter((player) =>
            player.toLowerCase().includes(
              search.trim().toLowerCase()
            )
          )
          .slice(0, 6)
      : [];

  function selectPlayer(player: string) {
    setSearch(player);
    setSelectedPlayer(player);
  }

  // Send the picked suggestion, or whatever was typed
  function submitAnswer() {
    if (!search.trim() || disabled) return;

    onSubmit(selectedPlayer || search.trim());

    setSearch("");
    setSelectedPlayer("");
  }

  return (
    <section className="question-card">

      <p className="question-number">QUESTION {questionNumber}</p>

      <h2 className="question-prompt">{question.prompt}</h2>

      <p className="question-hint">
        The more obscure your answer, the more yards
        you gain.
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitAnswer();
        }}
      >
        <div className="autocomplete">

          <input
            type="text"
            value={search}
            disabled={disabled}
            aria-label="NFL player name"
            autoComplete="off"
            placeholder="Search for an NFL player..."
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedPlayer("");
            }}
            className="answer-input"
          />

          {/* Suggestions dropdown */}
          {suggestions.length > 0 && !disabled && (
            <div className="suggestions">

              {suggestions.map((player) => (
                <button
                  key={player}
                  type="button"
                  onClick={() => selectPlayer(player)}
                  className="suggestion-item"
                >
                  {player}
                </button>
              ))}

            </div>
          )}

        </div>

        <button
          type="submit"
          disabled={disabled || !search.trim()}
          className="submit-button"
        >
          {disabled ? "Running..." : "Submit Answer"}
        </button>

      </form>
    </section>
  );
}
