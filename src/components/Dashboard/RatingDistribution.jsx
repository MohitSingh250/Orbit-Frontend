import useChartTip from "../../hooks/useChartTip";
import { plural } from "../../utils/format";
import { LEVELS, levelOf, points } from "../../utils/rating";
import "../Rating/rating.css";

const BAND = 100;

/** How many rated players are in each band of 100 points. This player's own band has the colour of their level; the levels stand below as a scale. */
export default function RatingDistribution({ rating, topPercent, players, buckets = [] }) {
  const { tip, tipFor } = useChartTip();
  if (!buckets.length) return <p className="text-sm text-muted">No one has a rating yet.</p>;
  const most = Math.max(1, ...buckets.map((b) => b.count));
  const own = topPercent === null ? -1 : buckets.findIndex(({ from }) => rating >= from && rating < from + BAND);
  const [first, last] = [buckets[0].from, buckets.at(-1).from + BAND];
  const shareOf = (value) => ((value - first) / (last - first)) * 100;
  const levels = LEVELS.map((level, i) => ({ ...level, from: Math.max(first, level.from), to: Math.min(last, LEVELS[i + 1]?.from ?? last) })).filter((l) => l.to > l.from);
  return (
    <div>
      <p className="flex items-baseline gap-2">
        {topPercent !== null && <b className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">Top {topPercent < 1 ? topPercent : Math.round(topPercent)}%</b>}
        <span className="text-[13px] text-muted">of {plural(players, "rated student")}</span>
      </p>
      <div className="mt-7 h-[104px] flex items-end gap-[2px]" role="img" aria-label={buckets.map((b) => `${b.from} to ${b.from + BAND - 1}: ${b.count}`).join(", ")}>
        {buckets.map(({ from, count }, i) => (
          <div key={from} className="group relative flex-1 h-full flex items-end" {...tipFor(`${points(from)} to ${points(from + BAND - 1)}, ${levelOf(from).name}: ${plural(count, "student")}`)}>
            <i
              className={`rating-bar ${i === own ? "" : "group-hover:!bg-faint"}`}
              style={{ height: count ? `max(3px, ${(count / most) * 100}%)` : 1, backgroundColor: i === own ? levelOf(rating).color : undefined, animationDelay: `${i * 25}ms` }}
            />
            {i === own && <span className="absolute left-1/2 -translate-x-1/2 text-[12px] font-semibold" style={{ bottom: `calc(${(count / most) * 100}% + 4px)` }}>You</span>}
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="relative mt-1.5 h-[22px]">
        {levels.map((l) => <i key={l.id} className="absolute top-0 h-[3px] rounded-full" style={{ left: `${shareOf(l.from)}%`, width: `calc(${shareOf(l.to) - shareOf(l.from)}% - 2px)`, backgroundColor: l.color, opacity: l.id === levelOf(rating).id ? 1 : 0.45 }} />)}
        {levels.slice(1).filter((l, i, all) => shareOf(l.from) > 6 && shareOf(l.from) < 96 && (i === 0 || shareOf(l.from) - shareOf(all[i - 1].from) > 13)).map((l) => <span key={l.id} className="absolute top-[7px] -translate-x-1/2 text-[11px] text-faint" style={{ left: `${shareOf(l.from)}%` }}>{points(l.from)}</span>)}
      </div>
      {tip}
    </div>
  );
}
