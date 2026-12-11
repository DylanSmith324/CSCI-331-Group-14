import generatedQuestions from "./generated_questions.json";

/*
 * NFL trivia question bank.
 * Combines original questions with questions
 * automatically generated from the NFLVERSE database.
 */

export interface Answer {
  name: string;
  yards: number;
}

export interface Question {
  id: number;
  prompt: string;
  answers: Answer[];
}

const originalQuestions: Question[] = [
  {
    id: 1,
    prompt: "Name a quarterback who played for the Denver Broncos.",
    answers: [
      { name: "Peyton Manning", yards: 5 },
      { name: "John Elway", yards: 5 },
      { name: "Russell Wilson", yards: 10 },
      { name: "Tim Tebow", yards: 15 },
      { name: "Jay Cutler", yards: 20 },
      { name: "Kyle Orton", yards: 25 },
      { name: "Trevor Siemian", yards: 35 },
      { name: "Bradlee Van Pelt", yards: 50 },
    ],
  },
  {
    id: 2,
    prompt: "Name a player who played for both the Packers and Vikings.",
    answers: [
      { name: "Brett Favre", yards: 5 },
      { name: "Aaron Jones", yards: 10 },
      { name: "Greg Jennings", yards: 20 },
      { name: "Darren Sharper", yards: 30 },
      { name: "Ryan Longwell", yards: 40 },
      { name: "Robert Ferguson", yards: 50 },
    ],
  },
  {
    id: 3,
    prompt: "Name a quarterback who won an NFL MVP award.",
    answers: [
      { name: "Tom Brady", yards: 5 },
      { name: "Patrick Mahomes", yards: 5 },
      { name: "Aaron Rodgers", yards: 10 },
      { name: "Lamar Jackson", yards: 10 },
      { name: "Matt Ryan", yards: 20 },
      { name: "Cam Newton", yards: 20 },
      { name: "Rich Gannon", yards: 35 },
      { name: "Brian Sipe", yards: 50 },
    ],
  },
  {
    id: 4,
    prompt: "Name a wide receiver who played for the New England Patriots.",
    answers: [
      { name: "Randy Moss", yards: 5 },
      { name: "Julian Edelman", yards: 5 },
      { name: "Wes Welker", yards: 10 },
      { name: "Danny Amendola", yards: 20 },
      { name: "Brandin Cooks", yards: 25 },
      { name: "Deion Branch", yards: 30 },
      { name: "David Givens", yards: 40 },
      { name: "Bethel Johnson", yards: 50 },
    ],
  },
  {
    id: 5,
    prompt: "Name a running back who rushed for 2,000 yards in a season.",
    answers: [
      { name: "Derrick Henry", yards: 5 },
      { name: "Adrian Peterson", yards: 5 },
      { name: "Barry Sanders", yards: 10 },
      { name: "Eric Dickerson", yards: 15 },
      { name: "Saquon Barkley", yards: 10 },
      { name: "Chris Johnson", yards: 25 },
      { name: "Terrell Davis", yards: 25 },
      { name: "Jamal Lewis", yards: 35 },
      { name: "O.J. Simpson", yards: 20 },
    ],
  },
  {
    id: 6,
    prompt: "Name a quarterback who threw for 5,000 yards in a season.",
    answers: [
      { name: "Tom Brady", yards: 5 },
      { name: "Drew Brees", yards: 5 },
      { name: "Peyton Manning", yards: 5 },
      { name: "Patrick Mahomes", yards: 5 },
      { name: "Dan Marino", yards: 15 },
      { name: "Ben Roethlisberger", yards: 25 },
      { name: "Matthew Stafford", yards: 30 },
      { name: "Jameis Winston", yards: 40 },
    ],
  },
  {
    id: 7,
    prompt: "Name a running back who was named Super Bowl MVP.",
    answers: [
      { name: "Emmitt Smith", yards: 10 },
      { name: "Terrell Davis", yards: 15 },
      { name: "Marcus Allen", yards: 20 },
      { name: "Franco Harris", yards: 25 },
      { name: "John Riggins", yards: 30 },
      { name: "Larry Csonka", yards: 35 },
      { name: "Ottis Anderson", yards: 50 },
    ],
  },
  {
    id: 8,
    prompt: "Name a quarterback who won a Super Bowl as a starter with two different teams.",
    answers: [
      { name: "Tom Brady", yards: 5 },
      { name: "Peyton Manning", yards: 10 },
    ],
  },
  {
    id: 9,
    prompt: "Name a quarterback drafted first overall since 2010.",
    answers: [
      { name: "Joe Burrow", yards: 5 },
      { name: "Cam Newton", yards: 10 },
      { name: "Andrew Luck", yards: 10 },
      { name: "Trevor Lawrence", yards: 10 },
      { name: "Caleb Williams", yards: 15 },
      { name: "Baker Mayfield", yards: 15 },
      { name: "Kyler Murray", yards: 15 },
      { name: "Bryce Young", yards: 20 },
      { name: "Cam Ward", yards: 20 },
      { name: "Jared Goff", yards: 25 },
      { name: "Jameis Winston", yards: 25 },
      { name: "Sam Bradford", yards: 35 },
    ],
  },
  {
    id: 10,
    prompt: "Name a defensive player who won NFL MVP.",
    answers: [
      { name: "Lawrence Taylor", yards: 15 },
      { name: "Alan Page", yards: 50 },
    ],
  },
  {
    id: 11,
    prompt: "Name a receiver who won the receiving triple crown (most catches, yards and TDs in one season).",
    answers: [
      { name: "Jerry Rice", yards: 10 },
      { name: "Cooper Kupp", yards: 15 },
      { name: "Ja'Marr Chase", yards: 15 },
      { name: "Steve Smith", yards: 35 },
      { name: "Sterling Sharpe", yards: 45 },
    ],
  },
  {
    id: 12,
    prompt: "Name a player with 20 or more sacks in a season.",
    answers: [
      { name: "Myles Garrett", yards: 5 },
      { name: "T.J. Watt", yards: 5 },
      { name: "J.J. Watt", yards: 10 },
      { name: "Michael Strahan", yards: 10 },
      { name: "Aaron Donald", yards: 10 },
      { name: "Lawrence Taylor", yards: 15 },
      { name: "Reggie White", yards: 15 },
      { name: "DeMarcus Ware", yards: 20 },
      { name: "Derrick Thomas", yards: 25 },
      { name: "Jared Allen", yards: 25 },
      { name: "Justin Houston", yards: 35 },
      { name: "Chris Doleman", yards: 40 },
      { name: "Mark Gastineau", yards: 45 },
    ],
  },
  {
    id: 13,
    prompt: "Name a player who won Super Bowl MVP more than once.",
    answers: [
      { name: "Tom Brady", yards: 5 },
      { name: "Patrick Mahomes", yards: 5 },
      { name: "Joe Montana", yards: 10 },
      { name: "Eli Manning", yards: 15 },
      { name: "Terry Bradshaw", yards: 25 },
      { name: "Bart Starr", yards: 35 },
    ],
  },
  {
    id: 14,
    prompt: "Name a quarterback who threw 50 touchdown passes in a season.",
    answers: [
      { name: "Peyton Manning", yards: 10 },
      { name: "Patrick Mahomes", yards: 10 },
      { name: "Tom Brady", yards: 15 },
    ],
  },
  {
    id: 15,
    prompt: "Name a quarterback who rushed for 1,000 yards in a season.",
    answers: [
      { name: "Lamar Jackson", yards: 5 },
      { name: "Michael Vick", yards: 10 },
      { name: "Justin Fields", yards: 30 },
    ],
  },
];

// Combine original and database-generated questions.
export const questions: Question[] = [
  ...originalQuestions,
  ...generatedQuestions,
];

// Build the autocomplete player pool from all questions.
// Set removes duplicate player names.
export const players = Array.from(
  new Set(
    questions.flatMap((question) =>
      question.answers.map((answer) => answer.name)
    )
  )
).sort();
