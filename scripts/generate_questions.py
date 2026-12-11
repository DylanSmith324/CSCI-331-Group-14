
import duckdb
import json
import random
from pathlib import Path
from collections import defaultdict
from itertools import combinations

# File locations
ROOT = Path(__file__).resolve().parent.parent
DATABASE = ROOT.parent / "NFLVERSE-DB/data/nflverse.duckdb"
OUTPUT = ROOT / "src/data/generated_questions.json"

con = duckdb.connect(str(DATABASE), read_only=True)

random.seed(331)

categories = defaultdict(list)
seen_prompts = set()

# Use completed seasons to avoid partial-season statistics.
START_YEAR = 1999
END_YEAR = 2025

positions = {
    "QB": "quarterback",
    "RB": "running back",
    "WR": "wide receiver",
    "TE": "tight end",
    "LB": "linebacker",
    "CB": "cornerback",
    "DE": "defensive end",
    "DT": "defensive tackle",
    "K": "kicker",
    "P": "punter"
}

limits = {
    "Team History": 250,
    "Season Statistics": 200,
    "Career Statistics": 150,
    "Game Performances": 100,
    "College": 100,
    "Draft": 100,
    "Playoffs": 50,
    "Super Bowls": 50
}


# Calculate yards using experience as a familiarity proxy.
def calculate_yards(experience):
    experience = experience or 0
    return int(max(5, min(50, 50 - experience * 5)))


# Create a question from a SQL query.
def add_question(category, prompt, query, params=None):
    if prompt in seen_prompts:
        return

    rows = con.execute(query, params or []).fetchall()

    answers = {}

    for name, experience in rows:
        if not name or not name.strip():
            continue

        name = name.strip()
        yards = calculate_yards(experience)

        if name in answers:
            answers[name] = min(answers[name], yards)
        else:
            answers[name] = yards

    # Require at least three valid answers.
    if len(answers) < 3:
        return

    categories[category].append({
        "prompt": prompt,
        "answers": [
            {"name": name, "yards": yards}
            for name, yards in sorted(answers.items())
        ]
    })

    seen_prompts.add(prompt)


# Normalize historical franchise abbreviations.
team_case = """
    CASE
        WHEN team IN ('OAK', 'LV') THEN 'LV'
        WHEN team IN ('SD', 'LAC') THEN 'LAC'
        WHEN team IN ('STL', 'LA', 'LAR') THEN 'LAR'
        WHEN team IN ('JAC', 'JAX') THEN 'JAX'
        WHEN team IN ('WSH', 'WAS') THEN 'WAS'
        ELSE team
    END
"""

teams = {
    "ARI": "Cardinals",
    "ATL": "Falcons",
    "BAL": "Ravens",
    "BUF": "Bills",
    "CAR": "Panthers",
    "CHI": "Bears",
    "CIN": "Bengals",
    "CLE": "Browns",
    "DAL": "Cowboys",
    "DEN": "Broncos",
    "DET": "Lions",
    "GB": "Packers",
    "HOU": "Texans",
    "IND": "Colts",
    "JAX": "Jaguars",
    "KC": "Chiefs",
    "LAC": "Chargers",
    "LAR": "Rams",
    "LV": "Raiders",
    "MIA": "Dolphins",
    "MIN": "Vikings",
    "NE": "Patriots",
    "NO": "Saints",
    "NYG": "Giants",
    "NYJ": "Jets",
    "PHI": "Eagles",
    "PIT": "Steelers",
    "SEA": "Seahawks",
    "SF": "49ers",
    "TB": "Buccaneers",
    "TEN": "Titans",
    "WAS": "Washington"
}


# Create temporary tables for faster queries.
# The original database remains unchanged.

print("Preparing player and team data...")

con.execute("""
    CREATE TEMP TABLE player_info AS
    SELECT
        player_gsis_id,
        MAX(display_name) AS name,
        MAX(years_of_experience) AS experience,
        MAX(college_name) AS college,
        MAX(position) AS position
    FROM players
    WHERE player_gsis_id IS NOT NULL
      AND display_name IS NOT NULL
    GROUP BY player_gsis_id
""")

