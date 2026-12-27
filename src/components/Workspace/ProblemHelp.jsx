import { useState } from "react";
import { ChevronRight, Eye, Lightbulb } from "lucide-react";
import Explanation from "../Explanation";
import Markdown from "../Markdown";
import { solutionOpen } from "../../utils/options";

// "B. 24 km/h", or every right option of a question with several.
const answerText = ({ options = [], correctAnswer }) => {
  const right = String(correctAnswer).toLowerCase().split(",").map((id) => id.trim());
  const chosen = options.filter((o) => right.includes(String(o.id).toLowerCase()));
  if (chosen.length > 1) return chosen.map((o) => o.id).join(", ");
  return chosen.length ? `${chosen[0].id}. ${chosen[0].text}` : String(correctAnswer);
};

/** Everything that helps with a question: hints, and the solution once it is open. */
export default function ProblemHelp({ problem, onReveal, onChange }) {
  const [shown, setShown] = useState(0); // Hints open one at a time, so a student never sees more than they asked for
  const { hints = [], solved, revealed, retired } = problem;
  const hasAnswer = problem.correctAnswer !== undefined && problem.correctAnswer !== null && problem.correctAnswer !== "";

  return (
    <>
      {shown > 0 && (
        <ol aria-label="Hints" className="mt-5 space-y-2">
          {hints.slice(0, shown).map((hint, index) => (
            <li key={index} className="animate-pop flex gap-3 px-4 py-3.5 rounded-xl bg-fill">
              <Lightbulb size={18} aria-hidden="true" className="mt-1 shrink-0 text-brand-text" />
              <div className="min-w-0 flex-1"><Markdown className="text-[15px]">{hint.text ?? hint}</Markdown></div>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-3 -mx-3 flex flex-wrap items-center gap-1 empty:hidden">
        {shown < hints.length && (
          <button type="button" onClick={() => setShown(shown + 1)} className="btn btn-ghost btn-sm"><Lightbulb size={15} /> {hints.length === 1 ? "Show a hint" : `Show hint ${shown + 1} of ${hints.length}`}</button>
        )}
        {problem.attempted && !solved && !revealed && !retired && (
          <button type="button" onClick={onReveal} className="btn btn-ghost btn-sm"><Eye size={15} /> Show answer and solution</button>
        )}
      </div>

      {(problem.solution || hasAnswer) && (
        <details open={solutionOpen(problem)} onToggle={(e) => onChange({ solutionOpen: e.currentTarget.open })} className="group mt-4 rounded-xl border border-line first:mt-0">
          <summary className="flex items-center gap-2 px-4 py-3.5 text-sm font-semibold list-none [&::-webkit-details-marker]:hidden">
            Answer and solution <ChevronRight size={16} className="ml-auto text-faint transition-transform group-open:rotate-90" />
          </summary>
          <div className="px-4 pb-4 space-y-3 text-[15px]">
            {hasAnswer && <p>Answer: <b className="font-semibold"><Markdown inline>{answerText(problem)}</Markdown></b></p>}
            <Explanation {...problem}><p className="text-muted">There is no written solution yet. See the Solutions tab for methods from other students.</p></Explanation>
          </div>
        </details>
      )}
    </>
  );
}
