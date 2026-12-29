import { plural } from "./format";

// The levels of a contest rating, weakest first. Everybody starts at 1500. The server has the same list in config/ratingLevels.js.
export const LEVELS = [
  { id: "aspirant", name: "Aspirant", from: 0, color: "var(--text-tertiary)" },
  { id: "challenger", name: "Challenger", from: 1200, color: "var(--color-easy)" },
  { id: "achiever", name: "Achiever", from: 1400, color: "var(--accent-blue)" },
  { id: "scholar", name: "Scholar", from: 1600, color: "var(--accent-purple)" },
  { id: "topper", name: "Topper", from: 1800, color: "var(--gold)" },
  { id: "legend", name: "Legend", from: 2100, color: "var(--brand-orange)" },
];
const FLOOR = 900; // Where the bar of the first level starts: almost nobody is below
export const SETTLED = 4; // contests; before that a rating still moves a lot

export const points = (rating) => Math.round(rating).toLocaleString("en-IN");
export const levelOf = (rating) => LEVELS.findLast((level) => rating >= level.from) || LEVELS[0];
export const nextLevel = (rating) => LEVELS.find((level) => rating < level.from) || null;
export const article = (word) => `${/^[AEIOU]/.test(word) ? "an" : "a"} ${word}`;

/** How far a rating is on the way through its level, from 0 to 1. */
export const wayThrough = (rating, level = levelOf(rating)) => {
  const from = Math.max(FLOOR, level.from);
  const to = LEVELS[LEVELS.indexOf(level) + 1]?.from ?? from;
  return to === from ? 1 : Math.min(1, Math.max(0, (rating - from) / (to - from)));
};
export const toNext = (rating) => {
  const next = nextLevel(rating);
  return next ? `${plural(next.from - rating, "point")} to ${next.name}` : "The highest level";
};

/** The rating change of one contest in a list from the server. Contests from before changes were saved are compared with the one before. */
export const changeOf = (history, i) => history[i].change ?? (i > 0 ? history[i].rating - history[i - 1].rating : null);

const RANGE = 250; // how far away the next level may be to be drawn
/** What the flight path shows: the values, how high the picture goes, and the lines in it. */
export const ratingChart = (history) => {
  const values = history.map((h) => h.rating);
  const [least, most] = [Math.min(...values), Math.max(...values)];
  const above = nextLevel(most);
  const low = Math.max(0, least - 40);
  const high = above && above.from - most < RANGE ? above.from + 25 : most + 50;
  return { values, low, high, lines: LEVELS.filter((l) => l.from > low && l.from < high).map((l) => ({ value: l.from, label: `${l.name} ${points(l.from)}`, color: l.color })) };
};
export const percentileChart = (history) => ({
  values: history.map((h) => h.percentile), low: 0, high: 104, lines: [50, 90].map((value) => ({ value, label: `${value}th`, color: "var(--text-tertiary)" })),
});
