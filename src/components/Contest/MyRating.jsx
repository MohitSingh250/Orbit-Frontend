import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useLoaded from "../../hooks/useLoaded";
import { minus, signed } from "../../utils/contest";
import FlightNote from "../Dashboard/FlightNote";
import FlightPath from "../Dashboard/FlightPath";
import Count from "../ui/Count";

const Fact = ({ label, children }) => <div><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 font-semibold">{children}</dd></div>;

/** The reader's own rating next to the contests, as the same flight as on the profile. */
export default function MyRating() {
  const [chosen, setChosen] = useState(null);
  const { data: me, error } = useLoaded("/users/me/dashboard");
  const history = me?.ratingHistory || [];
  if (history.length === 0) return me || error ? null : <section aria-hidden="true" className="card min-h-[270px]" />;
  const change = history.length > 1 ? history.at(-1).rating - history.at(-2).rating : null;
  return (
    <section className="card animate-fade flex flex-col p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg">Your rating</h2>
        <Link to="/dashboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink transition-colors">Your profile <ArrowRight size={14} /></Link>
      </div>
      <p className="mt-1.5 flex items-baseline gap-2.5">
        <span className="text-[30px] leading-none font-bold tracking-[-0.02em]"><Count value={chosen === null ? me.rating : history[chosen].rating} /></span>
        {change !== null && <span className={`text-sm font-semibold ${change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-muted"}`}>{change ? signed(change) : minus(0)} <span className="font-normal text-muted">last contest</span></span>}
      </p>
      <FlightPath history={history} chosen={chosen} onChoose={setChosen} />
      <FlightNote history={history} chosen={chosen} />
      <dl className="mt-auto pt-4 flex justify-between gap-4">
        <Fact label="Rank">{me.globalRank ? <>{me.globalRank} <span className="font-normal text-muted">of {me.ratedUsers}</span></> : "–"}</Fact>
        <Fact label="Highest">{Math.max(me.rating, ...history.map((h) => h.rating)).toLocaleString("en-IN")}</Fact>
        <Fact label="Contests">{me.attended}</Fact>
      </dl>
    </section>
  );
}
