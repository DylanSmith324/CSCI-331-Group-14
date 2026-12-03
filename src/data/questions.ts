
/*
 * Temporary NFL trivia data.
 * This will eventually be replaced by our NFL database.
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

export const questions: Question[] = [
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
];

// Temporary player pool for autocomplete.
// Includes incorrect answers so the search does not reveal
// which players are valid for the current question.

export const players = Array.from(
  new Set(questions.flatMap((question) =>
    question.answers.map((answer) => answer.name)
  ))
).sort();
