import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import Level from "../ui/Level";
import { subjectName, subjectStyle } from "../../utils/subjects";
import QuestionSpread from "./QuestionSpread";

const SHOWN = 10;
const MINE = { right: [Check, "You got it right", "text-success"], wrong: [X, "You got it wrong", "text-danger"], empty: [Minus, "You did not answer it", "text-faint"] };

/** The questions of a finished contest: a picture of how hard they were, then the list. A subject can be picked for both. */
export default function ContestQuestions({ problems }) {
  const [subject, setSubject] = useState(null);
  const [all, setAll] = useState(false);
  const questions = useMemo(() => problems.map((q, i) => ({ ...q, number: i + 1 })), [problems]);
  const known = useMemo(() => questions.filter((q) => Number.isFinite(q.accuracy)), [questions]);
  const subjects = [...new Set(questions.map((q) => q.subject))].filter(Boolean);
  const shown = questions.filter((q) => !subject || q.subject === subject);
  const marked = questions.some((q) => q.mine);

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg">Questions</h2>
        {subjects.length > 1 && (
          <div role="group" aria-label="Subject" className="flex flex-wrap gap-1.5">
            {[null, ...subjects].map((name) => {
              const { Icon, color } = subjectStyle(name || "");
              return <button key={name || "all"} type="button" onClick={() => setSubject(name)} aria-pressed={subject === name} className="chip">{name ? <><Icon size={14} style={subject === name ? undefined : { color }} className="max-sm:hidden" /> {subjectName(name)}</> : "All"}</button>;
            })}
          </div>
        )}
      </div>
      {known.length > 3 && <QuestionSpread questions={known} subject={subject} />}
      <ul className={known.length > 3 ? "mt-4 border-t border-line-soft" : ""}>
        {(all ? shown : shown.slice(0, SHOWN)).map((q) => {
          const { Icon, color } = subjectStyle(q.subject);
          const [Mine, said, tone] = MINE[q.mine] || [];
          return (
            <li key={q._id} className="flex items-center gap-3 min-h-[46px] border-b border-line-soft last:border-0 text-sm">
              <span className="w-5 text-faint">{q.number}</span>
              {marked && <span title={said} className={`w-4 shrink-0 ${tone || ""}`}>{Mine && <><Mine size={16} strokeWidth={2.6} aria-hidden="true" /><span className="sr-only">{said}</span></>}</span>}
              <Icon size={15} style={{ color }} aria-label={subjectName(q.subject)} className="shrink-0" />
              {q.practiceId ? <Link to={`/problems/${q.practiceId}`} className="flex-1 min-w-0 py-2.5 truncate font-medium hover:text-brand-text transition-colors">{q.title}</Link> : <span className="flex-1 min-w-0 truncate font-medium">{q.title}</span>}
              <Level problem={q} className="w-11 text-right" />
              <span title="Got it right" className="w-10 text-right text-muted">{Number.isFinite(q.accuracy) ? `${q.accuracy}%` : "–"}</span>
            </li>
          );
        })}
      </ul>
      {shown.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="btn btn-secondary w-full mt-4">
          {all ? "Show fewer" : `Show all ${shown.length} questions`} <ChevronDown size={16} className={`transition-transform ${all ? "rotate-180" : ""}`} />
        </button>
      )}
    </section>
  );
}
