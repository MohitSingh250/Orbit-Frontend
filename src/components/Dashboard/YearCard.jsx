import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";
import { STEPS, layoutYear, longestRun, stepText, utc } from "../../utils/year";
import Count from "../ui/Count";
import StatRow from "../ui/StatRow";
import ActivityMap from "./ActivityMap";
import CardHead from "./CardHead";

const shortDay = (key) => utc(key).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** What a student sent in on every India day: the past year, or one calendar year. */
export default function YearCard({ userId, currentStreak }) {
  const [year, setYear] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState(null);
  const [showRun, setShowRun] = useState(false);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setFailed(false);
    api.get(`/users/${userId}/activity`, { params: year ? { year } : {} })
      .then((res) => {
        if (!current) return;
        setDay(null);
        setData(res.data);
      })
      .catch(() => current && setFailed(true))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [userId, year]);

  const layout = useMemo(() => (data ? layoutYear(data) : null), [data]);
  const run = useMemo(() => (layout ? longestRun(layout.days) : null), [layout]);

  if (failed && !data) return <p className="text-sm text-faint">Could not load the activity. Refresh the page to try again.</p>;
  if (!data) return <div className="skeleton h-[262px]" role="status" aria-label="Loading activity" />;

  const best = layout.days.reduce((a, b) => (b.count > a.count ? b : a));
  const alone = run && { onPointerEnter: () => setShowRun(true), onPointerLeave: () => setShowRun(false), title: `${shortDay(run[0])} to ${shortDay(run[1])}` };
  const period = year ? `in ${year}` : "in the past year";
  return (
    <section aria-label="Activity" className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
      <CardHead title="Activity">
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Period" className="input !w-auto !min-h-8 !py-0.5 !text-[13px] !rounded-lg">
          <option value="">Past year</option>
          {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </CardHead>
      {failed && <p className="mb-3 text-[13px] text-danger">Could not load that year.</p>}
      <StatRow
        stats={[
          ["Answers", <Count key="answers" value={data.submissions} from={0} />],
          ["Active days", data.activeDays, `of ${layout.days.filter((d) => d.key <= istDay()).length}`],
          ["Longest streak", data.maxStreak, data.maxStreak === 1 ? "day" : "days", alone],
          currentStreak !== undefined && ["Current streak", currentStreak, currentStreak === 1 ? "day" : "days"],
          best.count > 0 && ["Best day", best.count, shortDay(best.key)],
        ]}
      />
      <div className="mt-6">
        <ActivityMap {...layout} today={istDay()} run={showRun ? run : null} chosen={day} onChoose={setDay} label={`${plural(data.submissions, "answer")} on ${plural(data.activeDays, "day")} ${period}`} />
      </div>
      <p className="mt-3 flex items-center justify-end gap-1.5 text-[12px] text-faint" aria-hidden="true">
        <span className="mr-auto max-sm:hidden">One square is one day, midnight to midnight in India.</span>
        Fewer
        <svg width="66" height="12" className="activity-map">{STEPS.map((from, i) => <rect key={from} data-step={i} x={i * 13.5} width="11" height="11" rx="2.8"><title>{stepText(i)}</title></rect>)}</svg>
        More
      </p>
    </section>
  );
}
