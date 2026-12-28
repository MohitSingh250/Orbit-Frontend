import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import { plural } from "../../utils/format";
import { isGift, levelTitle } from "../../utils/quests";
import { scatter } from "../../utils/stars";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";
import World from "./World";

const STARS = scatter(60);

/** One part of a quest: its name, a mark for each level (a diamond for a chest), and how many are done. */
function Region({ section, isDone, next, color }) {
  const done = section.nodes.filter(isDone).length;
  return (
    <li className="flex items-center gap-3 text-[13px]">
      <span className={`w-[124px] sm:w-[136px] shrink-0 truncate ${done === section.nodes.length ? "text-ink font-medium" : "text-muted"}`}>{section.title}</span>
      <span aria-hidden="true" className="flex-1 max-w-[190px] flex items-center">
        {section.nodes.map((level, i) => {
          const reached = isDone(level);
          const shape = isGift(level) ? "w-[9px] h-[9px] rotate-45 rounded-[1.5px]" : "w-[9px] h-[9px] rounded-full";
          return (
            <span key={level.id} className={`flex items-center ${i ? "flex-1" : ""}`}>
              {i > 0 && <i className="h-px flex-1 bg-line" />}
              <i className={`shrink-0 border-[1.5px] ${shape}`} style={{ borderColor: level === next ? "var(--brand-orange)" : reached ? (isGift(level) ? "var(--gold)" : color) : "var(--border-primary)", backgroundColor: reached ? (isGift(level) ? "var(--gold)" : color) : undefined }} />
            </span>
          );
        })}
      </span>
      <span className="ml-auto shrink-0 text-faint tabular-nums"><span className="sr-only">done: </span>{done} of {section.nodes.length}</span>
    </li>
  );
}

/** The chosen quest: what it is about and how far the student is, beside its world. A swipe goes to the next one. */
export default function WorldStage({ id, row, onStep }) {
  const start = useRef(null);
  const { quest, levels, isDone, done, next, share, stars } = row;
  const { color, Icon } = subjectStyle(quest.category);
  const problems = levels.reduce((sum, level) => sum + level.problemIds.length, 0);

  const onPointerUp = (e) => {
    const way = start.current === null ? 0 : e.clientX - start.current;
    start.current = null;
    if (Math.abs(way) > 44) onStep(way < 0 ? 1 : -1);
  };

  return (
    <div
      id={id} role="tabpanel" aria-label={quest.title} className="world-stage touch-pan-y"
      onPointerDown={(e) => { start.current = e.pointerType === "mouse" ? null : e.clientX; }} onPointerUp={onPointerUp} onPointerCancel={() => { start.current = null; }}
    >
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
        {STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} fill="var(--text-tertiary)" opacity="0.35" />)}
      </svg>
      <World kind={worldOf(quest)} color={color} share={share} levels={levels.map((level) => ({ gift: isGift(level), done: isDone(level), next: level === next }))} className="world-canvas" />

      <div key={quest._id} className="world-words stagger">
        <h2 className="flex items-center gap-3 text-[26px] sm:text-[32px] leading-[1.1]"><Icon size={24} aria-hidden="true" className="shrink-0" style={{ color }} />{quest.title}</h2>
        {quest.description && <p className="mt-2.5 max-w-[42ch] text-muted text-pretty">{quest.description}</p>}
        <p className="world-facts flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-faint">
          <span>{plural(levels.length, "level")}</span><span>{plural(problems, "problem")}</span>
          {stars > 0 && <span className="inline-flex items-center gap-1"><Star size={12} className="fill-current text-(--gold)" /> {plural(stars, "star")}</span>}
        </p>
        <ul className="world-regions space-y-2.5 w-full max-w-[430px]">{quest.sections.map((section) => <Region key={section.id} section={section} isDone={isDone} next={done > 0 ? next : null} color={color} />)}</ul>
        <div className="mt-5 flex items-center gap-4">
          <Link to={`/quest/${quest._id}`} className={`btn min-h-[44px] !px-5 shrink-0 ${next ? "btn-primary" : "btn-secondary"}`}>{next ? (done ? "Continue" : "Start the quest") : "Open the map"} <ArrowRight size={16} /></Link>
          <p className="min-w-0 flex-1 text-[13px] leading-snug text-muted">{next ? <><span className="text-faint">{done ? "Next" : "First"}</span><br /><b className="font-semibold text-ink">{levelTitle(next)}</b></> : <span className="inline-flex items-center gap-1.5 font-semibold text-success"><Check size={15} strokeWidth={3} /> Finished</span>}</p>
        </div>
      </div>
    </div>
  );
}
