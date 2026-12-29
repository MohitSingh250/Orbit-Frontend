import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SETTLED, START, changeOf, levelOf, nextLevel, percentileChart, points, ratingChart, studentsPerLevel, toNext } from "../../utils/rating";
import { plural } from "../../utils/format";
import Change from "../Rating/Change";
import LevelMark from "../Rating/LevelMark";
import LevelRow from "../Rating/LevelRow";
import RatingChart from "../Rating/RatingChart";
import Count from "../ui/Count";
import StudentHill from "./StudentHill";

const VIEWS = [["rating", "Rating"], ["percentile", "Percentile"]];
const NEAR = 100; // points; from here on the chart shows the next medal

/** For a student without a contest: the six medals that are waiting. */
function NoRating({ mine }) {
  return (
    <section aria-label="Contest rating" className="card p-5 sm:p-6 min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h2 className="text-lg leading-tight">No contest rating yet</h2>
          <p className="mt-1 text-sm text-muted text-pretty">{mine ? "Everybody starts at 1,500. Your first contest brings your first medals." : "It starts with the first contest."}</p>
        </div>
        {mine && <Link to="/contests" className="btn btn-primary btn-sm">See contests</Link>}
      </div>
      <LevelRow size={58} />
    </section>
  );
}

/** One half of the card. A `low` note makes room for the buttons above it when there is none beside them. */
const Half = ({ title, note, low, children, className = "" }) => (
  <div className={`min-w-0 h-full flex flex-col ${className}`}>
    <h3 className="text-[15px] leading-tight">{title}</h3>
    <p className={`mt-1 mb-2 text-[13px] text-muted ${low ? "@max-[370px]/half:mt-5" : ""}`}>{note}</p>
    <div className="mt-auto">{children}</div>
  </div>
);
const Strong = ({ children }) => <b className="font-semibold text-ink">{children}</b>;

/** After one contest there is only one point, so the line begins where everybody begins. */
const withStart = (history) => (history.length > 1 ? history : [{ contestId: "start", start: true, title: "Everybody starts here", date: history[0].date, rating: START }, ...history]);

/** The contest rating: the number and its level, the way it took, and where it stands among all students. */
function Rating({ data, mine }) {
  const [view, setView] = useState("rating");
  const { rating, attended = 0, globalRank, ratedUsers = 0, topPercent = null, ratingDistribution, ratingHistory: history } = data;
  const linkOf = (contest) => (contest.start ? null : `/contest/${contest.contestId}/${mine ? "result" : "leaderboard"}`);
  const next = nextLevel(rating);
  const withPercentile = useMemo(() => history.filter((h) => Number.isFinite(h.percentile)), [history]);
  const byPercentile = view === "percentile";
  const shown = useMemo(() => (byPercentile ? withPercentile : withStart(history)), [byPercentile, withPercentile, history]);
  const chart = useMemo(() => (byPercentile ? percentileChart(shown) : ratingChart(shown, 5, NEAR)), [shown, byPercentile]);
  const highest = Math.max(rating, ...history.map((h) => h.rating));
  const note = byPercentile
    ? "Students with equal or fewer marks"
    : <>{plural(attended, "contest")}{history.length > 1 && <>, highest <Strong>{points(highest)}</Strong></>}</>; // After one contest that is the rating above
  const better = topPercent === null ? 0 : Math.floor(100 - topPercent); // how many percent of the students have a lower rank

  return (
    <section aria-label="Contest rating" className="card @container/card p-5 sm:p-6 min-w-0">
      <div className="grid grid-cols-1 items-center gap-x-8 gap-y-6 @min-[660px]/card:grid-cols-[auto_minmax(0,1fr)]">
        <div className="flex items-center gap-4">
          <LevelMark rating={rating} size={104} alive className="-my-1 -ml-1.5" />
          <div>
            <h2 className="text-[13px] font-medium text-muted">Contest rating</h2>
            <p className="mt-1 flex items-baseline gap-2.5">
              <span className="text-[40px] leading-[0.95] font-bold tracking-[-0.035em]"><Count value={rating} from={Math.max(0, rating - 200)} /></span>
              <span title="Change after the last contest" className="text-[15px] font-semibold"><Change value={changeOf(history, history.length - 1)} /></span>
            </p>
            <p className="mt-1.5 text-[15px] font-semibold">{levelOf(rating).name}</p>
          </div>
        </div>
        <div className="min-w-0">
          <LevelRow rating={rating} history={history} students={studentsPerLevel(ratingDistribution)} linkOf={linkOf} />
          <p className="mt-3 flex justify-between gap-3 px-1 text-[13px]"><span className="font-medium">{toNext(rating)}</span>{next && <span className="text-faint">{points(rating)} / {points(next.from)}</span>}</p>
        </div>
      </div>
      {mine && history.length < SETTLED && <p className="mt-5 text-sm text-muted">Your first contests move the rating a lot. It settles after about {SETTLED}.</p>}

      <div className="mt-5 pt-5 border-t border-line-soft grid grid-cols-1 gap-y-6 @min-[550px]/card:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="@container/half relative min-w-0 @min-[550px]/card:pr-6">
          <Half title={byPercentile ? "Percentile" : "Rating"} note={note} low={withPercentile.length > 0}>
            {withPercentile.length > 0 && (
              <div role="group" aria-label="Show" className="tab-pills absolute top-0 right-0 @min-[550px]/card:right-6 flex">
                {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="tab !h-7 !px-2.5 !text-[12.5px]">{label}</button>)}
              </div>
            )}
            <RatingChart key={view} history={shown} chart={chart} height={200} name={byPercentile ? "Percentile" : "Contest rating"} linkOf={linkOf} medals />
          </Half>
        </div>
        <Half title="Students" note={globalRank ? <>Rank <Strong>{points(globalRank)}</Strong> of {points(ratedUsers)}{better > 0 && <>, better than <Strong>{better}%</Strong></>}</> : plural(ratedUsers, "rated student")} className="@max-[550px]/card:pt-5 @max-[550px]/card:border-t @min-[550px]/card:pl-6 @min-[550px]/card:border-l border-line-soft">
          <StudentHill rating={rating} highest={highest} ranked={topPercent !== null} mine={mine} buckets={ratingDistribution} />
        </Half>
      </div>
    </section>
  );
}

/** The rating of a student, or what is waiting for them. */
export default function RatingCard({ data, mine }) {
  return data.ratingHistory?.length ? <Rating data={data} mine={mine} /> : <NoRating mine={mine} />;
}
