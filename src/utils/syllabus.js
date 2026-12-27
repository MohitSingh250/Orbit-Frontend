/** How far a student is with a chapter. The server knows the same four names. */
export const STAGES = {
  todo: { label: "Not started", color: "var(--text-tertiary)" },
  learning: { label: "Learning", color: "var(--color-medium)" },
  done: { label: "Finished", color: "var(--color-success)" },
  revised: { label: "Revised", color: "var(--accent-blue)" },
};
export const isFinished = ({ stage }) => stage === "done" || stage === "revised";

const sum = (chapters) => chapters.reduce((total, c) => total + (c.perPaper || 0), 0);

/** The share of the paper that the finished chapters had in JEE Main 2025, from 0 to 1. */
export const finishedShare = (chapters) => sum(chapters.filter(isFinished)) / (sum(chapters) || 1);

/** "About 2.5 questions a paper", or less than one in words. `short` leaves out the words that a column already says. */
export const weightText = (perPaper, short = false) => {
  if (!perPaper) return "Asked now and then";
  if (perPaper < 0.95) return short ? "Less than 1 a paper" : "Less than 1 question a paper";
  const count = Math.round(perPaper * 10) / 10;
  if (short) return `About ${count} a paper`;
  return `About ${count} ${count === 1 ? "question" : "questions"} a paper`;
};

export const examCountdown = ({ name, daysLeft }) => {
  if (daysLeft === null) return name;
  if (daysLeft < 0) return `${name} is on now`;
  if (daysLeft === 0) return `${name} starts today`;
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} to ${name}`;
};
