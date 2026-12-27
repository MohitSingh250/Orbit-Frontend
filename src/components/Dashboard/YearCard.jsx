import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";
import { layoutYear, longestRun } from "../../utils/year";
import Count from "../ui/Count";
import YearWheel from "./YearWheel";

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
  if (!data) return <div className="skeleton h-[380px]" role="status" aria-label="Loading activity" />;

  const best = days.reduce((top, d) => (d.count > (top?.count || 0) ? d : top), null);
  const most = Math.max(1, ...months.map((m) => m.count));
  const period = year ? `in ${year}` : "in the past year";
  const shownMonth = months.find((m) => m.key === month);
  const [count, words, note] = day
    ? [day.count, day.count === 1 ? "answer" : "answers", longDay(day.key)]
    : shownMonth
      ? [shownMonth.count, shownMonth.count === 1 ? "answer" : "answers", read(`${month}-01`, { month: "long", year: "numeric" })]
      : [data.submissions, data.submissions === 1 ? "answer" : "answers", period];
  const facts = [
    ["Active days", data.activeDays],
    ["Longest streak", <>{plural(data.maxStreak, "day")}{run && <i aria-hidden="true" className="ml-2 inline-block w-5 h-[3px] rounded-full align-middle" style={{ backgroundColor: "var(--gold)" }} />}</>],
    currentStreak > 0 ? ["Current streak", plural(currentStreak, "day")] : null,
    best ? ["Busiest day", <>{best.count} <span className="font-normal text-[13px] text-faint">on {read(best.key, { day: "numeric", month: "short" })}</span></>] : null,
  ].filter(Boolean);

  return (
    <section aria-label="Activity" className="grid gap-x-12 gap-y-8 items-center md:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className={`transition-opacity ${loading ? "opacity-50" : ""}`}>
        <YearWheel
          days={days} months={months} today={today} day={day} month={month} run={run} onDay={setDay}
          label={`${plural(data.submissions, "answer")} on ${plural(data.activeDays, "day")} ${period}`}
          valueText={day ? `${longDay(day.key)}: ${plural(day.count, "answer")}` : "No day chosen"}
        >
          <span className="text-[34px] sm:text-[42px] leading-none font-bold tracking-[-0.03em] tabular-nums">{day || shownMonth ? count.toLocaleString("en-IN") : <Count value={count} from={0} />}</span>
          <span className="mt-1.5 text-sm font-medium">{words}</span>
          <span className="text-[13px] text-muted">{note}</span>
        </YearWheel>
      </div>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg">{year ? `The year ${year}` : "The past year"}</h2>
          <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Period" className="input !w-auto !min-h-[34px] !py-1">
            <option value="">Past year</option>
            {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <p className="mt-1 text-sm text-muted">Every ray is one day. The longer it is, the more was answered.</p>
        {failed && <p className="mt-2 text-[13px] text-danger">Could not load that year.</p>}

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
          {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-faint">{label}</dt><dd className="text-lg font-semibold tabular-nums">{value}</dd></div>)}
        </dl>

        <div role="group" aria-label="Month" className="mt-7 flex items-end gap-[3px] sm:gap-1.5 h-[104px]">
          {months.map((m) => {
            const name = read(`${m.key}-01`, { month: "long", year: "numeric" });
            return (
              <button
                key={m.key} type="button" aria-pressed={month === m.key} aria-label={`${name}: ${plural(m.count, "answer")}`} title={`${name}: ${plural(m.count, "answer")}`}
                onClick={() => setMonth(month === m.key ? null : m.key)} className="group flex-1 min-w-0 h-full flex flex-col justify-end items-center gap-2 rounded-md"
              >
                <span className="w-full max-w-[22px] rounded-full bg-fill-hover transition-colors group-hover:bg-muted group-aria-pressed:!bg-brand" style={{ height: `${Math.max(6, (m.count / most) * 78)}px` }} />
                <span className="text-[11px] leading-none text-faint group-aria-pressed:font-bold group-aria-pressed:text-ink">{read(`${m.key}-01`, { month: "short" })[0]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
