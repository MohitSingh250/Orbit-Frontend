import { plural } from "./format";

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

/**
 * How many questions a paper of JEE Main usually has from a chapter, always a whole number. The server shares 25 questions out
 * in each subject; `perPaper` is the exact average behind it, which is only there to sort and to draw with.
 */
export const questionsOf = ({ inPaper, perPaper }) => inPaper ?? Math.round(perPaper || 0);
const sum = (chapters) => chapters.reduce((total, c) => total + questionsOf(c), 0);

/** The share of the paper that the finished chapters have, from 0 to 1. */
export const finishedShare = (chapters) => sum(chapters.filter(isFinished)) / (sum(chapters) || 1);

/** What a chapter, and all the finished ones, are worth in a paper of 300 marks. A right answer gives 4. */
export const FULL_MARKS = 300;
export const marksOf = (chapter) => questionsOf(chapter) * 4;
export const marksReady = (chapters) => sum(chapters.filter(isFinished)) * 4;

/** "About 4 questions a paper". `short` leaves out the words that a column already says. */
export const weightText = (chapter, short = false) => {
  const count = questionsOf(chapter);
  if (!count) return "Asked now and then";
  return `About ${short ? count : plural(count, "question")} a paper`;
};

/** Is a chapter one to begin with now, or are there others to learn first? */
export const canStart = ({ waitsFor = [] }) => waitsFor.length === 0;

/** The chapters that are left, the most marks first. Those that build on something new come after the ones that can start now. */
export const waysUp = (chapters) => {
  const left = chapters.filter((c) => !isFinished(c) && marksOf(c));
  return [...left.filter(canStart).sort((a, b) => b.perPaper - a.perPaper), ...left.filter((c) => !canStart(c)).sort((a, b) => a.place - b.place)];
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
