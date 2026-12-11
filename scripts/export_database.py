
import duckdb
import json
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT.parent / "NFLVERSE-DB/data/nflverse.duckdb"
QUESTIONS_PATH = ROOT / "src/data/generated_questions.json"
OUTPUT_PATH = ROOT / "deeproute_import.sql"


# Convert Python values into safe SQL literals.
def sql(value):
    if value is None:
        return "NULL"

    if isinstance(value, (int, float)):
        return str(value)

    # Hex encoding avoids SQL escaping problems.
    encoded = str(value).encode("utf-8").hex()
    return f"CONVERT(X'{encoded}' USING utf8mb4)"


# Connect to the local NFL database.
con = duckdb.connect(str(DB_PATH), read_only=True)

players = con.execute("""
    SELECT
        player_gsis_id,
        MAX(display_name),
        MAX(position),
        MAX(college_name),
        MAX(rookie_season),
        MAX(last_season)
    FROM players
    WHERE player_gsis_id IS NOT NULL
      AND display_name IS NOT NULL
    GROUP BY player_gsis_id
    ORDER BY MAX(display_name)
""").fetchall()

# Include players without a GSIS ID.
players += con.execute("""
    SELECT DISTINCT
        NULL,
        display_name,
        position,
        college_name,
        rookie_season,
        last_season
    FROM players
    WHERE player_gsis_id IS NULL
      AND display_name IS NOT NULL
    ORDER BY display_name
""").fetchall()

con.close()

# Load generated trivia questions.
with open(QUESTIONS_PATH, encoding="utf-8") as f:
    questions = json.load(f)

player_lookup = defaultdict(list)
player_rows = []
question_rows = []
answer_rows = []
ambiguous_names = set()
extra_players = 0

# Assign database IDs to players.
for gsis_id, name, position, college, rookie, last in players:
    name = name.strip()

    if not name:
        continue

    player_id = len(player_rows) + 1

    player_rows.append((
        player_id,
        name,
        gsis_id,
        position,
        college,
        rookie,
        last
    ))

    player_lookup[name.casefold()].append(player_id)

# Build question and answer records.
for question in questions:
    question_id = question["id"]

    question_rows.append((
        question_id,
        question["prompt"],
        question.get("category")
    ))

    used_players = set()

    for answer in question["answers"]:
        name = answer["name"].strip()
        key = name.casefold()

        # Preserve answers missing from the player database.
        if key not in player_lookup:
            player_id = len(player_rows) + 1

            player_rows.append((
                player_id,
                name,
                None,
                None,
                None,
                None,
                None
            ))

            player_lookup[key].append(player_id)
            extra_players += 1

        # Existing questions identify answers by name.
        # Record ambiguous names for later review.
        if len(player_lookup[key]) > 1:
            ambiguous_names.add(name)

        player_id = player_lookup[key][0]

        if player_id in used_players:
            continue

        used_players.add(player_id)

        answer_rows.append((
            question_id,
            player_id,
            int(answer["yards"])
        ))


# Write records in batches.
def write_inserts(f, table, columns, rows):
    batch_size = 500

    for start in range(0, len(rows), batch_size):
        batch = rows[start:start + batch_size]

        values = [
            "(" + ", ".join(sql(v) for v in row) + ")"
            for row in batch
        ]

        f.write(
            f"INSERT INTO {table} ({columns}) VALUES\n"
        )

        f.write(",\n".join(values))
        f.write(";\n\n")


# Generate the MariaDB import file.
with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
    f.write("SET NAMES utf8mb4;\n")
    f.write("START TRANSACTION;\n\n")

    # Only DEEPROUTE tables are affected.
    f.write("DELETE FROM deeproute_answers;\n")
    f.write("DELETE FROM deeproute_questions;\n")
    f.write("DELETE FROM deeproute_players;\n\n")

    write_inserts(
        f,
        "deeproute_players",
        "player_id, name, gsis_id, position, college, "
        "rookie_season, last_season",
        player_rows
    )

    write_inserts(
        f,
        "deeproute_questions",
        "question_id, prompt, category",
        question_rows
    )

    write_inserts(
        f,
        "deeproute_answers",
        "question_id, player_id, yards",
        answer_rows
    )

    f.write("COMMIT;\n")

print("Database export complete!")
print(f"Players: {len(player_rows):,}")
print(f"Questions: {len(question_rows):,}")
print(f"Answers: {len(answer_rows):,}")
print(f"Additional answer names: {extra_players:,}")
print(f"Ambiguous answer names: {len(ambiguous_names):,}")
print(f"Output: {OUTPUT_PATH}")
print(f"File size: {OUTPUT_PATH.stat().st_size / 1024**2:.2f} MB")

if ambiguous_names:
    print("\nAmbiguous names requiring review:")
    for name in sorted(ambiguous_names):
        print(f"  {name}")
