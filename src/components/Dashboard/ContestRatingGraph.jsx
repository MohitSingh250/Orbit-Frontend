import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { Medal } from "lucide-react";
import EmptyState from "../EmptyState";
import { shortDate } from "../../utils/format";

const day = (date) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const TIER_HELP = { Topper: "Top 5% of rated players, with a rating of 1600 or more", Scholar: "Top 25% of rated players, with a rating of 1600 or more" };

function Stat({ label, children, className = "" }) {
  return (
    <div className={className}>
      <div className="text-[13px] text-faint">{label}</div>
      <div>{children}</div>
    </div>
  );
}

function ContestTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { title, date, rating, change, rank } = payload[0].payload;
  return (
    <div className="menu px-3 py-2 text-[13px] text-muted">
      <div className="font-semibold text-ink">{title}</div>
      <div className="mb-1">{shortDate(date)}</div>
      <div>Rating <b className="text-ink">{rating}</b>{change !== null && ` (${change >= 0 ? "+" : "−"}${Math.abs(change)})`}</div>
      {rank && <div>Rank <b className="text-ink">{rank.toLocaleString()}</b></div>}
    </div>
  );
}

/** `history` holds one rating per finished contest, oldest first. */
export default function ContestRatingGraph({ rating, globalRank, ratedUsers = 0, attended = 0, tier, history = [] }) {
  if (history.length === 0) {
    return (
      <EmptyState compact title="No contest rating yet" text="The rating appears after the first finished contest.">
        <Link to="/contests" className="btn btn-secondary">See contests</Link>
      </EmptyState>
    );
  }

  const points = history.map((h, i) => ({ ...h, change: i ? h.rating - history[i - 1].rating : null }));
  const ratings = points.map((p) => p.rating);
  const low = Math.floor((Math.min(...ratings) - 20) / 100) * 100;
  const high = Math.ceil((Math.max(...ratings) + 20) / 100) * 100;
  const step = Math.ceil((high - low) / 400) * 100;
  const ticks = Array.from({ length: Math.ceil((high - low) / step) + 1 }, (_, i) => low + i * step);

  // Only the newest contest carries a dot; the others get one on hover.
  const lastDot = ({ cx, cy, index, key }) =>
    index === points.length - 1 ? <circle key={key} cx={cx} cy={cy} r={5} fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth={2} /> : <g key={key} />;

  return (
    <div>
      <div className="flex flex-wrap items-start max-sm:justify-between gap-x-4 sm:gap-x-7 gap-y-3 mb-4">
        <Stat label="Rating"><span className="text-2xl font-bold leading-8">{rating.toLocaleString()}</span></Stat>
        <Stat label="Global rank">
          <span className="text-[15px] font-semibold leading-8">{globalRank ? globalRank.toLocaleString() : "–"}<span className="text-faint">/{ratedUsers.toLocaleString()}</span></span>
        </Stat>
        <Stat label="Attended"><span className="text-[15px] font-semibold leading-8">{attended}</span></Stat>
        <Stat label="Highest"><span className="text-[15px] font-semibold leading-8">{Math.max(...ratings).toLocaleString()}</span></Stat>
        {tier && (
          <span title={TIER_HELP[tier]} className="ml-auto hidden sm:flex items-center gap-1.5 tag !text-ink">
            <Medal size={14} className="text-brand-text" /> {tier}
          </span>
        )}
      </div>
      <div className="h-[150px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 150 }}>
          <LineChart data={points} margin={{ left: 0, right: 10, top: 8, bottom: 0 }} accessibilityLayer>
            <CartesianGrid stroke="var(--border-primary)" strokeOpacity={0.6} vertical={false} />
            <XAxis dataKey="date" tickFormatter={(date) => day(date)} minTickGap={36} axisLine={false} tickLine={false} tick={{ fill: "var(--text-tertiary)", fontSize: 12 }} />
            <YAxis domain={[ticks[0], ticks.at(-1)]} ticks={ticks} width={38} axisLine={false} tickLine={false} tick={{ fill: "var(--text-tertiary)", fontSize: 12 }} />
            <Tooltip content={<ContestTip />} cursor={{ stroke: "var(--text-tertiary)", strokeWidth: 1 }} />
            <Line type="linear" dataKey="rating" stroke="var(--brand-orange)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dot={lastDot} activeDot={{ r: 5, fill: "var(--brand-orange)", stroke: "var(--bg-secondary)", strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
