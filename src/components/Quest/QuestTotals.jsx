import { Star } from "lucide-react";
import { isGift } from "../../utils/quests";
import Count from "../ui/Count";

/** What the student has collected in all quests, in one line. */
export default function QuestTotals({ rows }) {
  const stars = rows.reduce((sum, row) => sum + row.stars, 0);
  const all = rows.flatMap((row) => row.levels.map((level) => ({ done: row.isDone(level), gift: isGift(level) })));
  const count = (list) => [list.filter((level) => level.done).length, list.length];
  const facts = [
    ["levels", ...count(all.filter((level) => !level.gift))],
    ["chests", ...count(all.filter((level) => level.gift))],
    ["quests", rows.filter((row) => !row.next).length, rows.length],
  ];
  return (
    <ul aria-label="What you have collected" className="quest-totals">
      <li><Star size={15} aria-hidden="true" className="fill-current text-(--gold)" /> <b><Count value={stars} /></b> {stars === 1 ? "star" : "stars"}</li>
      {facts.map(([name, done, total]) => <li key={name} data-fact={name}><b>{done}</b> of {total} {name}</li>)}
    </ul>
  );
}
