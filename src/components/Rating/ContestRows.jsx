import { Link } from "react-router-dom";
import { contestColor, minus, percentileOf } from "../../utils/contest";
import { shortDate } from "../../utils/format";
import { changeOf, points } from "../../utils/rating";
import Change from "./Change";

/** The last rated contests of a student, newest first. Their own lead to the result, those of others to the ranking. A `slim` table has no marks, and a percentile only where there is room. */
export default function ContestRows({ history, count = 6, mine, slim }) {
  const rows = history.map((h, i) => ({ ...h, change: changeOf(history, i) })).slice(-count).reverse();
  return (
    <div className="@container">
      <table data-slim={slim || undefined} className="table contest-rows">
        <thead><tr><th>Contest</th>{!slim && <th className="text-right max-sm:hidden">Marks</th>}<th className={`text-right ${slim ? "@max-[450px]:hidden" : "max-sm:hidden"}`}>Percentile</th><th className="text-right">Rating</th></tr></thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.contestId}>
              <td className="w-full max-w-0">
                <Link to={`/contest/${c.contestId}/${mine ? "result" : "leaderboard"}`} className="line-clamp-2 font-medium hover:text-brand-text transition-colors">{c.title}</Link>
                <span className="flex items-center gap-1.5 text-[13px] text-faint">
                  <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0 rounded-full" style={{ backgroundColor: contestColor(c) }} />
                  <span className="truncate">{[shortDate(c.date).replace(/ \d{4}$/, ""), c.rank && `rank ${c.rank}${c.participants ? ` of ${c.participants}` : ""}`].filter(Boolean).join(", ")}</span>
                </span>
              </td>
              {!slim && <td className="text-right whitespace-nowrap max-sm:hidden">{Number.isFinite(c.score) ? <>{minus(c.score)}{c.maxScore && <span className="text-faint">/{Math.round(c.maxScore)}</span>}</> : "–"}</td>}
              <td className={`text-right ${slim ? "@max-[450px]:hidden" : "max-sm:hidden"}`}>{percentileOf(c.percentile) ?? "–"}</td>
              <td className="text-right whitespace-nowrap"><b className="font-semibold">{points(c.rating)}</b><Change value={c.change} className="ml-2 inline-block min-w-[30px] text-[13px] font-medium" /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
