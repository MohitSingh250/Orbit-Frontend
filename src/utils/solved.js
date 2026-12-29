import { istDay } from "./day";

const LEVELS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];

/** The three levels of a profile: { id, name, solved, all, share }, easy first. */
export const solvedLevels = (data) => LEVELS.map(([id, name]) => {
  const [solved, all] = [data[`${id}Solved`] || 0, data[`total${name}`] || 0];
  return { id, name, solved, all, share: Math.min(1, solved / (all || 1)) };
});

/** The subjects of a profile, the one with the most right answers first. `percentile` is how the student stands in contests. */
export const solvedSubjects = ({ subjectStats, contestSubjects = [] }) =>
  Object.entries(subjectStats || {})
    .sort(([, a], [, b]) => b.correct - a.correct)
    .map(([name, { correct, attempts }]) => ({ name, correct, attempts, share: correct / (attempts || 1), percentile: contestSubjects.find((s) => s.subject === name)?.percentile }));

/** A share as it is drawn: even the first solved problem can be seen. */
export const seen = (share, least = 0.012) => (share > 0 ? Math.max(least, share) : 0);

/** For a closed path: only this share of it is drawn, from its first point on. */
export const partOf = (share) => ({ pathLength: 100, strokeDasharray: share < 1 ? `${share * 100} 200` : undefined });

/** For a way that is partly hidden: how far the light has come on it. `parts` are the pieces that can be seen, each as [from, to]; it skips the others. */
export const along = (parts, share) => {
  if (share >= 1) return 1;
  let left = share * parts.reduce((sum, [from, to]) => sum + to - from, 0);
  for (const [from, to] of parts) {
    if (left <= to - from) return from + left;
    left -= to - from;
  }
  return 1;
};

/** One of the pictures in public/planets. */
export const planet = (name) => `/planets/${name}.webp`;

/** Today in India as a number: 0 is Sunday. */
export const weekday = () => new Date(istDay()).getUTCDay();
