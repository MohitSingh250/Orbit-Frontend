import { Check, X } from "lucide-react";
import { plural } from "../../utils/format";
import { HOPS, LANDINGS, ROUND_DAYS } from "./rows";

/** The way out of the revision list: five hops, further each time. It stretches to any width. */
export function HopLine({ height = 46, on }) {
  const WIDTH = 600;
  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} preserveAspectRatio="none" fill="none" aria-hidden="true" className="rv-line">
      {HOPS.map((hop, i) => <path key={hop} d={`M${(LANDINGS[i] - hop) * WIDTH} ${height}q${(hop * WIDTH) / 2} ${-hop * height * 6.5} ${hop * WIDTH} 0`} data-on={on === i || undefined} />)}
      <path d={`M${LANDINGS[4] * WIDTH} ${height}Q${LANDINGS[4] * WIDTH + 14} ${height * 0.3} ${WIDTH - 8} ${height * 0.26}`} />
    </svg>
  );
}

/** How many problems wait in each round. A click shows only those. Without `rows` it is still loading. */
export default function RoundPath({ rows, round, onPick }) {
  return (
    <div className="rv-rounds" role="group" aria-label="Rounds">
      <HopLine on={round} />
      <span className="rv-start" title="A wrong answer"><X size={11} strokeWidth={3.5} aria-hidden="true" /></span>
      {ROUND_DAYS.map((days, i) => {
        const count = rows?.filter((row) => row.stage === i).length;
        return (
          <button
            key={days} type="button" disabled={!count} aria-pressed={round === i} onClick={() => onPick(round === i ? null : i)} style={{ left: `${LANDINGS[i] * 100}%` }}
            aria-label={`Round ${i + 1}, after ${plural(days, "day")}${rows ? `: ${plural(count, "problem")}` : ""}`}
          >
            <b>{count}</b><span>{plural(days, "day")}</span>
          </button>
        );
      })}
      <span className="rv-out" data-goal="off" title="Off the list"><Check size={12} strokeWidth={3} aria-hidden="true" /></span>
    </div>
  );
}
