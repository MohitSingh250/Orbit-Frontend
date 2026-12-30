/** How far a student is with a chapter. The server knows the same four names. */
export const STAGES = {
  todo: { label: "Not started", color: "var(--text-tertiary)" },
  learning: { label: "Learning", color: "var(--color-medium)" },
  done: { label: "Finished", color: "var(--color-success)" },
  revised: { label: "Revised", color: "var(--accent-blue)" },
};
export const isFinished = ({ stage }) => stage === "done" || stage === "revised";

/** The share of the questions of a chapter that are solved, from 0 to 1. */
export const solvedShare = ({ solved, questions }) => solved / (questions || 1);

const sum = (chapters) => chapters.reduce((total, c) => total + (c.perPaper || 0), 0);

/** The share of the paper that the finished chapters had in JEE Main 2025, from 0 to 1. */
export const finishedShare = (chapters) => sum(chapters.filter(isFinished)) / (sum(chapters) || 1);

/** What the finished chapters are worth in a paper of 300 marks, and what one more chapter would add. */
export const FULL_MARKS = 300;
export const marksReady = (chapters) => Math.round(finishedShare(chapters) * FULL_MARKS);
export const marksOf = (chapter, chapters) => Math.round(((chapter.perPaper || 0) / (sum(chapters) || 1)) * FULL_MARKS);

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

/** Names for places where the full one is too long. */
const SHORT = {
  "units-measurements": "Units", "rotational-motion": "Rotational motion", "current-electricity": "Current electricity", "laws-of-motion": "Laws of motion", "atoms-nuclei": "Atoms and nuclei",
  "electronic-devices": "Electronic devices", "experimental-skills": "Experiments", "solids-liquids": "Solids and liquids", magnetism: "Magnetism", "oscillations-waves": "Waves", "emi-ac": "Induction and AC",
  "dual-nature": "Dual nature", "work-energy-power": "Work and energy", "em-waves": "EM waves", "kinetic-theory": "Kinetic theory",
  "atomic-structure": "Atomic structure", "organic-oxygen": "Oxygen compounds", coordination: "Coordination", "organic-basics": "Organic basics", "thermodynamics-chemistry": "Thermodynamics",
  "redox-electrochemistry": "Electrochemistry", "chemical-kinetics": "Kinetics", "d-f-block": "d and f block", "basic-concepts": "Mole concept", periodicity: "Periodic table",
  "organic-halogens": "Haloalkanes", "p-block": "p block", "organic-nitrogen": "Nitrogen compounds", "chemical-bonding": "Bonding", "practical-chemistry": "Practical", "organic-purification": "Purification",
  "integral-calculus": "Integrals", "binomial-theorem": "Binomial theorem", "differential-equations": "Differential equations", "coordinate-geometry": "Coordinate geometry", "sets-relations-functions": "Sets, functions", "limits-differentiability": "Limits", "three-d-geometry": "3D geometry",
  "complex-quadratic": "Complex numbers", "matrices-determinants": "Matrices", "statistics-probability": "Probability", "sequences-series": "Series", "permutations-combinations": "Combinations", vectors: "Vectors",
};
export const shortName = ({ id, name }) => SHORT[id] || name;