con.execute(f"""
    CREATE TEMP TABLE team_history AS
    SELECT DISTINCT
        player_gsis_id,
        {team_case} AS team,
        position
    FROM game_stats
    WHERE player_gsis_id IS NOT NULL
      AND team IS NOT NULL
      AND season BETWEEN {START_YEAR} AND {END_YEAR}
""")

con.execute(f"""
    CREATE TEMP TABLE regular_stats AS
    SELECT *
    FROM season_stats
    WHERE season_type = 'REG'
      AND season BETWEEN {START_YEAR} AND {END_YEAR}
""")


# ==========================================
# CATEGORY 1: TEAM HISTORY
# ==========================================

print("Generating team history questions...")

for team, nickname in teams.items():
    for code, position in positions.items():
        add_question(
            "Team History",
            f"Name a {position} who recorded game statistics "
            f"for the {nickname} from 1999 through 2025.",
            """
            SELECT DISTINCT p.name, p.experience
            FROM team_history h
            JOIN player_info p USING (player_gsis_id)
            WHERE h.team = ?
              AND h.position = ?
            """,
            [team, code]
        )


# Players who played for two different franchises.
for team1, team2 in combinations(teams.keys(), 2):
    add_question(
        "Team History",
        f"Name a player who recorded game statistics for both "
        f"the {teams[team1]} and {teams[team2]} "
        f"from 1999 through 2025.",
        """
        SELECT p.name, p.experience
        FROM team_history h
        JOIN player_info p USING (player_gsis_id)
        WHERE h.team IN (?, ?)
        GROUP BY h.player_gsis_id, p.name, p.experience
        HAVING COUNT(DISTINCT h.team) = 2
        """,
        [team1, team2]
    )


# ==========================================
# CATEGORY 2: SEASON STATISTICS
# ==========================================

print("Generating season statistics questions...")

season_metrics = [
    ("passing_yards", "passing yards", [3000, 4000, 4500, 5000]),
    ("passing_tds", "passing touchdowns", [25, 30, 35, 40]),
    ("passing_interceptions", "interceptions thrown", [15, 20]),
    ("rushing_yards", "rushing yards", [1000, 1200, 1500, 2000]),
    ("rushing_tds", "rushing touchdowns", [10, 15, 20]),
    ("receiving_yards", "receiving yards", [1000, 1200, 1500]),
    ("receiving_tds", "receiving touchdowns", [10, 12, 15]),
    ("receptions", "receptions", [80, 100, 120]),
    ("def_sacks", "sacks", [10, 15, 20]),
    ("def_interceptions", "defensive interceptions", [5, 8]),
    ("fg_made", "field goals made", [25, 30, 35])
]

for column, label, thresholds in season_metrics:
    for threshold in thresholds:

        # Achievements in any season.
        add_question(
            "Season Statistics",
            f"Name a player who recorded at least {threshold:,} "
            f"{label} in a regular season from 1999 through 2025.",
            f"""
            SELECT DISTINCT p.name, p.experience
            FROM regular_stats s
            JOIN player_info p USING (player_gsis_id)
            WHERE s.{column} >= ?
            """,
            [threshold]
        )

        # Achievements in a specific season.
        for year in range(START_YEAR, END_YEAR + 1):
            add_question(
                "Season Statistics",
                f"Name a player who recorded at least {threshold:,} "
                f"{label} during the {year} regular season.",
                f"""
                SELECT DISTINCT p.name, p.experience
                FROM regular_stats s
                JOIN player_info p USING (player_gsis_id)
                WHERE s.season = ?
                  AND s.{column} >= ?
                """,
                [year, threshold]
            )


# ==========================================
# CATEGORY 3: CAREER STATISTICS
# ==========================================

print("Generating career statistics questions...")

career_metrics = [
    ("passing_yards", "passing yards", [10000, 20000, 30000, 40000, 50000]),
    ("passing_tds", "passing touchdowns", [100, 200, 300, 400]),
    ("rushing_yards", "rushing yards", [3000, 5000, 8000, 10000]),
    ("rushing_tds", "rushing touchdowns", [25, 50, 75, 100]),
    ("receiving_yards", "receiving yards", [3000, 5000, 8000, 10000]),
    ("receiving_tds", "receiving touchdowns", [25, 50, 75, 100]),
    ("receptions", "receptions", [300, 500, 750, 1000]),
    ("def_sacks", "sacks", [25, 50, 75, 100]),
    ("def_interceptions", "defensive interceptions", [10, 20, 30]),
    ("fg_made", "field goals made", [100, 200, 300])
]

