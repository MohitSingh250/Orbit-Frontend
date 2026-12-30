import { Link } from "react-router-dom";
import { Check, ChevronDown } from "lucide-react";
import { timeAgo } from "../../utils/format";
import { REASON_LIST } from "../../utils/mistakes";
import { subjectStyle } from "../../utils/subjects";
import { shortName } from "../../utils/syllabus";
import { LINES, reasonOf } from "./log";

/** One question. In a `mixed` list the rows have several reasons, so every row names its own. */
export default function MistakeRow({ item, mixed, onReason }) {
  const { problem, chapter, wrong, solved, lastWrongAt, reason } = item;
  const { Icon, label, short } = LINES[reasonOf(item)];
  return (
    <li className="mk-row" data-mixed={mixed || undefined}>
      <Link to={`/problems/${problem._id}`} title={chapter?.name}>
        <span><b>{problem.title}</b>{solved && <Check size={15} strokeWidth={3} role="img" aria-label="Solved since" />}</span>
        <small>
          <i style={{ backgroundColor: subjectStyle(problem.subject).color }} aria-hidden="true" />
          {chapter ? shortName(chapter) : problem.subject || "Other"}{wrong > 1 && `, wrong ${wrong} times`}<span className="mk-when">, {wrong > 1 && "last "}{timeAgo(lastWrongAt)}</span>
        </small>
      </Link>
      {!mixed && <time dateTime={lastWrongAt}>{timeAgo(lastWrongAt)}</time>}
      <label title={`${label}. Change the reason`}>
        <Icon size={15} aria-hidden="true" /> <span className="mk-short">{short}</span> <ChevronDown size={14} aria-hidden="true" />
        <span className="sr-only">Why {problem.title} went wrong</span>
        <select value={reason || ""} onChange={(e) => onReason(item, e.target.value || null)}>
          <option value="">No reason yet</option>
          {REASON_LIST.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
        </select>
      </label>
    </li>
  );
}
