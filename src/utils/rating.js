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
export const START = 1500;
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

/**
 * How a student stands with each of the six levels: [{ level, state, contest, left, share }]. The state is "now", "won", "next" or "far".
 * A medal is won with the first contest that reaches its rating (`contest`), and stays when the rating falls. `left` is how many points are missing,
 * `share` how much of the way from the medal before is done.
 */
export const levelRecord = (history = [], rating) => {
  if (!history.length) return LEVELS.map((level) => ({ level, state: "far", left: level.from, share: 0 }));
  const [now, highest] = [levelOf(rating), Math.max(rating, ...history.map((h) => h.rating))];
  return LEVELS.map((level, i) => {
    const contest = history.find((h) => h.rating >= level.from);
    const won = highest >= level.from;
    const state = level === now ? "now" : won ? "won" : highest >= LEVELS[i - 1].from ? "next" : "far";
    return { level, contest, state, left: Math.max(0, level.from - rating), share: won ? 1 : state === "next" ? wayThrough(rating, LEVELS[i - 1]) : 0 };
  });
};
/** How many students are in each level, from groups of 100 points: { scholar: 14 }. */
export const studentsPerLevel = (buckets = []) => buckets.reduce((all, { from, count }) => ({ ...all, [levelOf(from).id]: (all[levelOf(from).id] || 0) + count }), {});
/** "1,600 to 1,799", "below 1,200" or "from 2,100". */
export const rangeOf = (level) => {
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  return !level.from ? `below ${points(next.from)}` : next ? `${points(level.from)} to ${points(next.from - 1)}` : `from ${points(level.from)}`;
};

const RANGE = 250;
const stepFor = (range, most) => [50, 100, 200, 250, 500].find((step) => range / step <= most) || 1000;

/**
 * What the rating chart shows: the values, their range, the marks of the axis and the levels in this range. `lines` is about how many marks there may be,
 * `near` how far away the next level may be to be drawn.
 */
export const ratingChart = (history, lines = 6, near = RANGE) => {
  const values = history.map((h) => h.rating);
  const [least, most] = [Math.min(...values), Math.max(...values)];
  const above = nextLevel(most);
  const top = above && above.from - most < near ? above.from + 40 : most + 60;
  const step = stepFor(top - least + 80, lines);
  const low = Math.max(0, Math.floor((least - 50) / step) * step);
  const high = Math.max(low + 200, top);
  const ticks = [];
  for (let value = low; value <= high; value += step) ticks.push(value);
  const bands = LEVELS.map((level, i) => ({ ...level, to: LEVELS[i + 1]?.from ?? Infinity })).filter((l) => l.to > low && l.from < high);
  return { values, low, high, ticks, bands };
};
export const percentileChart = (history) => ({ values: history.map((h) => h.percentile), low: 0, high: 100, ticks: [0, 25, 50, 75, 100], bands: [], unit: "%" });
