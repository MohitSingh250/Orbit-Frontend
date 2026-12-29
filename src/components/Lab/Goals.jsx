import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Lightbulb } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import useLabProgress from "../../hooks/useLabProgress";
import { tickGoal } from "../../utils/labProgress";
import { hasPremium } from "../../utils/premium";
import Markdown from "../Markdown";
import OrbitRing from "../ui/OrbitRing";
import { nextOf } from "./experiments";
import { HINTS } from "./hints";

const HOLD = 700; // A goal counts after this time, so running past it with a slider does not tick it

/** The goals of an experiment: [what to do, whether it is true now, what it means]. A goal that was reached stays ticked. */
export default function Goals({ id, goals }) {
  const premium = hasPremium(useContext(AuthContext).user);
  const done = useLabProgress().goals[id] || [];
  const [before] = useState(done.length); // Ticks from earlier do not celebrate again
  const [helped, setHelped] = useState([]);
  const now = goals.findIndex(([, reached], i) => reached && !done.includes(i));
  useEffect(() => {
    if (now < 0) return undefined;
    const timer = setTimeout(() => tickGoal(id, now), HOLD);
    return () => clearTimeout(timer);
  }, [id, now]);
  const all = done.length >= goals.length;
  const next = nextOf(id, premium);
  return (
    <section aria-label="Goals" className="card p-5">
      <h2 className="flex items-center justify-between text-base">
        Goals
        <span className="relative">
          <OrbitRing value={done.length / goals.length} size={38} stroke={3} color={all ? "var(--color-success)" : undefined} label={`${done.length} of ${goals.length} goals`}><span className="text-xs font-semibold">{done.length}/{goals.length}</span></OrbitRing>
          {all && before < goals.length && <span aria-hidden="true" className="lab-burst">{goals.concat(goals, goals, goals).map((_, i) => <i key={i} style={{ "--turn": `${i * 30}deg` }} />)}</span>}
        </span>
      </h2>
      <ol className="mt-2 space-y-3.5">
        {goals.map(([task, , meaning], i) => {
          const ticked = done.includes(i);
          const hint = !ticked && HINTS[id]?.[i];
          return (
            <li key={task} className="flex gap-3">
              <span data-done={ticked || undefined} data-near={i === now || undefined} className="lab-tick">{ticked ? <Check size={13} strokeWidth={3.2} aria-label="Reached" /> : i + 1}</span>
              <div className="min-w-0 text-[15px] leading-snug" role="status">
                <span className={ticked ? "text-muted" : "font-medium"}>{task}</span>
                {ticked && <span className="lab-meaning"><Markdown inline>{meaning}</Markdown></span>}
                {hint && (helped.includes(i)
                  ? <span className="lab-meaning text-sm text-muted"><Markdown inline>{hint}</Markdown></span>
                  : <button type="button" onClick={() => setHelped([...helped, i])} className="lab-hint"><Lightbulb size={13} /> Hint</button>)}
              </div>
            </li>
          );
        })}
      </ol>
      {all && <Link to={`/lab/${next.id}`} className="btn btn-secondary w-full mt-4">Next: {next.name} <ArrowRight size={15} /></Link>}
    </section>
  );
}
