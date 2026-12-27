import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../EmptyState";
import Count from "../ui/Count";
import { plural, shortDate } from "../../utils/format";
import FlightPath from "./FlightPath";
import RatingDistribution from "./RatingDistribution";

const TIER_HELP = { Topper: "Top 5% of rated players, with a rating of 1600 or more", Scholar: "Top 25% of rated players, with a rating of 1600 or more" };

const Fact = ({ label, children }) => <div><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-1 text-[15px] font-semibold">{children}</dd></div>;

/** The rating after every contest as a flight, beside the ratings of all players. */
export default function ContestCard({ data }) {
  const [chosen, setChosen] = useState(null);
  const { rating, tier, attended = 0, globalRank, ratedUsers = 0, topPercent = null, ratingDistribution, ratingHistory: history = [] } = data;
  if (history.length === 0) {
    return (
      <div className="[&>div]:!p-2">
        <EmptyState compact title="No contest rating yet" text="Your planet takes off after the first finished contest.">
          <Link to="/contests" className="btn btn-secondary btn-sm">See contests</Link>
        </EmptyState>
      </div>
    );
  }

  const at = chosen === null ? null : history[chosen];
  const change = at && chosen > 0 ? at.rating - history[chosen - 1].rating : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_212px] gap-x-6 gap-y-5">
      <div className="min-w-0">
        <dl className="flex flex-wrap items-start gap-x-5 sm:gap-x-8 gap-y-3">
          <div className="sm:min-w-[96px]"><dt className="text-[13px] text-muted">Contest rating</dt><dd className="text-[26px] leading-tight font-bold tracking-tight"><Count value={at ? at.rating : rating} /></dd></div>
          <Fact label="Level">{tier ? <span title={TIER_HELP[tier]} className="text-brand-text">{tier}</span> : <span className="text-faint">–</span>}</Fact>
          <Fact label="Global rank">{globalRank ? globalRank.toLocaleString("en-IN") : "–"}<span className="font-normal text-faint">/{ratedUsers.toLocaleString("en-IN")}</span></Fact>
          <Fact label="Attended">{attended}</Fact>
        </dl>
        <div className="mt-1"><FlightPath history={history} chosen={chosen} onChoose={setChosen} /></div>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-xs text-faint">
          {at ? (
            <>
              <span className="truncate"><b className="font-semibold text-ink">{at.title}</b>, {shortDate(at.date)}</span>
              <span className="shrink-0">{at.rank ? `Rank ${at.rank.toLocaleString("en-IN")}` : ""}{change !== null && <b className={`ml-2 font-semibold ${change < 0 ? "text-danger" : "text-success"}`}>{change < 0 ? "−" : "+"}{Math.abs(change)}</b>}</span>
            </>
          ) : (
            <><span>{shortDate(history[0].date)}</span>{history.length > 1 && <span>{shortDate(history.at(-1).date)}</span>}</>
          )}
        </p>
      </div>
      <div className="max-sm:pt-5 max-sm:border-t sm:pl-6 sm:border-l border-line-soft" aria-label={topPercent === null ? undefined : `Top ${topPercent}% of ${plural(ratedUsers, "rated player")}`}>
        <RatingDistribution rating={rating} topPercent={topPercent} players={ratedUsers} buckets={ratingDistribution} />
      </div>
    </div>
  );
}
