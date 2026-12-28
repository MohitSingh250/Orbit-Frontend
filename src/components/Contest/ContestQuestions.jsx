import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Level from "../ui/Level";
import { subjectName, subjectStyle } from "../../utils/subjects";
import QuestionSpread from "./QuestionSpread";

/** The questions of a finished contest: a picture of how hard they were, then the list. A subject can be picked for both. */
export default function ContestQuestions({ problems }) {
  const [subject, setSubject] = useState(null);
  const questions = useMemo(() => problems.map((q, i) => ({ ...q, number: i + 1 })), [problems]);
  const known = useMemo(() => questions.filter((q) => Number.isFinite(q.accuracy)), [questions]);
  const subjects = [...new Set(questions.map((q) => q.subject))].filter(Boolean);
  const shown = questions.filter((q) => !subject || q.subject === subject);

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
      <ul className={`max-h-[440px] overflow-y-auto -mx-2 px-2 [scrollbar-width:thin] ${known.length > 3 ? "mt-4 border-t border-line-soft" : ""}`}>
        {shown.map((q) => {
          const { Icon, color } = subjectStyle(q.subject);
          return (
            <li key={q._id} className="flex items-center gap-3 min-h-[46px] border-b border-line-soft last:border-0 text-sm">
              <span className="w-5 text-faint tabular-nums">{q.number}</span>
              <Icon size={15} style={{ color }} aria-label={subjectName(q.subject)} className="shrink-0" />
              {q.practiceId ? <Link to={`/problems/${q.practiceId}`} className="flex-1 min-w-0 py-2.5 truncate font-medium hover:text-brand-text transition-colors">{q.title}</Link> : <span className="flex-1 min-w-0 truncate font-medium">{q.title}</span>}
              <Level problem={q} className="w-[104px]" />
              <span title="Got it right" className="w-10 text-right text-muted tabular-nums">{Number.isFinite(q.accuracy) ? `${q.accuracy}%` : "–"}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
