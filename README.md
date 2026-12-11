# DEEPROUTE

## CSCI 331 Final Project — Group 14

**Developers:** Jerimiah Denio and Dylan Smith

## Overview

DEEPROUTE is an interactive NFL trivia game that rewards players for their depth of football knowledge. Players answer questions to advance down a football field, earn yards, and score touchdowns.

## Live Website

https://csci331vm.cs.montana.edu/~m24c733@student.montana.edu/deeproute/

## Features

- 850 database-generated trivia questions
- Randomized 10-question games
- NFL player search and autocomplete
- Player-based yard scoring
- Animated football field
- Touchdown tracking and scoreboard
- PHP backend API
- MariaDB database integration
- Automatic local question fallback

## Technologies Used

| Technology | Purpose |
|---|---|
| Next.js | Web application framework |
| React | Interactive components and game state |
| TypeScript | Type checking and application logic |
| CSS | Styling and animations |
| SVG | Football graphics |
| PHP | Backend API |
| MariaDB | Relational database |
| Python | Question generation and data processing |
| DuckDB | NFL statistical data analysis |
| GitHub | Version control |
| Apache | Website hosting |

## Database

The MariaDB database contains:

- 27,226 player records
- 850 generated questions
- 25,098 valid answers

The database uses three relational tables: `deeproute_players`, `deeproute_questions`, and `deeproute_answers`.

## API Endpoints

| Endpoint | Purpose |
|---|---|
| `questions.php` | Retrieve random questions |
| `players.php` | Search NFL player names |
| `answer.php` | Validate answers and return yards |

## Running Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.


