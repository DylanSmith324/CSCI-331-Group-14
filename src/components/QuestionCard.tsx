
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

  // Find matching players for autocomplete.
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

  // Select a player from the search results.
  function selectPlayer(player: string) {
    setSearch(player);
    setSelectedPlayer(player);
  }

  // Submit the selected or typed answer.
  function submitAnswer() {
    if (!search.trim() || disabled) return;

    onSubmit(selectedPlayer || search.trim());

    setSearch("");
    setSelectedPlayer("");
  }

  return (
    <section className="bg-slate-800 rounded-xl p-6 mt-6">

      {/* Question number */}
      <p className="text-green-400 text-sm font-bold mb-2">
        QUESTION {questionNumber}
      </p>

      {/* Question */}
      <h2 className="text-2xl font-bold mb-2">
        {question.prompt}
      </h2>

      <p className="text-slate-400 text-sm mb-5">
        The more obscure your answer, the more yards
        you gain.
      </p>

      {/* Answer form */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitAnswer();
        }}
      >
        <div className="relative">

          {/* Player search */}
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
            className="w-full bg-slate-900 border
                       border-slate-600 rounded-lg p-4
                       text-white outline-none
                       focus:border-green-500"
          />

          {/* Autocomplete results */}
          {suggestions.length > 0 && !disabled && (
            <div className="absolute top-full left-0 right-0
                            bg-slate-900 border border-slate-600
                            rounded-lg mt-1 z-20 overflow-hidden">

              {suggestions.map((player) => (
                <button
                  key={player}
                  type="button"
                  onClick={() => selectPlayer(player)}
                  className="block w-full text-left px-4 py-3
                             hover:bg-slate-700
                             border-b border-slate-700
                             last:border-b-0"
                >
                  {player}
                </button>
              ))}

            </div>
          )}

        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={disabled || !search.trim()}
          className="w-full mt-4 bg-green-600
                     hover:bg-green-500 rounded-lg
                     p-4 font-bold text-lg"
        >
          {disabled ? "Running..." : "Submit Answer"}
        </button>

      </form>
    </section>
  );
}
