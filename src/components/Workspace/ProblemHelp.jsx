import { ChevronDown, Eye, Lock } from "lucide-react";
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

const ROW = "w-full flex items-center gap-2 min-h-8 text-[16px] font-semibold";

/** The answer and the solution. They are locked until the first try, and open only when the student asks for them or was right. */
export default function ProblemHelp({ problem, onReveal, onChange }) {
  const { solved, revealed, retired, attempted, solution, correctAnswer } = problem;
  const hasAnswer = correctAnswer !== undefined && correctAnswer !== null && correctAnswer !== "";

  if (!attempted && !solved && !revealed && !retired) {
    return (
      <div className="answer-part">
        <p className={`${ROW} text-faint`}><Lock size={16} className="shrink-0" /> Answer and solution</p>
        <p className="mt-0.5 pl-6 text-[13px] text-faint">Opens after your first try.</p>
      </div>
    );
  }
  if (!solution && !hasAnswer) {
    return <div className="answer-part"><button type="button" onClick={onReveal} className={`${ROW} hover:text-brand-text transition-colors`}>Show answer and solution <Eye size={17} className="ml-auto shrink-0 text-faint" /></button></div>;
  }
  return (
    <details open={solutionOpen(problem)} onToggle={(e) => onChange({ solutionOpen: e.currentTarget.open })} className="answer-part group">
      <summary className={`${ROW} hover:text-brand-text transition-colors list-none [&::-webkit-details-marker]:hidden`}>
        Answer and solution <ChevronDown size={17} className="ml-auto text-faint transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-3 space-y-4 text-[15px]">
        {hasAnswer && <p>Answer: <b className="font-semibold"><Markdown inline>{answerText(problem)}</Markdown></b></p>}
        <Explanation {...problem}><p className="text-muted">There is no written solution yet. See the Solutions tab for methods from other students.</p></Explanation>
      </div>
    </details>
  );
}