for column, label, thresholds in career_metrics:
    for threshold in thresholds:
        add_question(
            "Career Statistics",
            f"Name a player who accumulated at least {threshold:,} "
            f"{label} in regular-season games from 1999 through 2025.",
            f"""
            SELECT p.name, p.experience
            FROM regular_stats s
            JOIN player_info p USING (player_gsis_id)
            GROUP BY s.player_gsis_id, p.name, p.experience
            HAVING SUM(s.{column}) >= ?
            """,
            [threshold]
        )


# ==========================================
# CATEGORY 4: INDIVIDUAL GAME PERFORMANCES
# ==========================================

print("Generating individual game questions...")

game_metrics = [
    ("passing_yards", "passing yards", [300, 400, 500]),
    ("passing_tds", "passing touchdowns", [4, 5, 6]),
    ("rushing_yards", "rushing yards", [150, 200, 250]),
    ("rushing_tds", "rushing touchdowns", [3, 4]),
    ("receiving_yards", "receiving yards", [150, 200, 250]),
    ("receiving_tds", "receiving touchdowns", [3, 4]),
    ("receptions", "receptions", [10, 15]),
    ("def_sacks", "sacks", [3, 4]),
    ("def_interceptions", "defensive interceptions", [2, 3])
]

for column, label, thresholds in game_metrics:
    for threshold in thresholds:

        add_question(
            "Game Performances",
            f"Name a player who recorded at least {threshold:,} "
            f"{label} in a single regular-season game "
            f"from 1999 through 2025.",
            f"""
            SELECT DISTINCT p.name, p.experience
            FROM game_stats g
            JOIN player_info p USING (player_gsis_id)
            WHERE g.season_type = 'REG'
              AND g.season BETWEEN ? AND ?
              AND g.{column} >= ?
            """,
            [START_YEAR, END_YEAR, threshold]
        )

        for year in range(2010, END_YEAR + 1):
            add_question(
                "Game Performances",
                f"Name a player who recorded at least {threshold:,} "
                f"{label} in a single {year} regular-season game.",
                f"""
                SELECT DISTINCT p.name, p.experience
                FROM game_stats g
                JOIN player_info p USING (player_gsis_id)
                WHERE g.season_type = 'REG'
                  AND g.season = ?
                  AND g.{column} >= ?
                """,
                [year, threshold]
            )


# ==========================================
# CATEGORY 5: COLLEGE
# ==========================================

print("Generating college questions...")

colleges = con.execute("""
    SELECT college
    FROM player_info
    WHERE college IS NOT NULL
      AND TRIM(college) != ''
      AND experience > 0
    GROUP BY college
    HAVING COUNT(*) >= 30
    ORDER BY college
""").fetchall()

for (college,) in colleges:
    for code, position in positions.items():
        add_question(
            "College",
            f"Name an NFL {position} who attended {college}.",
            """
            SELECT name, experience
            FROM player_info
            WHERE college = ?
              AND position = ?
              AND experience > 0
            """,
            [college, code]
        )


# ==========================================
# CATEGORY 6: DRAFT HISTORY
# ==========================================

print("Generating draft questions...")

for year in range(2000, END_YEAR + 1):
    for code, position in positions.items():
        add_question(
            "Draft",
            f"Name a {position} selected in the {year} NFL Draft.",
            """
            SELECT DISTINCT
                COALESCE(p.name, d.pfr_player_name),
                p.experience
            FROM draft_picks d
            LEFT JOIN player_info p USING (player_gsis_id)
            WHERE d.season = ?
              AND d.position = ?
              AND d.round BETWEEN 1 AND 7
            """,
            [year, code]
        )

for draft_round in range(1, 8):
    for code, position in positions.items():
        add_question(
            "Draft",
            f"Name a {position} selected in round {draft_round} "
            f"of an NFL Draft from 2000 through 2025.",
            """
            SELECT DISTINCT
                COALESCE(p.name, d.pfr_player_name),
                p.experience
            FROM draft_picks d
            LEFT JOIN player_info p USING (player_gsis_id)
            WHERE d.round = ?
              AND d.position = ?
              AND d.season BETWEEN 2000 AND 2025
            """,
            [draft_round, code]
        )


