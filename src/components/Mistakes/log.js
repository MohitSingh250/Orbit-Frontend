import { CircleDashed, Layers } from "lucide-react";
import { REASON_LIST } from "../../utils/mistakes";

export const idOf = (item) => item.problem._id;
export const reasonOf = (item) => item.reason || "none";

/** The end of the sentence in the middle of the ring: "20 of 75 marks lost ...". */
const BECAUSE = {
  concept: "because you did not know the concept", formula: "because you forgot the formula", calculation: "because of calculation mistakes",
  misread: "because you misread the question", guess: "because you guessed", time: "because you ran out of time",
};

/** Every line of the list: the six reasons, the questions without one, and all together. */
export const LINES = Object.fromEntries([
  ...REASON_LIST.map((reason) => ({ ...reason, because: BECAUSE[reason.id] })),
  { id: "none", Icon: CircleDashed, label: "No reason yet", short: "No reason", because: "without a reason yet", tip: "Say for each one what went wrong. Then you see which reason costs you the most." },
  { id: "all", Icon: Layers, label: "All mistakes", short: "All", tip: "Every question you got wrong, the last one first." },
].map((line) => [line.id, line]));

/** How many of the items there are of every kind, the most first. Items without a kind do not count. */
export function countBy(items, keyOf) {
  const counts = new Map();
  for (const item of items) if (keyOf(item)) counts.set(keyOf(item), (counts.get(keyOf(item)) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/**
 * What every reason costs: { inMarks, total, of: id -> { marks, questions, value } }. Marks are lost in contests.
 * Without them the questions are counted.
 */
export function costs({ items, contests }) {
  const inMarks = contests?.total > 0;
  const questions = new Map(countBy(items, reasonOf));
  const of = Object.fromEntries(Object.keys(LINES).map((id) => {
    const cost = id === "all" ? { marks: contests?.total || 0, questions: items.length } : { marks: contests?.byReason?.[id] || 0, questions: questions.get(id) || 0 };
    return [id, { ...cost, value: inMarks ? cost.marks : cost.questions }];
  }));
  return { inMarks, total: of.all.value, of };
}

/**
 * The reasons in the order of the list, the most expensive one first, and `start`: the line to begin with.
 * As long as most questions have no reason, the others say little, so sorting comes first.
 */
export function rank({ of }) {
  const reasons = REASON_LIST.map((r) => r.id).sort((a, b) => of[b].value - of[a].value || of[b].questions - of[a].questions);
  const open = of.none.questions;
  const sortFirst = open > of.all.questions - open || (open > 0 && !of[reasons[0]].value);
  const start = sortFirst ? "none" : of[reasons[0]].questions ? reasons[0] : reasons.find((id) => of[id].questions) || null;
  const order = sortFirst ? ["none", ...reasons] : of.none.questions || of.none.marks ? [...reasons, "none"] : reasons;
  return { order, start };
}

const [MOST, FEWEST] = [80, 44]; // Stones and empty places that look good on the ring
const UNITS = [1, 2, 3, 4, 5, 10, 20, 25, 50, 100];

/**
 * How many stones every reason gets: { unit, about, parts: [{ id, stones, slots }] }. A stone is as many marks (or questions) as `unit` says,
 * more or less when `about` is set. A small reason has empty places beside its stones.
 */
export function stonesOf(order, of) {
  const values = order.map((id) => of[id].value);
  const total = values.reduce((sum, v) => sum + v, 0);
  const fits = UNITS.filter((unit) => total / unit <= MOST);
  const exact = fits.find((unit) => values.every((v) => v % unit === 0) && (unit === 1 || total / unit > 24));
  const unit = exact ?? fits[0] ?? Math.ceil(total / MOST);
  // The parts left over by rounding go to those that lost the most by it, so the sum stays the same while questions are sorted.
  const stones = values.map((v) => (v ? Math.max(1, Math.floor(v / unit)) : 0));
  const byRest = values.map((v, i) => [v / unit - stones[i], i]).sort((a, b) => b[0] - a[0]);
  let left = Math.round(total / unit) - stones.reduce((sum, n) => sum + n, 0);
  for (const [rest, i] of byRest) if (left > 0 && rest > 0) { stones[i] += 1; left -= 1; }
  let least = 3;
  const places = () => stones.reduce((sum, n) => sum + Math.max(n, least), 0);
  while (places() < FEWEST) least += 1;
  return { unit, about: exact === undefined, parts: order.map((id, i) => ({ id, stones: stones[i], slots: Math.max(stones[i], least) })) };
}
