import useChartTip from "../../hooks/useChartTip";

/** How many rated players are in each band of 100 points, with this player's band marked. */
export default function RatingDistribution({ rating, topPercent, buckets = [] }) {
  const { tip, tipFor } = useChartTip();
  const most = Math.max(1, ...buckets.map((b) => b.count));
  const isMine = (from) => topPercent !== null && rating >= from && rating < from + 100;

  return (
    <div className="h-full flex flex-col">
      <div className="text-xs text-[var(--text-tertiary)] mb-0.5">Top</div>
      <div className="text-2xl font-semibold leading-7">{topPercent === null ? "–" : `${topPercent}%`}</div>
      {buckets.length === 0 ? (
        <p className="flex-1 flex items-center text-sm text-[var(--text-tertiary)]">No one has a rating yet.</p>
      ) : (
        <>
          <div className="flex-1 min-h-[120px] mt-4 flex items-end justify-center gap-[2px]" role="img" aria-label={buckets.map((b) => `${b.from} to ${b.from + 99}: ${b.count}`).join(", ")}>
            {buckets.map(({ from, count }) => (
              <div key={from} className="h-full flex-1 max-w-6 flex items-end group" {...tipFor(`${from}–${from + 99}: ${count.toLocaleString()} ${count === 1 ? "player" : "players"}`)}>
                <div
                  className="w-full rounded-t group-hover:opacity-80"
                  style={{ height: `${(count / most) * 100}%`, minHeight: count ? 3 : 1, backgroundColor: isMine(from) ? "var(--brand-orange)" : "var(--text-tertiary)", opacity: isMine(from) ? undefined : 0.45 }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-1.5 text-[11px] text-[var(--text-tertiary)]">
            <span>{buckets[0].from}</span>
            {topPercent !== null && <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-[var(--brand-orange)]" /> this player</span>}
            <span>{buckets.at(-1).from + 99}</span>
          </div>
        </>
      )}
      {tip}
    </div>
  );
}
