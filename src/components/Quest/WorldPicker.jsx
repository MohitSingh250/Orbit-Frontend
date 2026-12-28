import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";
import World from "./World";

/** All worlds as small globes in a row. `rows` holds { quest, done, share, text }. Arrow keys move between them. */
export default function WorldPicker({ rows, chosen, onChoose, panel }) {
  const [near, setNear] = useState(null);
  const strip = useRef(null);

  // On phones the row is wider than the screen: the chosen world stays in sight.
  useEffect(() => {
    const row = strip.current;
    const tab = row.querySelector('[aria-selected="true"]');
    if (tab && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [chosen]);

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = ([...e.currentTarget.children].indexOf(e.target) + step + rows.length) % rows.length;
    onChoose(rows[next].quest._id);
    e.currentTarget.children[next]?.focus({ preventScroll: true });
  };

  return (
    <div ref={strip} role="tablist" aria-label="Quests" onKeyDown={onKeyDown} className="world-picker no-scrollbar">
      {rows.map(({ quest, share, text }) => {
        const active = quest._id === chosen;
        return (
          <button
            key={quest._id} type="button" role="tab" aria-selected={active} aria-controls={panel} tabIndex={active ? 0 : -1} onClick={() => onChoose(quest._id)}
            onPointerEnter={() => setNear(quest._id)} onPointerLeave={() => setNear(null)} className="world-tab"
          >
            <World kind={worldOf(quest)} color={subjectStyle(quest.category).color} share={share} count={260} live={active || near === quest._id} className="w-[52px] h-[52px] shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block text-[13px] font-semibold text-balance">{quest.title}</span>
              <span className="mt-1 flex items-center gap-1 text-xs text-faint world-note">{share >= 1 && <Check size={12} strokeWidth={3} className="text-success" />}{share >= 1 ? "Finished" : text}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
