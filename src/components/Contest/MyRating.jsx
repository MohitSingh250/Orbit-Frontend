import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useLoaded from "../../hooks/useLoaded";
import { changeOf, levelOf, points, ratingChart } from "../../utils/rating";
import FlightNote from "../Dashboard/FlightNote";
import FlightPath from "../Dashboard/FlightPath";
import Change from "../Rating/Change";
import LevelBar from "../Rating/LevelBar";
import LevelMark from "../Rating/LevelMark";
import Count from "../ui/Count";

const Fact = ({ label, children }) => <div><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 font-semibold">{children}</dd></div>;

/** The reader's own rating next to the contests, as the same flight as on the profile. */
export default function MyRating() {
  const [chosen, setChosen] = useState(null);
  const { data: me, error } = useLoaded("/users/me/dashboard");
  const history = me?.ratingHistory;
  const chart = useMemo(() => (history?.length ? ratingChart(history) : null), [history]);
  if (!chart) return me || error ? null : <section aria-hidden="true" className="card min-h-[330px]" />;
  const now = chosen === null ? me.rating : history[chosen].rating;
  return (
    <section className="card animate-fade flex flex-col p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg">Your rating</h2>
        <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink transition-colors">Your profile <ArrowRight size={14} /></Link>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <LevelMark rating={now} size={60} />
        <div className="flex-1 min-w-0">
          <p className="flex items-baseline gap-2.5">
            <span className="text-[28px] leading-none font-bold tracking-[-0.02em]"><Count value={now} /></span>
            <span className="font-semibold">{levelOf(now).name}</span>
            {chosen === null && <span title="Change after the last contest" className="text-sm font-semibold"><Change value={changeOf(history, history.length - 1)} /></span>}
          </p>
          <LevelBar rating={now} className="mt-2.5" />
        </div>
      </div>
      <FlightPath history={history} chart={chart} chosen={chosen} onChoose={setChosen} />
      <FlightNote history={history} chosen={chosen} />
      <dl className="mt-auto pt-4 flex justify-between gap-4">
        <Fact label="Rank">{me.globalRank ? <>{me.globalRank} <span className="font-normal text-muted">of {me.ratedUsers}</span></> : "–"}</Fact>
        <Fact label="Highest">{points(Math.max(me.rating, ...history.map((h) => h.rating)))}</Fact>
        <Fact label="Contests">{me.attended}</Fact>
      </dl>
    </section>
  );
}
