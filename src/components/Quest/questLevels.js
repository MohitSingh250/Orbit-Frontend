import { isGift, levelTitle, standing } from "../../utils/quests";
import { islandOf } from "./islandsMap";

/**
 * A quest as its page shows it: `levels` in one row with their state and problems, `sections` with the levels of one island each,
 * and `here`, the place of the level that is open, or of the last one when the quest is finished.
 */
export function readLevels(quest, progress) {
  const { levels: nodes, isDone, done, next } = standing(quest, progress);
  const known = new Map((quest.problems || []).map((problem) => [problem._id, problem]));
  const levels = nodes.map((node, i) => ({
    id: node.id, i, gift: isGift(node) ? node.type : null, title: levelTitle(node),
    state: isDone(node) ? "done" : node === next ? "open" : "locked",
    // The server may not send the titles.
    problems: (node.problemIds || []).map((id, n) => ({ title: `Problem ${n + 1}`, ...known.get(id), _id: id, solved: progress.solvedProblems.includes(id) })),
  }));
  let from = 0;
  const sections = quest.sections.map(({ id, title, nodes: { length } }, place) => {
    const own = levels.slice(from, from + length);
    from += length;
    return { id, title, first: from - length, levels: own, done: own.filter(({ state }) => state === "done").length, island: islandOf(quest.code, place, title) };
  }).filter((section) => section.levels.length);
  return { levels, sections, done, finished: !next, here: next ? nodes.indexOf(next) : levels.length - 1 };
}
export const isFinished = ({ levels, done }) => done === levels.length;

/** For a lamp and its row in the list: pointing at one of them shows the other. */
export const pointAt = (i, onNear) => ({
  onPointerEnter: (e) => e.pointerType === "mouse" && onNear(i),
  onPointerLeave: () => onNear(null),
  onFocus: (e) => e.currentTarget.matches(":focus-visible") && onNear(i),
  onBlur: () => onNear(null),
});
