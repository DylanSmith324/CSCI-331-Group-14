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

// Retrieve random questions from MariaDB
export async function getQuestions(
  limit = 10
): Promise<ApiQuestion[]> {
  const response = await fetch(
    `${API_BASE}/questions.php?limit=${limit}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Unable to load questions");
  }

  return response.json();
}

// Search the NFL player database
export async function searchPlayers(
  search: string,
  signal?: AbortSignal
): Promise<string[]> {
  const response = await fetch(
    `${API_BASE}/players.php?q=${encodeURIComponent(search)}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Unable to search players");
  }

  return response.json();
}

// Validate an answer and retrieve its yard value
export async function checkAnswer(
  questionId: number,
  player: string
): Promise<AnswerResult> {
  const response = await fetch(
    `${API_BASE}/answer.php`,
    {
      method: "POST",
      body: new URLSearchParams({
        question_id: String(questionId),
        player: player,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to validate answer");
  }

  return response.json();
}

