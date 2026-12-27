import { Link } from "react-router-dom";
import { ChevronDown, Layers, Lightbulb } from "lucide-react";
import Markdown from "../Markdown";
import Level from "../ui/Level";
import ProblemRating from "./ProblemRating";

const Fold = ({ Icon, title, count, children }) => (
  <details className="fold group">
    <summary>
      <Icon size={17} className="shrink-0 text-faint" /> {title}
      {count > 0 && <span className="text-[13px] font-normal text-faint tabular-nums">{count}</span>}
      <ChevronDown size={17} className="ml-auto shrink-0 text-faint transition-transform group-open:rotate-180" />
    </summary>
    <div className="animate-fade pb-4">{children}</div>
  </details>
);

/** What belongs to a question but is not needed to read it: hints and similar questions, each closed until a click, and the rating. */
export default function QuestionFoot({ problem, similar = [], onChange }) {
  const { hints = [] } = problem;
  return (
    <footer className="question-foot">
      {hints.map((hint, i) => <Fold key={i} Icon={Lightbulb} title={hints.length > 1 ? `Hint ${i + 1}` : "Hint"}><div className="pl-7 text-[15px]"><Markdown>{hint.text ?? hint}</Markdown></div></Fold>)}
      {similar.length > 0 && (
        <Fold Icon={Layers} title="Similar questions" count={similar.length}>
          <ul className="-mx-2">
            {similar.map((p) => (
              <li key={p._id}>
                <Link to={`/problems/${p._id}`} className="flex items-center gap-3 pl-9 pr-3 py-2.5 rounded-[10px] text-[15px] hover:bg-fill transition-colors">
                  <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span><Level problem={p} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </Fold>
      )}
      <div className="question-rating">
        <span className="text-[13px] text-faint">Is this a good question?</span>
        <ProblemRating problem={problem} onChange={onChange} />
      </div>
    </footer>
  );
}
