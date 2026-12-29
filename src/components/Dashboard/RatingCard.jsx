import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SETTLED, changeOf, levelOf, nextLevel, percentileChart, points, ratingChart, studentsPerLevel, toNext } from "../../utils/rating";
import Change from "../Rating/Change";
import LevelMark from "../Rating/LevelMark";
import LevelRow from "../Rating/LevelRow";
import RatingChart from "../Rating/RatingChart";
import Count from "../ui/Count";
import StudentHill from "./StudentHill";

const VIEWS = [["rating", "Rating"], ["percentile", "Percentile"], ["students", "Students"]];
const TITLES = { rating: "Rating history", percentile: "Percentile history", students: "All students" };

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

/** The contest rating: the number and its level, the way it took, and the key figures. */
function Rating({ data, mine }) {
  const [view, setView] = useState("rating");
  const { rating, attended = 0, globalRank, ratedUsers = 0, topPercent = null, ratingDistribution, ratingHistory: history } = data;
  const linkOf = (contest) => `/contest/${contest.contestId}/${mine ? "result" : "leaderboard"}`;
  const next = nextLevel(rating);
  const withPercentile = useMemo(() => history.filter((h) => Number.isFinite(h.percentile)), [history]);
  const byPercentile = view === "percentile";
  const shown = byPercentile ? withPercentile : history;
  const chart = useMemo(() => (byPercentile ? percentileChart(shown) : ratingChart(shown, 4)), [shown, byPercentile]);
  const ranks = history.filter((h) => h.rank && Number.isFinite(h.percentile)); // Without a percentile there were too few students
  const best = ranks.length > 0 && ranks.reduce((a, b) => (b.rank < a.rank ? b : a));

  const figures = [
    ["Global rank", globalRank ? points(globalRank) : "–", globalRank && `of ${points(ratedUsers)}`],
    ["Highest rating", points(Math.max(rating, ...history.map((h) => h.rating)))],
    ["Best place", best ? best.rank : "–", best.participants && `of ${best.participants}`],
    ["Contests", attended],
    topPercent !== null && ["Better than", `${Math.max(0, 100 - Math.round(topPercent))}%`],
  ].filter(Boolean);

  return (
    <section aria-label="Contest rating" className="card p-5 sm:p-6 min-w-0">
      <div className="grid grid-cols-1 items-center gap-x-8 gap-y-6 md:grid-cols-[auto_minmax(0,1fr)] lg:max-xl:grid-cols-1">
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

      <div className="mt-5 pt-4 border-t border-line-soft grid grid-cols-1 gap-x-7 gap-y-5 lg:grid-cols-[minmax(0,1fr)_196px]">
        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-3 min-h-9">
            <h3 className="text-[15px] whitespace-nowrap max-sm:sr-only lg:max-xl:sr-only">{TITLES[view]}</h3>
            <div role="group" aria-label="Show" className="tab-pills flex shrink-0">
              {VIEWS.filter(([id]) => id !== "percentile" || withPercentile.length > 0).map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="tab !h-7 !px-3 !text-[13px]">{label}</button>)}
            </div>
          </div>
          {view === "students"
            ? <StudentHill rating={rating} highest={Math.max(rating, ...history.map((h) => h.rating))} ranked={topPercent !== null} mine={mine} buckets={ratingDistribution} height={176} />
            : <RatingChart key={view} history={shown} chart={chart} height={176} name={byPercentile ? "Percentile" : "Contest rating"} linkOf={linkOf} />}
          {byPercentile && <p className="mt-2 text-[13px] text-muted">The share of students with the same marks or fewer, as in JEE Main.</p>}
        </div>
        <dl className="key-figures">
          {figures.map(([label, value, more]) => <div key={label}><dt>{label}</dt><dd>{value}{more && <span className="ml-1 text-[13px] font-normal text-faint">{more}</span>}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

/** The rating of a student, or what is waiting for them. */
export default function RatingCard({ data, mine }) {
  return data.ratingHistory?.length ? <Rating data={data} mine={mine} /> : <NoRating mine={mine} />;
}
