import { ChevronDown, Eye } from "lucide-react";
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

/** The way to the solution, and the solution once it is open. */
export default function ProblemHelp({ problem, onReveal, onChange }) {
  const { solved, revealed, retired, attempted, solution, correctAnswer } = problem;
  const hasAnswer = correctAnswer !== undefined && correctAnswer !== null && correctAnswer !== "";

  if (!solution && !hasAnswer) {
    if (!attempted || solved || revealed || retired) return null;
    return <div className="answer-part"><button type="button" onClick={onReveal} className="btn btn-ghost btn-sm -ml-3"><Eye size={15} /> Show answer and solution</button></div>;
  }
  return (
    <details open={solutionOpen(problem)} onToggle={(e) => onChange({ solutionOpen: e.currentTarget.open })} className="answer-part group">
      <summary className="flex items-center gap-2 min-h-8 text-[16px] font-semibold list-none [&::-webkit-details-marker]:hidden">
        Answer and solution <ChevronDown size={17} className="ml-auto text-faint transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-4 text-[15px]">
        {hasAnswer && <p>Answer: <b className="font-semibold"><Markdown inline>{answerText(problem)}</Markdown></b></p>}
        <Explanation {...problem}><p className="text-muted">There is no written solution yet. See the Solutions tab for methods from other students.</p></Explanation>
      </div>
    </details>
  );
}
