import { Link } from "react-router-dom";
import { contestColor, minus, percentileOf } from "../../utils/contest";
import { shortDate } from "../../utils/format";
import { changeOf, points } from "../../utils/rating";
import Change from "./Change";

/** The last rated contests of a student, newest first. Their own lead to the result, those of others to the ranking. */
export default function ContestRows({ history, count = 4, mine }) {
  const rows = history.map((h, i) => ({ ...h, change: changeOf(history, i) })).slice(-count).reverse();
  return (
    <ul>
      {rows.map((c) => (
        <li key={c.contestId} className="border-b border-line-soft last:border-0">
          <Link to={`/contest/${c.contestId}/${mine ? "result" : "leaderboard"}`} className="group flex items-center gap-3 py-2.5 text-sm">
            <span aria-hidden="true" className="w-1 h-8 shrink-0 rounded-full" style={{ backgroundColor: contestColor(c) }} />
            <span className="flex-1 min-w-0">
              <span className="block truncate font-medium group-hover:text-brand-text transition-colors">{c.title}</span>
              <span className="block truncate text-[13px] text-faint">
                {[shortDate(c.date).replace(/ \d{4}$/, ""), c.score !== null && `${minus(c.score)}${c.maxScore ? ` of ${c.maxScore}` : ""} marks`, c.rank && `rank ${c.rank}${c.participants ? ` of ${c.participants}` : ""}`].filter(Boolean).join(", ")}
              </span>
            </span>
            {c.percentile !== null && <span title="Percentile" className="max-sm:hidden w-[72px] text-right text-muted">{percentileOf(c.percentile)}<span className="block text-[12px] text-faint">percentile</span></span>}
            <span title="Rating after this contest" className="w-12 text-right font-semibold">{points(c.rating)}<Change value={c.change} className="block text-[13px]" /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
