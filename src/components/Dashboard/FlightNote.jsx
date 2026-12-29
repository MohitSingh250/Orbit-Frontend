import { minus } from "../../utils/contest";
import { shortDate } from "../../utils/format";
import { changeOf } from "../../utils/rating";
import Change from "../Rating/Change";

/** The line below a flight path: the contest that is pointed at, else the first and the last day. */
export default function FlightNote({ history, chosen }) {
  const at = chosen === null ? null : history[chosen];
  const facts = at && [at.score !== null && at.score !== undefined && `${minus(at.score)} marks`, at.rank && `rank ${at.rank.toLocaleString("en-IN")}`].filter(Boolean).join(", ");
  return (
    <p className="mt-2 flex items-baseline justify-between gap-3 text-xs text-faint">
      {at ? (
        <>
          <span className="truncate"><b className="font-semibold text-ink">{at.title}</b>, {shortDate(at.date)}</span>
          <span className="shrink-0">{facts} <Change value={changeOf(history, chosen)} className="ml-1.5 font-semibold" /></span>
        </>
      ) : (
        <><span>{shortDate(history[0].date)}</span>{history.length > 1 && <span>{shortDate(history.at(-1).date)}</span>}</>
      )}
    </p>
  );
}
