import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import useChartTip from "../hooks/useChartTip";
import { istDay } from "../utils/day";

const CELL = 10;
const STEP = 12.5;
const MONTH_GAP = 9;
const LEVELS = [0, 1, 2, 3, 4];
const levelOf = (count) => (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4);
const fill = (level) => `var(--heatmap-level-${level})`;

const utc = (key) => new Date(`${key}T00:00:00Z`);
const format = (key, options) => utc(key).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

/** Months stand apart; inside a month each column is a week that starts on Sunday. */
function layout({ from, to, days }) {
  const cells = [];
  const labels = [];
  let x = 0;
  let column = 0;
  let month = null;
  for (const day = utc(from); day <= utc(to); day.setUTCDate(day.getUTCDate() + 1)) {
    const key = day.toISOString().slice(0, 10);
    const row = day.getUTCDay();
    if (month !== key.slice(0, 7)) {
      if (month) x += (column + 1) * STEP + MONTH_GAP;
      month = key.slice(0, 7);
      column = 0;
      labels.push({ key: month, text: format(key, { month: "short" }), x, width: CELL });
    } else if (row === 0) {
      column += 1;
      labels.at(-1).width = column * STEP + CELL;
    }
    cells.push({ key, x: x + column * STEP, y: row * STEP, count: days[key] || 0 });
  }
  return { cells, labels, width: x + column * STEP + CELL };
}

/** Submissions per India day: the past year, or one calendar year. */
export default function ActivityHeatmap({ userId, currentStreak }) {
  const [year, setYear] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const scroller = useRef(null);
  const { tip, tipFor } = useChartTip();

  useEffect(() => {
    let current = true;
    setLoading(true);
    setFailed(false);
    api.get(`/users/${userId}/activity`, { params: year ? { year } : {} })
      .then((res) => current && setData(res.data))
      .catch(() => current && setFailed(true))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [userId, year]);

  const chart = useMemo(() => data && layout(data), [data]);
  const today = istDay();

  // On a phone the chart is wider than the screen, so start at the newest days.
  useEffect(() => {
    if (scroller.current && data) scroller.current.scrollLeft = data.to >= today ? scroller.current.scrollWidth : 0;
  }, [data, today]);

  if (failed && !data) return <p className="text-sm text-[var(--text-tertiary)]">Could not load the activity. Refresh the page to try again.</p>;
  if (!data) return <div className="h-[150px] animate-pulse rounded-lg bg-[var(--bg-tertiary)]/50" role="status" aria-label="Loading activity" />;

  const period = year ? `in ${year}` : "in the past one year";

  return (
    <section aria-label="Submission activity">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-4">
        <h2 className="text-sm font-normal text-[var(--text-secondary)]">
          <b className="text-lg font-semibold text-[var(--text-primary)]">{data.submissions.toLocaleString()}</b> {data.submissions === 1 ? "submission" : "submissions"} {period}
        </h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
          <span>Total active days: <b className="text-[var(--text-primary)]">{data.activeDays}</b></span>
          <span>Max streak: <b className="text-[var(--text-primary)]">{data.maxStreak}</b></span>
          {currentStreak > 0 && <span>Current streak: <b className="text-[var(--text-primary)]">{currentStreak}</b></span>}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Period"
            className="bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-md px-2 py-1.5 outline-none cursor-pointer"
          >
            <option value="">Current</option>
            {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {failed && <p className="mb-2 text-xs text-[var(--color-error)]">Could not load that year.</p>}
      <div ref={scroller} className={`overflow-x-auto pb-1 transition-opacity ${loading ? "opacity-50" : ""}`}>
        <svg
          viewBox={`0 0 ${chart.width} ${7 * STEP + 16}`}
          className="block w-full min-w-[680px]"
          role="img"
          aria-label={`${plural(data.submissions, "submission")} on ${plural(data.activeDays, "day")} ${period}, longest streak ${plural(data.maxStreak, "day")}`}
        >
          {chart.cells.map(({ key, x, y, count }) => {
            const future = key > today;
            return (
              <rect
                key={key} x={x} y={y} width={CELL} height={CELL} rx="2"
                fill={fill(levelOf(count))}
                opacity={future ? 0.35 : 1}
                className={future ? undefined : "hover:stroke-[var(--text-secondary)]"}
                {...(future ? {} : tipFor(`${count ? plural(count, "submission") : "No submissions"} on ${format(key, { month: "short", day: "numeric", year: "numeric" })}`))}
              />
            );
          })}
          {chart.labels.map(({ key, text, x, width }) =>
            width > 2 * STEP && (
              <text key={key} x={x + width / 2} y={7 * STEP + 11} textAnchor="middle" fontSize="9" fill="var(--text-tertiary)">{text}</text>
            )
          )}
        </svg>
      </div>

      <div className="flex items-center justify-end gap-1 mt-2 text-[11px] text-[var(--text-tertiary)]">
        <span className="mr-1">Less</span>
        {LEVELS.map((level) => <span key={level} className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: fill(level) }} />)}
        <span className="ml-1">More</span>
      </div>
      {tip}
    </section>
  );
}
