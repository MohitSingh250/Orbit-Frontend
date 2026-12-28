import { BookOpen, Calculator, Dices, Glasses, Hourglass, Sigma } from "lucide-react";

/** Why an answer was wrong, and what helps against it. The server knows the same names (src/config/mistakes.js). */
export const REASONS = {
  concept: { Icon: BookOpen, label: "Did not know the concept", short: "Concept", tip: "Read the chapter again and do five easy questions before you go back to hard ones." },
  formula: { Icon: Sigma, label: "Forgot the formula", short: "Formula", tip: "Write the formula in your notebook and say it from memory tomorrow and next week." },
  calculation: { Icon: Calculator, label: "Calculation mistake", short: "Calculation", tip: "Write one step on each line, and check the sign and the unit before you mark the answer." },
  misread: { Icon: Glasses, label: "Misread the question", short: "Misread", tip: "Underline what is asked, the units and words like \"not\" before you start." },
  guess: { Icon: Dices, label: "Guessed", short: "Guess", tip: "A wrong guess costs a mark in JEE Main. Leave it unless you can rule out two options." },
  time: { Icon: Hourglass, label: "Ran out of time", short: "Time", tip: "Leave a question after three minutes and come back to it in a second round." },
};
export const REASON_LIST = Object.entries(REASONS).map(([id, reason]) => ({ id, ...reason }));
