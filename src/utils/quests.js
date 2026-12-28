import { plural } from "./format";

export const NO_PROGRESS = { completedNodes: [], solvedProblems: [], activeNode: null, stars: 0, chestsOpened: [] };
export const isGift = ({ type }) => type !== "node";

const GIFTS = { chest: "Bonus chest", mystery: "Mystery" };
export const levelTitle = (level) => level.title || GIFTS[level.type] || "Level";

/** How far a student is in a quest. */
export function standing(quest, progress = NO_PROGRESS) {
  const levels = quest.sections.flatMap((section) => section.nodes);
  const isDone = ({ id }) => progress.completedNodes.includes(id);
  const done = levels.filter(isDone).length;
  const next = levels.find((level) => !isDone(level));
  return { levels, isDone, done, next, share: levels.length ? done / levels.length : 0, text: done ? `${done} of ${plural(levels.length, "level")}` : plural(levels.length, "level") };
}
