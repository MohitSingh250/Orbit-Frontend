import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";
import { layoutYear, longestRun } from "../../utils/year";
import Count from "../ui/Count";
import CardHead from "./CardHead";
import YearHorizon from "./YearHorizon";

const read = (key, options) => new Date(`${key}T00:00:00Z`).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
const longDay = (key) => read(key, { day: "numeric", month: "short", year: "numeric" });

/** What a student sent in on every India day: the past year, or one calendar year. */
export default function YearCard({ userId, currentStreak }) {
  const [year, setYear] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState(null);
  const [month, setMonth] = useState(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setFailed(false);
    api.get(`/users/${userId}/activity`, { params: year ? { year } : {} })
      .then((res) => {
        if (!current) return;
        setDay(null);
        setMonth(null);
        setData(res.data);
      })
      .catch(() => current && setFailed(true))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [userId, year]);

  const { days, months } = useMemo(() => (data ? layoutYear(data) : { days: [], months: [] }), [data]);
  const run = useMemo(() => longestRun(days), [days]);
  const today = istDay();

  if (failed && !data) return <p className="text-sm text-faint">Could not load the activity. Refresh the page to try again.</p>;
  if (!data) return <div className="skeleton h-[300px]" role="status" aria-label="Loading activity" />;

  const period = year ? `in ${year}` : "in the past year";
  const named = months.map((m) => ({ ...m, label: `${read(`${m.key}-01`, { month: "long", year: "numeric" })}: ${plural(m.count, "answer")}` }));
  const shown = months.find((m) => m.key === month);
  const facts = [
    ["Active days", data.activeDays],
    ["Longest streak", <>{data.maxStreak}{run && <i aria-hidden="true" className="ml-1.5 inline-block w-4 h-[3px] rounded-full align-middle bg-(--gold)" />}</>],
    currentStreak > 0 && ["Current streak", currentStreak],
  ].filter(Boolean);

  return (
    <section aria-label="Activity" className={`-m-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
      <div className="px-5 pt-5">
        <CardHead title="Activity">
          <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Period" className="input !w-auto !min-h-8 !py-0.5 !text-[13px] !rounded-lg">
            <option value="">Past year</option>
            {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </CardHead>
        <dl className="-mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
          {facts.map(([label, value]) => <div key={label} className="flex items-center gap-1.5"><dt className="text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
        </dl>
        {failed && <p className="mt-2 text-[13px] text-danger">Could not load that year.</p>}
      </div>
      <YearHorizon
        days={days} months={named} today={today} day={day} month={month} run={run} onDay={setDay} onMonth={setMonth}
        label={`${plural(data.submissions, "answer")} on ${plural(data.activeDays, "day")} ${period}`}
        valueText={day ? `${longDay(day.key)}: ${plural(day.count, "answer")}` : "No day chosen"} dayText={day && `${plural(day.count, "answer")} on ${read(day.key, { day: "numeric", month: "short" })}`}
      >
        <span className="block text-[30px] leading-none font-bold tracking-[-0.03em]"><Count value={shown ? shown.count : data.submissions} from={0} /></span>
        <span className="mt-1 block text-[13px] text-muted">{(shown ? shown.count : data.submissions) === 1 ? "answer" : "answers"} {shown ? `in ${read(`${month}-01`, { month: "long", year: "numeric" })}` : period}</span>
      </YearHorizon>
    </section>
  );
}
