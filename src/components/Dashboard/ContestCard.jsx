import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { percentileOf } from "../../utils/contest";
import { plural } from "../../utils/format";
import { LEVELS, SETTLED, changeOf, levelOf, percentileChart, points, ratingChart } from "../../utils/rating";
import { subjectName, subjectStyle } from "../../utils/subjects";
import Change from "../Rating/Change";
import ContestRows from "../Rating/ContestRows";
import LevelBar from "../Rating/LevelBar";
import LevelMark from "../Rating/LevelMark";
import Bar from "../ui/Bar";
import Count from "../ui/Count";
import FlightNote from "./FlightNote";
import FlightPath from "./FlightPath";
import RatingDistribution from "./RatingDistribution";

const VIEWS = [["rating", "Rating"], ["percentile", "Percentile"]];

const Fact = ({ label, children }) => <div><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 text-[17px] font-semibold">{children}</dd></div>;
const Of = ({ children }) => <span className="text-sm font-normal text-faint"> of {children}</span>;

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

/** How the student does in each subject, compared with everybody else in the same contests. */
function SubjectStrength({ subjects }) {
  return (
    <ul className="space-y-3">
      {subjects.map(({ subject, percentile }) => {
        const { Icon, color } = subjectStyle(subject);
        return (
          <li key={subject} className="text-sm">
            <p className="mb-1.5 flex items-center gap-2"><Icon size={14} style={{ color }} aria-hidden="true" /><span className="flex-1 text-muted">{subjectName(subject)}</span><b className="font-semibold tabular-nums">{percentile}</b></p>
            <Bar value={percentile / 100} color={color} label={`${percentile} percentile`} className="!h-1" />
          </li>
        );
      })}
    </ul>
  );
}

/** The contest rating: its level, the way it took, the last contests and the ratings of all players. */
export default function ContestCard({ data, mine }) {
  const [view, setView] = useState("rating");
  const [chosen, setChosen] = useState(null);
  const { rating, attended = 0, globalRank, ratedUsers = 0, topPercent = null, ratingDistribution, ratingHistory: history, contestSubjects = [] } = data;
  const withPercentile = useMemo(() => (history || []).filter((h) => Number.isFinite(h.percentile)), [history]);
  const byPercentile = view === "percentile";
  const shown = byPercentile ? withPercentile : history;
  const chart = useMemo(() => (shown?.length ? (byPercentile ? percentileChart : ratingChart)(shown) : null), [shown, byPercentile]);
  if (!history?.length) return <NoRating mine={mine} />;

  const at = chosen === null ? null : shown[chosen];
  const now = at?.rating ?? rating;
  const last = changeOf(history, history.length - 1);
  const ranks = history.filter((h) => h.rank);
  const best = ranks.length > 0 && ranks.reduce((a, b) => (b.rank < a.rank ? b : a));

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-[minmax(0,1fr)_auto] items-center">
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <LevelMark rating={now} size={84} />
          <div className="flex-1 min-w-0 max-w-[340px]">
            <h2 className="flex items-baseline gap-2.5">
              <span className="sr-only">Contest rating </span><span className="text-[34px] leading-none font-bold tracking-[-0.03em]"><Count value={now} /></span>
              <span className="text-[17px]">{levelOf(now).name}</span>
              {!at && last !== null && <span title="Change after the last contest" className="text-sm font-semibold"><Change value={last} /></span>}
            </h2>
            <LevelBar rating={now} className="mt-3" />
          </div>
        </div>
        <dl className="grid grid-cols-4 max-[420px]:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-x-7 gap-y-3">
          <Fact label="Rank">{globalRank ? <>{points(globalRank)}<Of>{points(ratedUsers)}</Of></> : "–"}</Fact>
          <Fact label="Highest">{points(Math.max(rating, ...history.map((h) => h.rating)))}</Fact>
          <Fact label="Best place">{best ? <>{best.rank}{best.participants && <Of>{best.participants}</Of>}</> : "–"}</Fact>
          <Fact label="Contests">{attended}</Fact>
        </dl>
      </div>
      {mine && history.length < SETTLED && <p className="mt-4 text-sm text-muted">Your first contests move the rating a lot. It settles after about {SETTLED}.</p>}

      <div className="mt-5 pt-4 border-t border-line-soft">
        {withPercentile.length > 0 && (
          <div role="group" aria-label="Show" className="mb-1 flex justify-end gap-1.5">
            {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => { setChosen(null); setView(id); }} className="chip">{label}</button>)}
          </div>
        )}
        <FlightPath key={view} history={shown} chart={chart} name={byPercentile ? "Percentile" : "Contest rating"} height={172} chosen={chosen} onChoose={setChosen} />
        <FlightNote history={shown} chosen={chosen} />
        {byPercentile && <p className="mt-2 text-[13px] text-muted">{at ? <>In this contest you had <b className="font-semibold text-ink">{percentileOf(at.percentile)} percentile</b>.</> : "The share of students with the same marks or fewer, as in JEE Main."}</p>}
      </div>

      <div className="mt-5 pt-5 border-t border-line-soft grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1fr)_220px]">
        <section className="min-w-0">
          <div className="mb-1 flex items-center justify-between min-h-8">
            <h3 className="text-[15px]">Last contests</h3>
            {mine && <Link to="/contests?view=mine" className="btn btn-ghost btn-sm -mr-3">All contests</Link>}
          </div>
          <ContestRows history={history} count={5} mine={mine} />
        </section>
        <div className="min-w-0 space-y-6 md:pl-6 md:border-l border-line-soft">
          <section aria-label={topPercent === null ? undefined : `Top ${topPercent}% of ${plural(ratedUsers, "rated player")}`}>
            <RatingDistribution rating={rating} topPercent={topPercent} players={ratedUsers} buckets={ratingDistribution} />
          </section>
          {contestSubjects.length > 1 && (
            <section>
              <h3 className="mb-3 text-[13px] font-medium text-muted">Percentile by subject, last {plural(Math.max(...contestSubjects.map((s) => s.contests)), "contest")}</h3>
              <SubjectStrength subjects={contestSubjects} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
