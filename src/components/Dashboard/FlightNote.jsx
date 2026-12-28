import { shortDate } from "../../utils/format";

/** The line below a flight path: the contest that is pointed at, else the first and the last day. */
export default function FlightNote({ history, chosen }) {
  const at = chosen === null ? null : history[chosen];
  const change = at && chosen > 0 ? at.rating - history[chosen - 1].rating : null;
  return (
    <p className="mt-2 flex items-baseline justify-between gap-3 text-xs text-faint">
      {at ? (
        <>
          <span className="truncate"><b className="font-semibold text-ink">{at.title}</b>, {shortDate(at.date)}</span>
          <span className="shrink-0">{at.rank ? `Rank ${at.rank.toLocaleString("en-IN")}` : ""}{change !== null && <b className={`ml-2 font-semibold ${change < 0 ? "text-danger" : "text-success"}`}>{change < 0 ? "−" : "+"}{Math.abs(change)}</b>}</span>
        </>
      ) : (
        <><span>{shortDate(history[0].date)}</span>{history.length > 1 && <span>{shortDate(history.at(-1).date)}</span>}</>
      )}
    </p>
  );
}
