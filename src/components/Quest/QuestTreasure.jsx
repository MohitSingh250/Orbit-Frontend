import { Star } from "lucide-react";
import { isGift } from "../../utils/quests";
import Count from "../ui/Count";

/** What the student has collected in all quests, beside an open chest, or a closed one before the first. */
export default function QuestTreasure({ rows }) {
  const stars = rows.reduce((sum, row) => sum + row.stars, 0);
  const all = rows.flatMap((row) => row.levels.map((level) => ({ done: row.isDone(level), gift: isGift(level) })));
  const count = (list) => [list.filter((level) => level.done).length, list.length];
  const facts = [
    ["Levels", ...count(all.filter((level) => !level.gift))],
    ["Chests", ...count(all.filter((level) => level.gift))],
    ["Quests", rows.filter((row) => !row.next).length, rows.length],
  ];
  return (
    <section aria-label="What you have collected" className="card h-full flex flex-col p-5">
      <div className="flex-1 flex items-center gap-5">
        <img src={`/space/quest-chest${stars ? "-open" : ""}.webp`} alt="" className="w-[88px] h-[112px] object-contain shrink-0" />
        <div>
          <p className="flex items-center gap-2.5 text-[40px] leading-none font-bold tracking-[-0.03em] tabular-nums"><Count value={stars} from={0} /> <Star size={26} aria-hidden="true" className="fill-current text-(--gold)" /></p>
          <h3 className="mt-2 text-[15px] font-medium tracking-normal">{stars === 1 ? "Star" : "Stars"} collected</h3>
          <p className="mt-0.5 text-[13px] text-faint text-pretty">Every chest on the way holds some.</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-3 border-t border-line-soft pt-4">
        {facts.map(([label, done, total]) => (
          <div key={label}><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-0.5 text-[17px] font-semibold tabular-nums">{done}<span className="text-sm font-normal text-faint"> / {total}</span></dd></div>
        ))}
      </dl>
    </section>
  );
}
