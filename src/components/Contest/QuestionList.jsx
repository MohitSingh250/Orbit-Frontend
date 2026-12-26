import { useState } from "react";
import { Link } from "react-router-dom";
import Difficulty from "../ui/Difficulty";

const FIRST = 10;

/** The questions of a finished contest: the first ten, one subject at a time, or all of them. */
export default function QuestionList({ problems }) {
  const [subject, setSubject] = useState("");
  const [all, setAll] = useState(false);
  const subjects = [...new Set(problems.map((q) => q.subject).filter(Boolean))];
  const chosen = problems.map((q, i) => ({ ...q, number: i + 1 })).filter((q) => !subject || q.subject === subject);
  const shown = all ? chosen : chosen.slice(0, FIRST);

  return (
    <>
      {subjects.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {["", ...subjects].map((name) => <button key={name} type="button" onClick={() => setSubject(name)} aria-pressed={subject === name} className="chip">{name || "All"}</button>)}
        </div>
      )}
      <ul>
        {shown.map((q) => (
          <li key={q._id} className="flex items-center gap-3 py-3 border-b border-line-soft last:border-0 text-sm">
            <span className="w-6 shrink-0 text-faint tabular-nums">{q.number}</span>
            <span className="flex-1 min-w-0">
              {q.practiceId ? <Link to={`/problems/${q.practiceId}`} className="block truncate font-medium hover:text-brand-text transition-colors">{q.title}</Link> : <span className="block truncate font-medium">{q.title}</span>}
              {!subject && <span className="sm:hidden block text-[13px] text-faint">{q.subject}</span>}
            </span>
            {!subject && <span className="hidden sm:block w-20 text-muted">{q.subject}</span>}
            <Difficulty level={q.difficulty} className="w-[82px]" />
            <span title="Got it right" className="w-10 text-right text-muted">{q.accuracy === null ? "–" : `${q.accuracy}%`}</span>
          </li>
        ))}
      </ul>
      {chosen.length > FIRST && <button type="button" onClick={() => setAll(!all)} className="btn btn-sm btn-secondary mt-4">{all ? "Show fewer" : `Show all ${chosen.length}`}</button>}
    </>
  );
}
