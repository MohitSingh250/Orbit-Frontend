import { useEffect, useMemo, useState } from "react";
import api from "../../api";
import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";
import { layoutYear, longestRun, utc } from "../../utils/year";
import ActivityMap from "./ActivityMap";

const shortDay = (key) => utc(key).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** What a student sent in on every India day: the past year, or one calendar year. */
export default function YearCard({ userId }) {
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
  if (!data) return <div className="skeleton h-[154px]" role="status" aria-label="Loading activity" />;

  const alone = run && { onPointerEnter: () => setShowRun(true), onPointerLeave: () => setShowRun(false), title: `${shortDay(run[0])} to ${shortDay(run[1])}` };
  const [answers, word] = plural(data.submissions, "answer").split(" ");
  const period = year ? `in ${year}` : "in the past year";
  return (
    <section aria-label="Activity" className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-muted">
        <h2 className="flex-1 min-w-0 text-[14.5px] font-normal text-muted tracking-normal"><b className="text-[17px] font-semibold text-ink">{answers}</b> {word} {period}</h2>
        <div className="flex gap-5 max-sm:order-last max-sm:w-full">
          <p>Active days <b className="ml-0.5 font-semibold text-ink">{data.activeDays}</b></p>
          <p {...alone}>Longest streak <b className="ml-0.5 font-semibold text-ink">{data.maxStreak}</b></p>
        </div>
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Period" className="input !w-auto !min-h-[30px] !py-0 !text-[13px] max-md:!text-[16px] max-md:!min-h-[38px] !rounded-lg">
          <option value="">Past year</option>
          {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      {failed && <p className="mb-3 text-[13px] text-danger">Could not load that year.</p>}
      <ActivityMap {...layout} today={istDay()} run={showRun ? run : null} chosen={day} onChoose={setDay} label={`${plural(data.submissions, "answer")} on ${plural(data.activeDays, "day")} ${period}`} />
    </section>
  );
}
