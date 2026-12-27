import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import useChartTip from "../../hooks/useChartTip";
import { minus, signed } from "../../utils/contest";
import { shortDate } from "../../utils/format";

const WIDTH = 300;
const HEIGHT = 96;
const EDGE = 8;

/** The rating after each contest as one line. The last point is the rating of today. */
function RatingLine({ history }) {
  const { tip, tipFor } = useChartTip();
  const ratings = history.map((h) => h.rating);
  const low = Math.min(...ratings);
  const range = Math.max(...ratings) - low || 1;
  const points = history.map((h, i) => [
    EDGE + (i / (history.length - 1)) * (WIDTH - 2 * EDGE),
    HEIGHT - EDGE - ((h.rating - low) / range) * (HEIGHT - 2 * EDGE),
  ]);
  const step = (WIDTH - 2 * EDGE) / (history.length - 1);
  return (
    <>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" role="img" aria-label={`Rating after each contest, from ${ratings[0]} to ${ratings.at(-1)}`} className="mt-4 block w-full overflow-visible">
        <path d={`M0 ${HEIGHT}H${WIDTH}`} stroke="var(--border-primary)" />
        <path d={`M${points.map((p) => p.join(" ")).join("L")}L${points.at(-1)[0]} ${HEIGHT}L${points[0][0]} ${HEIGHT}Z`} fill="var(--brand-orange)" fillOpacity="0.1" className="animate-fade" />
        <polyline points={points.map((p) => p.join(",")).join(" ")} stroke="var(--brand-orange)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength="1" className="draw" />
        {points.map(([x, y], i) => {
          const last = i === points.length - 1;
          const { title, date, rating, rank } = history[i];
          return (
            <g key={i} className="group" {...tipFor(`${title}, ${shortDate(date)}: ${rating}${rank ? `, rank ${rank}` : ""}`)}>
              <rect x={x - step / 2} y="0" width={step} height={HEIGHT} fill="transparent" />
              <circle cx={x} cy={y} r={last ? 5 : 4} fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="2" className={last ? "" : "opacity-0 group-hover:opacity-100"} />
            </g>
          );
        })}
      </svg>
      {tip}
    </>
  );
}

const Fact = ({ label, children }) => <div><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 font-semibold">{children}</dd></div>;

/** The reader's own rating next to the contests. Without a rated contest it is not there. */
export default function MyRating({ userId }) {
  const [me, setMe] = useState(null);

  useEffect(() => {
    let active = true;
    api.get("/users/me/dashboard")
      .then(({ data }) => active && setMe(data))
      .catch((err) => console.error("Could not load your rating:", err));
    return () => {
      active = false;
    };
  }, [userId]);

  const history = me?.ratingHistory || [];
  if (history.length === 0) return null;
  const change = history.length > 1 ? history.at(-1).rating - history.at(-2).rating : null;
  return (
    <section className="card animate-fade flex flex-col p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg">Your rating</h2>
        <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink transition-colors">Full history <ArrowRight size={14} /></Link>
      </div>
      <p className="mt-2 flex items-baseline gap-2.5">
        <span className="text-[34px] leading-none font-bold tracking-[-0.02em]">{me.rating}</span>
        {change !== null && <span className={`text-sm font-semibold ${change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-muted"}`}>{change ? signed(change) : minus(0)} <span className="font-normal text-muted">last contest</span></span>}
      </p>
      {history.length > 1 && <RatingLine history={history} />}
      <dl className="mt-auto pt-5 flex justify-between gap-4">
        <Fact label="Rank">{me.globalRank ? <>{me.globalRank} <span className="font-normal text-muted">of {me.ratedUsers}</span></> : "–"}</Fact>
        <Fact label="Highest">{Math.max(me.rating, ...history.map((h) => h.rating))}</Fact>
        <Fact label="Contests">{me.attended}</Fact>
      </dl>
    </section>
  );
}
