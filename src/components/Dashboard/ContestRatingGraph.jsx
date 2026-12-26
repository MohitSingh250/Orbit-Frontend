import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Link } from "react-router-dom";
import { Medal } from "lucide-react";

const day = (date, year) => new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "short", ...(year && { year: "numeric" }) });
const TIER_HELP = { Topper: "Top 5% of rated players, with a rating of 1600 or more", Scholar: "Top 25% of rated players, with a rating of 1600 or more" };

function Stat({ label, children, className = "" }) {
  return (
    <div className={className}>
      <div className="text-xs text-[var(--text-tertiary)] mb-0.5">{label}</div>
      <div className="text-[var(--text-primary)]">{children}</div>
    </div>
  );
}

function ContestTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { title, date, rating, change, rank } = payload[0].payload;
  return (
    <div className="px-3 py-2 rounded-lg text-xs bg-[var(--bg-primary)] border border-[var(--border-primary)] shadow-lg text-[var(--text-secondary)]">
      <div className="font-semibold text-[var(--text-primary)]">{title}</div>
      <div className="mb-1">{day(date, true)}</div>
      <div>Rating <b className="text-[var(--text-primary)]">{rating}</b>{change !== null && ` (${change >= 0 ? "+" : "−"}${Math.abs(change)})`}</div>
      {rank && <div>Rank <b className="text-[var(--text-primary)]">{rank.toLocaleString()}</b></div>}
    </div>
  );
}

/** `history` holds one rating per finished contest, oldest first. */
export default function ContestRatingGraph({ rating, globalRank, ratedUsers = 0, attended = 0, tier, history = [] }) {
  if (history.length === 0) {
    return (
      <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center gap-2">
        <Medal size={28} className="text-[var(--text-tertiary)]" />
        <p className="font-semibold">No contest rating yet</p>
        <p className="text-sm text-[var(--text-tertiary)]">The rating appears after the first finished contest.</p>
        <Link to="/contests" className="text-sm font-semibold text-[var(--brand-orange)] hover:underline">See contests</Link>
      </div>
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
      <div className="flex flex-wrap items-start gap-x-7 gap-y-3 mb-4">
        <Stat label="Contest rating"><span className="text-2xl font-semibold leading-7">{rating.toLocaleString()}</span></Stat>
        <Stat label="Global ranking">
          <span className="text-sm font-medium leading-7">{globalRank ? globalRank.toLocaleString() : "–"}<span className="text-[var(--text-tertiary)]">/{ratedUsers.toLocaleString()}</span></span>
        </Stat>
        <Stat label="Attended"><span className="text-sm font-medium leading-7">{attended}</span></Stat>
        <Stat label="Highest"><span className="text-sm font-medium leading-7">{Math.max(...ratings).toLocaleString()}</span></Stat>
        {tier && (
          <span title={TIER_HELP[tier]} className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[var(--brand-orange)]/15 text-[var(--text-primary)]">
            <Medal size={14} className="text-[var(--brand-orange)]" /> {tier}
          </span>
        )}
      </div>
      <div className="h-[150px]">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 500, height: 150 }}>
          <LineChart data={points} margin={{ left: 0, right: 10, top: 8, bottom: 0 }} accessibilityLayer>
            <CartesianGrid stroke="var(--border-primary)" strokeOpacity={0.6} vertical={false} />
            <XAxis dataKey="date" tickFormatter={(date) => day(date)} minTickGap={36} axisLine={false} tickLine={false} tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} />
            <YAxis domain={[ticks[0], ticks.at(-1)]} ticks={ticks} width={38} axisLine={false} tickLine={false} tick={{ fill: "var(--text-tertiary)", fontSize: 11 }} />
            <Tooltip content={<ContestTip />} cursor={{ stroke: "var(--text-tertiary)", strokeWidth: 1 }} />
            <Line type="linear" dataKey="rating" stroke="var(--brand-orange)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dot={lastDot} activeDot={{ r: 5, fill: "var(--brand-orange)", stroke: "var(--bg-secondary)", strokeWidth: 2 }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
