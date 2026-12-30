import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { lessMotion } from "../../utils/motion";
import { subjectStyle } from "../../utils/subjects";
import { tabKeys } from "../../utils/tabKeys";
import { worldOf } from "../../utils/worlds";
import World from "./World";

/** All quests in one row, each with its own small world. The chosen one is shown large. */
export default function QuestStrip({ rows, now, onChoose }) {
  const strip = useRef(null);
  const first = useRef(true);
  const active = rows.indexOf(now);

  // The row can be wider than the page.
  useEffect(() => {
    const { offsetLeft, offsetWidth } = strip.current.children[active];
    strip.current.scrollTo({ left: offsetLeft - (strip.current.clientWidth - offsetWidth) / 2, behavior: first.current || lessMotion() ? "auto" : "smooth" });
    first.current = false;
  }, [active]);

  return (
    <div ref={strip} role="tablist" aria-label="Quests" onKeyDown={tabKeys(rows.length, active, (i) => onChoose(rows[i]))} className="quest-strip no-scrollbar">
      {rows.map((row, i) => {
        const { quest, share, next } = row;
        const { color } = subjectStyle(quest.category);
        return (
          <button
            key={quest._id} type="button" role="tab" aria-selected={i === active} aria-controls="quest-stage" tabIndex={i === active ? 0 : -1} onClick={() => onChoose(row)}
            className="quest-tab" style={{ "--subject": color }}
          >
            <World kind={worldOf(quest)} color={color} share={share} count={300} className="quest-tab-world" />
            <b>{quest.title}</b>
            {!next && <Check size={14} strokeWidth={3.2} aria-label="Finished" className="absolute right-2.5 top-2.5 text-success" />}
            <i aria-hidden="true" style={{ width: `${share * 100}%` }} />
          </button>
        );
      })}
    </div>
  );
}
