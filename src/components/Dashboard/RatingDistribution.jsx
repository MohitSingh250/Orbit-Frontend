import useChartTip from "../../hooks/useChartTip";
import { plural } from "../../utils/format";
import { levelOf } from "../../utils/rating";

const LIGHTS = 12;

/** How many rated players are in each band of 100 points, as columns of small lights in the colour of the level, with this player's column switched on. */
export default function RatingDistribution({ rating, topPercent, players, buckets = [] }) {
  const { tip, tipFor } = useChartTip();
  const most = Math.max(1, ...buckets.map((b) => b.count));
  const isMine = (from) => topPercent !== null && rating >= from && rating < from + 100;

  return (
    <div className="flex md:flex-col gap-x-8">
      <div className="shrink-0">
        <h3 className="text-[13px] font-medium text-muted">{topPercent === null ? "Rating spread" : "Top"}</h3>
        <p className="text-[26px] leading-tight font-bold tracking-tight">{topPercent === null ? "–" : `${topPercent}%`}</p>
        <p className="text-xs text-faint">{buckets.length ? `of ${plural(players, "rated player")}` : "No one has a rating yet."}</p>
      </div>
      {buckets.length > 0 && (
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="md:mt-4 flex-1 flex items-end justify-center gap-[3px]" role="img" aria-label={buckets.map((b) => `${b.from} to ${b.from + 99}: ${b.count}`).join(", ")}>
            {buckets.map(({ from, count }, i) => {
              const lit = count ? Math.max(1, Math.round((count / most) * LIGHTS)) : 0;
              return (
                <div key={from} className="group flex-1 max-w-6 h-full min-h-[86px] flex flex-col-reverse gap-[3px]" {...tipFor(`${levelOf(from).name}, ${from} to ${from + 99}: ${plural(count, "player")}`)}>
                  {Array.from({ length: Math.max(1, lit) }, (_, n) => (
                    <i key={n} className="rating-light h-[5px] rounded-[1.5px] group-hover:brightness-125" style={{ backgroundColor: lit ? levelOf(from).color : "var(--bg-hover)", opacity: !lit || isMine(from) ? 1 : 0.38, animationDelay: `${i * 30 + n * 35}ms` }} />
                  ))}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-[11px] text-faint tabular-nums"><span>{buckets[0].from}</span><span>{buckets.at(-1).from + 99}</span></div>
        </div>
      )}
      {tip}
    </div>
  );
}
