import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { plural } from "../../utils/format";
import { isGift, levelTitle } from "../../utils/quests";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";
import { islandOf } from "./islandsMap";
import World from "./World";

const SUBJECT = { physics: "Physics", chemistry: "Chemistry", maths: "Maths" };
const DRAG = 6; // From this many pixels on the mouse has turned the world and does not open it

/** The large world. The mouse turns it, and a click opens its islands. */
function Globe({ row, to }) {
  const { quest, levels, isDone, next, share } = row;
  const from = useRef(null);
  const onClick = (e) => {
    const [x, y] = from.current || [e.clientX, e.clientY];
    if (Math.hypot(e.clientX - x, e.clientY - y) > DRAG) e.preventDefault();
  };
  return (
    // The button beside it leads to the same page, so this one is left out for the keyboard and for screen readers.
    <Link to={to} tabIndex={-1} aria-hidden="true" draggable="false" onPointerDown={(e) => { from.current = [e.clientX, e.clientY]; }} onClick={onClick} className="quest-stage-world">
      <World kind={worldOf(quest)} color={subjectStyle(quest.category).color} share={share} count={1300} levels={levels.map((level) => ({ gift: isGift(level), done: isDone(level), next: level === next }))} className="w-full h-full" />
    </Link>
  );
}

/** One island of the quest, as a small picture that leads to its next level. */
function Island({ quest, section, place, isDone, next, started }) {
  const { nodes, title } = section;
  const done = nodes.filter(isDone).length;
  const { src, h } = islandOf(quest.code, place, title);
  const level = nodes.find((node) => !isDone(node)) || nodes[0];
  return (
    <li>
      <Link to={`/quest/${quest._id}${level ? `?level=${level.id}` : ""}`} data-far={(started && !done && !nodes.includes(next)) || undefined} className="quest-island">
        <img src={src} alt="" width="1000" height={h} draggable="false" />
        <span>{title}</span>
        {started && <span className="sr-only">, {done} of {nodes.length} done</span>}
        <i aria-hidden="true"><i style={{ width: `${nodes.length ? (done / nodes.length) * 100 : 0}%` }} /></i>
      </Link>
    </li>
  );
}

/** The chosen quest over the whole page: its world of dots, what it is about, its islands and the way into them. */
export default function QuestStage({ row }) {
  const { quest, levels, isDone, done, next } = row;
  const { Icon } = subjectStyle(quest.category);
  const problems = levels.reduce((sum, level) => sum + level.problemIds.length, 0);
  const to = `/quest/${quest._id}`;
  return (
    <section role="tabpanel" id="quest-stage" aria-label={quest.title} className="quest-stage">
      <Globe row={row} to={to} />
      <div key={quest._id} className="quest-stage-words stagger">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
          <span className="inline-flex items-center gap-2 font-semibold text-(--quest)"><Icon size={18} aria-hidden="true" />{SUBJECT[quest.category] || "All three subjects"}</span>
          <span className="text-sm text-muted">{done ? `${done} of ${plural(levels.length, "level")}` : plural(levels.length, "level")}, {plural(problems, "problem")}</span>
        </p>
        <h2 className="quest-stage-title">{quest.title}</h2>
        {quest.description && <p className="mt-3.5 max-w-[42ch] text-[16px] leading-relaxed text-muted text-pretty">{quest.description}</p>}
        <ul aria-label="Islands" className="quest-islands">
          {quest.sections.map((section, i) => <Island key={section.id} quest={quest} section={section} place={i} isDone={isDone} next={next} started={done > 0} />)}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link to={to} className="btn btn-lg btn-primary shrink-0">Open the islands <ArrowRight size={17} /></Link>
          <p className="min-w-0 text-[13px] leading-snug">
            {next ? <><span className="text-faint">{done ? "Next level" : "First level"}</span><br /><b className="text-[15px] font-semibold">{levelTitle(next)}</b></> : <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-success"><Check size={16} strokeWidth={3} aria-hidden="true" /> Finished</span>}
          </p>
        </div>
      </div>
    </section>
  );
}
