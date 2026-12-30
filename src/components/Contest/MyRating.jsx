import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useLoaded from "../../hooks/useLoaded";
import { changeOf, levelOf, points, ratingChart } from "../../utils/rating";
import Change from "../Rating/Change";
import LevelMark from "../Rating/LevelMark";
import NextLevel from "../Rating/NextLevel";
import RatingChart from "../Rating/RatingChart";
import Count from "../ui/Count";
import StatRow from "../ui/StatRow";

/** The reader's own rating next to the contests, with a small chart. The one with medals is on the profile. */
export default function MyRating() {
  const { data: me, error } = useLoaded("/users/me/dashboard");
  const history = me?.ratingHistory;
  const chart = useMemo(() => (history?.length ? ratingChart(history, 4) : null), [history]);
  if (!chart) return me || error ? null : <section aria-hidden="true" className="card min-h-[420px]" />;
  return (
    <section aria-label="Your rating" className="card @container animate-fade flex flex-col p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg">Your rating</h2>
        <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink transition-colors">Your profile <ArrowRight size={14} /></Link>
      </div>
      <div className="mt-4 mb-4 grid grid-cols-1 @min-[470px]:grid-cols-[auto_minmax(0,1fr)] items-center gap-x-8 gap-y-4">
        <div className="flex items-center gap-3.5">
          <LevelMark rating={me.rating} size={60} />
          <div>
            <p className="flex items-baseline gap-2">
              <span className="text-[30px] leading-none font-bold tracking-[-0.03em]"><Count value={me.rating} /></span>
              <span title="Change after the last contest" className="text-sm font-semibold"><Change value={changeOf(history, history.length - 1)} /></span>
            </p>
            <p className="mt-1 text-sm font-semibold">{levelOf(me.rating).name}</p>
          </div>
        </div>
        <NextLevel rating={me.rating} />
      </div>
      <RatingChart history={history} chart={chart} height={176} linkOf={(c) => `/contest/${c.contestId}/result`} />
      <StatRow
        className="mt-auto"
        stats={[
          ["Global rank", me.globalRank || "–", me.globalRank && `of ${me.ratedUsers}`],
          ["Highest", points(Math.max(me.rating, ...history.map((h) => h.rating)))],
          ["Contests", me.attended],
        ]}
      />
    </section>
  );
}
