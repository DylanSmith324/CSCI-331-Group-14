import { questions, players } from "@/data/questions";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/api`;

export interface ApiQuestion {
  id: number;
  prompt: string;
}

export interface AnswerResult {
  correct: boolean;
  player: string;
  yards: number;
}

let offlineMode = false;

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .replace(/[.'’\-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Retrieve questions from MariaDB or the local backup
export async function getQuestions(
  limit = 10
): Promise<ApiQuestion[]> {
  try {
    const response = await fetch(
      `${API_BASE}/questions.php?limit=${limit}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error("Database unavailable");
    }

    const results = await response.json();

    if (!Array.isArray(results) || results.length !== limit) {
      throw new Error("Invalid question response");
    }

    offlineMode = false;
    return results;

  } catch {
    offlineMode = true;

    console.warn("Using local question database");

    const pool = [...questions];

    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return pool.slice(0, limit);
  }
}

// Search database players or local players
export async function searchPlayers(
  search: string,
  signal?: AbortSignal
): Promise<string[]> {
  if (!offlineMode) {
    try {
      const response = await fetch(
        `${API_BASE}/players.php?q=${encodeURIComponent(search)}`,
        { signal }
      );

      if (!response.ok) {
        throw new Error("Player search unavailable");
      }

      const results = await response.json();

      if (!Array.isArray(results)) {
        throw new Error("Invalid player response");
      }

      return results;

    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }

  return players
    .filter((player) =>
      normalizeName(player).includes(normalizeName(search))
    )
    .slice(0, 20);
}

// Validate answers using the active question source
export async function checkAnswer(
  questionId: number,
  player: string
): Promise<AnswerResult> {
  if (!offlineMode) {
    const response = await fetch(
      `${API_BASE}/answer.php`,
      {
        method: "POST",
        body: new URLSearchParams({
          question_id: String(questionId),
          player,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Unable to validate answer");
    }

    return response.json();
  }

  const question = questions.find(
    (q) => q.id === questionId
  );

  const answer = question?.answers.find(
    (a) => normalizeName(a.name) === normalizeName(player)
  );

  return {
    correct: Boolean(answer),
    player: answer?.name ?? player,
    yards: answer?.yards ?? 0,
  };
}