# ==========================================
# CATEGORY 7: PLAYOFFS
# ==========================================

print("Generating playoff questions...")

playoff_metrics = [
    ("passing_yards", "passing yards", [250, 300, 400]),
    ("passing_tds", "passing touchdowns", [3, 4, 5]),
    ("rushing_yards", "rushing yards", [100, 150, 200]),
    ("receiving_yards", "receiving yards", [100, 150, 200]),
    ("receiving_tds", "receiving touchdowns", [2, 3]),
    ("def_sacks", "sacks", [2, 3])
]

for column, label, thresholds in playoff_metrics:
    for threshold in thresholds:
        add_question(
            "Playoffs",
            f"Name a player who recorded at least {threshold:,} "
            f"{label} in a playoff game from the "
            f"1999 through 2025 NFL seasons.",
            f"""
            SELECT DISTINCT p.name, p.experience
            FROM game_stats g
            JOIN player_info p USING (player_gsis_id)
            WHERE g.season_type = 'POST'
              AND g.season BETWEEN ? AND ?
              AND g.{column} >= ?
            """,
            [START_YEAR, END_YEAR, threshold]
        )

for team, nickname in teams.items():
    add_question(
        "Playoffs",
        f"Name a player who recorded a passing touchdown "
        f"for the {nickname} in a playoff game "
        f"from the 1999 through 2025 NFL seasons.",
        f"""
        SELECT DISTINCT p.name, p.experience
        FROM game_stats g
        JOIN player_info p USING (player_gsis_id)
        WHERE g.season_type = 'POST'
          AND g.season BETWEEN ? AND ?
          AND ({team_case}) = ?
          AND g.passing_tds >= 1
        """,
        [START_YEAR, END_YEAR, team]
    )


# ==========================================
# CATEGORY 8: SUPER BOWLS
# ==========================================

print("Generating Super Bowl questions...")

for column, label, thresholds in [
    ("passing_yards", "passing yards", [200, 300]),
    ("passing_tds", "passing touchdowns", [1, 2, 3]),
    ("rushing_yards", "rushing yards", [50, 100]),
    ("rushing_tds", "rushing touchdowns", [1, 2]),
    ("receiving_yards", "receiving yards", [50, 100]),
    ("receiving_tds", "receiving touchdowns", [1, 2]),
    ("def_sacks", "sacks", [1, 2]),
    ("def_interceptions", "defensive interceptions", [1])
]:
    for threshold in thresholds:
        add_question(
            "Super Bowls",
            f"Name a player who recorded at least {threshold:,} "
            f"{label} in a Super Bowl from the "
            f"1999 through 2025 NFL seasons.",
            f"""
            SELECT DISTINCT p.name, p.experience
            FROM game_stats g
            JOIN games m USING (game_id)
            JOIN player_info p USING (player_gsis_id)
            WHERE m.game_type = 'SB'
              AND g.season BETWEEN ? AND ?
              AND g.{column} >= ?
            """,
            [START_YEAR, END_YEAR, threshold]
        )


# ==========================================
# BALANCE AND EXPORT QUESTIONS
# ==========================================

print("\nBalancing question categories...")

questions = []

for category, limit in limits.items():
    available = categories[category]

    random.shuffle(available)

    selected = available[:limit]

    print(
        f"{category:25} "
        f"{len(selected):4} selected / "
        f"{len(available):4} available"
    )

    questions.extend(selected)

random.shuffle(questions)

# Assign unique IDs after shuffling.
for index, question in enumerate(questions, start=1000):
    question["id"] = index

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with open(OUTPUT, "w", encoding="utf-8") as file:
    json.dump(
        questions,
        file,
        indent=2,
        ensure_ascii=False
    )

print("\n==========================================")
print(f"Generated {len(questions):,} questions.")
print(f"Total answers: {sum(len(q['answers']) for q in questions):,}")
print(f"Saved to: {OUTPUT}")
print("==========================================")

con.close()
