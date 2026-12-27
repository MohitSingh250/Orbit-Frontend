import { Link } from "react-router-dom";
import { levelName } from "../../utils/levels";
import ProblemRating from "./ProblemRating";

/** One thin line under a question: similar problems and the rating. */
export default function QuestionFoot({ problem, similar = [], onChange }) {
  return (
    <footer>
      <div className="workspace-text pt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line-soft">
        {similar.length > 0 && (
          <nav aria-label="Similar problems" className="flex items-center gap-3 min-w-0 basis-full sm:basis-0 sm:flex-1">
            <h2 className="shrink-0 text-[13px] font-medium text-faint tracking-normal">Similar</h2>
            <div className="chip-row no-scrollbar flex gap-2 min-w-0 overflow-x-auto">
              {similar.map((p) => <Link key={p._id} to={`/problems/${p._id}`} title={[p.title, levelName(p.level)].filter(Boolean).join(", ")} className="chip shrink-0">{p.title}</Link>)}
            </div>
          </nav>
        )}
        <ProblemRating problem={problem} onChange={onChange} />
      </div>
    </footer>
  );
}
