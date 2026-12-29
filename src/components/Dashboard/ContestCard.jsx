import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { plural } from "../../utils/format";
import { LEVELS, SETTLED, changeOf, levelOf, percentileChart, points, ratingChart } from "../../utils/rating";
import { subjectName, subjectStyle } from "../../utils/subjects";
import Change from "../Rating/Change";
import ContestRows from "../Rating/ContestRows";
import LevelMark from "../Rating/LevelMark";
import LevelScale from "../Rating/LevelScale";
import RatingChart from "../Rating/RatingChart";
import Bar from "../ui/Bar";
import Count from "../ui/Count";
import StatRow from "../ui/StatRow";
import CardHead from "./CardHead";
import RatingDistribution from "./RatingDistribution";

const VIEWS = [["rating", "Rating"], ["percentile", "Percentile"]];

/** For a student without a contest: the six levels that are waiting. */
function NoRating({ mine }) {
  return (
    <div className="py-3 text-center">
      <ol className="mb-4 flex justify-center gap-4 sm:gap-8">
        {LEVELS.map((level) => <li key={level.id} className="text-[12px] sm:text-[13px] text-muted"><LevelMark level={level} size={32} className="mx-auto mb-2" /><span className="max-sm:sr-only">{level.name}</span></li>)}
      </ol>
      <h2 className="text-lg">No contest rating yet</h2>
      <p className="mt-1 text-sm text-muted text-pretty">{mine ? "Everybody starts at 1,500. Your first contest shows where you stand." : "It starts with the first contest."}</p>
      {mine && <Link to="/contests" className="btn btn-secondary btn-sm mt-4">See contests</Link>}
    </div>
  );
}

/** How the student does in each subject, compared with everybody else in the same contests. The line is the middle of the field. */
function SubjectStrength({ subjects }) {
  return (
    <ul className="space-y-3.5">
      {subjects.map(({ subject, percentile }) => {
        const { Icon, color } = subjectStyle(subject);
        return (
          <li key={subject} className="text-sm">
            <p className="mb-2 flex items-center gap-2"><Icon size={14} style={{ color }} aria-hidden="true" /><span className="flex-1 text-muted">{subjectName(subject)}</span><b className="font-semibold">{percentile}</b></p>
            <Bar value={percentile / 100} color={color} label={`${percentile} percentile`} />
          </li>
        );
      })}
    </ul>
  );
}

/** The contest rating: the number and its level, the way it took, and the key figures. */
function Rating({ data, mine }) {
  const [view, setView] = useState("rating");
  const { rating, attended = 0, globalRank, ratedUsers = 0, topPercent = null, ratingHistory: history } = data;
  const withPercentile = useMemo(() => history.filter((h) => Number.isFinite(h.percentile)), [history]);
  const byPercentile = view === "percentile";
  const shown = byPercentile ? withPercentile : history;
  const chart = useMemo(() => (byPercentile ? percentileChart : ratingChart)(shown), [shown, byPercentile]);
  const ranks = history.filter((h) => h.rank && Number.isFinite(h.percentile)); // Without a percentile there were too few students
  const best = ranks.length > 0 && ranks.reduce((a, b) => (b.rank < a.rank ? b : a));

  return (
    <section aria-label="Contest rating" className="card p-5 sm:p-6 min-w-0">
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 md:grid-cols-[auto_minmax(0,1fr)] items-center">
        <div className="flex items-center gap-4">
          <LevelMark rating={rating} size={68} />
          <div>
            <h2 className="text-[13px] font-medium text-muted">Contest rating</h2>
            <p className="mt-1 flex items-baseline gap-2.5">
              <span className="text-[42px] leading-[0.95] font-bold tracking-[-0.035em]"><Count value={rating} from={Math.max(0, rating - 200)} /></span>
              <span title="Change after the last contest" className="text-[15px] font-semibold"><Change value={changeOf(history, history.length - 1)} /></span>
            </p>
            <p className="mt-1.5 text-[15px] font-semibold">{levelOf(rating).name}</p>
          </div>
        </div>
        <LevelScale rating={rating} className="w-full md:max-w-[440px] md:ml-auto" />
      </div>
      {mine && history.length < SETTLED && <p className="mt-5 text-sm text-muted">Your first contests move the rating a lot. It settles after about {SETTLED}.</p>}

      <div className="mt-6 pt-5 border-t border-line-soft">
        <div className="mb-3 flex items-center justify-between gap-3 min-h-9">
          <h3 className="text-[15px]">{byPercentile ? "Percentile" : "Rating"} history</h3>
          {withPercentile.length > 0 && (
            <div role="group" aria-label="Show" className="tab-pills flex shrink-0">
              {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="tab !h-7 !px-3 !text-[13px]">{label}</button>)}
            </div>
          )}
        </div>
        <RatingChart key={view} history={shown} chart={chart} name={byPercentile ? "Percentile" : "Contest rating"} linkOf={(c) => `/contest/${c.contestId}/${mine ? "result" : "leaderboard"}`} />
        {byPercentile && <p className="mt-2 text-[13px] text-muted">The share of students with the same marks or fewer, as in JEE Main.</p>}
      </div>

      <StatRow
        className="mt-5"
        stats={[
          ["Global rank", globalRank ? points(globalRank) : "–", globalRank && `of ${points(ratedUsers)}`],
          ["Highest rating", points(Math.max(rating, ...history.map((h) => h.rating)))],
          ["Best place", best ? best.rank : "–", best.participants && `of ${best.participants}`],
          ["Contests", attended],
          topPercent !== null && ["Better than", `${Math.max(0, 100 - Math.round(topPercent))}%`],
        ]}
      />
    </section>
  );
}

/** Everything about the contests of a student. */
export default function ContestCard({ data, mine }) {
  const { rating, ratedUsers = 0, topPercent = null, ratingDistribution, ratingHistory: history, contestSubjects = [] } = data;
  if (!history?.length) return <section aria-label="Contests" className="card p-5"><NoRating mine={mine} /></section>;
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_268px]">
      <div className="md:col-span-2 min-w-0"><Rating data={data} mine={mine} /></div>
      <section className="card min-w-0 pt-4 pb-1.5 overflow-hidden">
        <div className="px-5 sm:px-6"><CardHead title="Last contests">{mine && <Link to="/contests?view=mine" className="btn btn-ghost btn-sm -mr-3">All contests <ArrowRight size={14} /></Link>}</CardHead></div>
        <ContestRows history={history} mine={mine} />
      </section>
      <section className="card min-w-0 p-5 pt-4 max-md:grid max-md:gap-x-10 max-md:gap-y-7 sm:max-md:grid-cols-2">
        <div>
          <CardHead title="All students" />
          <RatingDistribution rating={rating} topPercent={topPercent} players={ratedUsers} buckets={ratingDistribution} />
        </div>
        {contestSubjects.length > 1 && (
          <div className="md:mt-6 md:pt-5 md:border-t border-line-soft">
            <h3 className="text-[15px]">Percentile by subject</h3>
            <p className="mt-0.5 mb-4 text-[13px] text-muted">In the last {plural(Math.max(...contestSubjects.map((s) => s.contests)), "contest")}</p>
            <SubjectStrength subjects={contestSubjects} />
          </div>
        )}
      </section>
    </div>
  );
}
