import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { plural } from "../../utils/format";
import { isGift, levelTitle } from "../../utils/quests";
import { scatter } from "../../utils/stars";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";
import World from "./World";

const STARS = scatter(70);

/** One part of a quest: its name, a mark for each level (a diamond for a chest), and how many are done. */
function Region({ section, isDone, next, color }) {
  const done = section.nodes.filter(isDone).length;
  const finished = done === section.nodes.length;
  return (
    <li className="min-w-0">
      <p className="flex items-baseline justify-between gap-3 text-[13.5px]">
        <span className={`truncate ${done ? "font-medium text-ink" : "text-muted"}`}>{section.title}</span>
        <span className="shrink-0 text-[12.5px] text-faint tabular-nums"><span className="sr-only">done: </span>{finished ? <Check size={14} strokeWidth={3} className="inline text-success" aria-label="All" /> : <>{done} of {section.nodes.length}</>}</span>
      </p>
      <span aria-hidden="true" className="mt-2 flex items-center">
        {section.nodes.map((level, i) => {
          const reached = isDone(level);
          const own = isGift(level) ? "var(--gold)" : color;
          return (
            <span key={level.id} className={`flex items-center ${i ? "flex-1" : ""}`}>
              {i > 0 && <i className="h-px flex-1" style={{ backgroundColor: reached ? own : "var(--border-primary)" }} />}
              <i className={`shrink-0 w-[9px] h-[9px] border-[1.5px] ${isGift(level) ? "rotate-45 rounded-[1.5px]" : "rounded-full"}`} style={{ borderColor: level === next ? "var(--brand-orange)" : reached ? own : "var(--border-primary)", backgroundColor: reached ? own : undefined }} />
            </span>
          );
        })}
      </span>
    </li>
  );
}

/** The quest to go on with, across the page: its world of dots can be turned, and one click leads to the next level. */
export default function QuestNow({ row }) {
  const { quest, levels, isDone, done, next, share } = row;
  const { color, Icon } = subjectStyle(quest.category);
  const problems = levels.reduce((sum, level) => sum + level.problemIds.length, 0);

  return (
    <section aria-label={quest.title} className="quest-now card">
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
        {STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} fill="var(--text-tertiary)" opacity="0.35" />)}
      </svg>
      <World kind={worldOf(quest)} color={color} share={share} levels={levels.map((level) => ({ gift: isGift(level), done: isDone(level), next: level === next }))} className="quest-now-world" />
      <div key={quest._id} className="quest-now-words stagger">
        <h2 className="flex items-center gap-3 text-[27px] sm:text-[34px] leading-[1.1]"><Icon size={26} aria-hidden="true" className="shrink-0" style={{ color }} />{quest.title}</h2>
        {quest.description && <p className="mt-2.5 max-w-[48ch] text-muted text-pretty">{quest.description}</p>}
        <p className="mt-2 text-[13px] text-faint">{done ? `${done} of ${plural(levels.length, "level")} done` : plural(levels.length, "level")}, {plural(problems, "problem")}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link to={`/quest/${quest._id}`} className={`btn btn-lg shrink-0 ${next ? "btn-primary" : "btn-secondary"}`}>{next ? (done ? "Continue" : "Start the quest") : "Open the map"} <ArrowRight size={17} /></Link>
          <p className="min-w-0 text-[13px] leading-snug">{next ? <><span className="text-faint">{done ? "Next level" : "First level"}</span><br /><b className="text-[15px] font-semibold">{levelTitle(next)}</b></> : <span className="inline-flex items-center gap-1.5 font-semibold text-success"><Check size={15} strokeWidth={3} /> Finished</span>}</p>
        </div>
      </div>
      <ul className="quest-now-parts">{quest.sections.map((section) => <Region key={section.id} section={section} isDone={isDone} next={done > 0 ? next : null} color={color} />)}</ul>
    </section>
  );
}
