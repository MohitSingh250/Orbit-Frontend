import { Link } from "react-router-dom";
import { ArrowRight, Shuffle, Undo2 } from "lucide-react";

const ROW = "w-full flex items-center gap-2 min-h-8 text-[16px] font-semibold hover:text-brand-text transition-colors";

/** The way to the same question with other numbers, once it was tried, and back to the original. `plan` is the study plan it was opened from. */
export default function NewNumbers({ problem, plan }) {
  const { _id, variant, nextNumbers, solved, attempted, retired } = problem;
  const pathTo = (numbers) => `/problems/${_id}?${new URLSearchParams({ ...(plan && { studyPlanId: plan }), ...(numbers && { numbers }) })}`;
  const offered = nextNumbers && !retired && (solved || attempted);
  if (!offered && !variant) return null;
  return (
    <div className="answer-part">
      {offered && (
        <>
          <Link to={pathTo(nextNumbers)} className={ROW}><Shuffle size={16} className="shrink-0" /> {variant ? "Try other numbers" : "Same question, new numbers"} <ArrowRight size={17} className="ml-auto shrink-0 text-faint" /></Link>
          <p className="mt-0.5 pl-6 text-[13px] text-faint">The method stays, the answer changes.</p>
        </>
      )}
      {variant && <Link to={pathTo()} className={`btn btn-ghost btn-sm ${offered ? "mt-2 ml-3" : "-ml-3"}`}><Undo2 size={14} /> The original question</Link>}
    </div>
  );
}
