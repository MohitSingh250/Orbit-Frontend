import { Link } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import { scatter } from "../../utils/stars";
import { subjectStyle } from "../../utils/subjects";
import { islandOf } from "./islandsMap";

const STARS = scatter(34);

/** One quest with the island the student has arrived at. Under it one line for each island, filled as far as it is solved. */
export default function QuestCard({ row }) {
  const { quest, isDone, done, next, stars, text } = row;
  const { color, Icon } = subjectStyle(quest.category);
  const at = next ? quest.sections.findIndex((section) => section.nodes.includes(next)) : quest.sections.length - 1;
  const island = islandOf(quest.code, at, quest.sections[at].title);

  return (
    <Link to={`/quest/${quest._id}`} className="quest-card card card-link group" style={{ "--subject": color }}>
      <span className="quest-card-sky" aria-hidden="true">
        <svg className="absolute inset-0 w-full h-full">{STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} fill="var(--text-tertiary)" opacity="0.5" />)}</svg>
        <img src={island.src} alt="" width="1000" height={island.h} loading="lazy" />
      </span>
      <span className="relative flex-1 flex flex-col p-4 sm:p-5 !pt-0">
        <span className="flex items-center gap-2.5">
          <Icon size={18} aria-hidden="true" className="shrink-0" style={{ color }} />
          <h3 className="flex-1 min-w-0 truncate text-[17px] leading-snug">{quest.title}</h3>
          <ArrowRight size={17} aria-hidden="true" className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
        </span>
        {quest.description && <span className="mt-1 mb-3.5 text-sm text-muted line-clamp-2 text-pretty">{quest.description}</span>}
        <span className="mt-auto flex gap-1" aria-hidden="true">
          {quest.sections.map((section) => (
            <span key={section.id} className="flex-1 h-[5px] rounded-full bg-fill-hover overflow-hidden"><i className="block h-full rounded-full" style={{ width: `${(section.nodes.filter(isDone).length / section.nodes.length) * 100}%`, backgroundColor: color }} /></span>
          ))}
        </span>
        <span className="mt-2.5 flex items-center justify-between gap-3 text-[13px] text-muted">
          <span className="truncate">{!next ? <span className="inline-flex items-center gap-1.5 font-semibold text-success"><Check size={14} strokeWidth={3} /> Finished</span> : done ? <>{text}, now at {quest.sections[at].title}</> : text}</span>
          {stars > 0 && <span className="shrink-0 inline-flex items-center gap-1 tabular-nums"><Star size={13} aria-hidden="true" className="fill-current text-(--gold)" /> {stars}<span className="sr-only"> stars</span></span>}
        </span>
      </span>
    </Link>
  );
}
