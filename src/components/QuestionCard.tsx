"use client";

import { useState, useEffect } from "react";
import { searchPlayers, type ApiQuestion } from "@/lib/api";

interface QuestionCardProps {
  question: ApiQuestion;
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
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Search the database after the user stops typing
  useEffect(() => {
    if (search.trim().length < 2 || selectedPlayer || disabled) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const results = await searchPlayers(
          search.trim(),
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSuggestions(results.slice(0, 6));
        }
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedPlayer, disabled]);

  function selectPlayer(player: string) {
    setSearch(player);
    setSelectedPlayer(player);
    setSuggestions([]);
  }

  // Send the selected suggestion or manually entered name
  function submitAnswer() {
    if (!search.trim() || disabled) return;

    onSubmit(selectedPlayer || search.trim());
  }

  return (
    <section className="question-card">

      <p className="question-number">
        QUESTION {questionNumber}
      </p>

      <h2 className="question-prompt">
        {question.prompt}
      </h2>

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
              setSuggestions([]);
            }}
            className="answer-input"
          />

          {/* Database player suggestions */}
          {suggestions.length > 0 &&
            !disabled &&
            !selectedPlayer &&
            search.trim().length >= 2 && (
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
          {disabled ? "Please wait..." : "Submit Answer"}
        </button>

      </form>
    </section>
  );
}
