import { istDay } from "../../utils/day";
import { plural } from "../../utils/format";

const MIN_DAYS = 14;

/** The next days as a row, each with a dot for every problem that comes back then. A click shows only that day. */
export default function DayStrip({ rows, day, onChange }) {
  const counts = {};
  for (const row of rows) counts[istDay(row.dueAt)] = (counts[istDay(row.dueAt)] || 0) + 1;
  const last = Object.keys(counts).sort().at(-1);
  const days = [];
  for (let i = 1; i <= 31 && (i <= MIN_DAYS || days.at(-1) < last); i++) days.push(istDay(Date.now() + i * 864e5));

  return (
    <div role="group" aria-label="Day" className="chip-row flex gap-1.5 mb-4 overflow-x-auto no-scrollbar py-0.5">
      {days.map((key) => {
        const count = counts[key] || 0;
        const date = new Date(`${key}T00:00:00`);
        return (
          <button
            key={key} type="button" disabled={!count} aria-pressed={day === key} onClick={() => onChange(day === key ? null : key)}
            aria-label={`${date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}: ${plural(count, "problem")}`}
            className="shrink-0 w-[46px] h-[66px] flex flex-col items-center rounded-xl border border-transparent pt-2 text-muted transition enabled:border-line enabled:bg-surface enabled:text-ink enabled:hover:border-faint disabled:cursor-default disabled:opacity-60 aria-pressed:!border-brand aria-pressed:bg-brand/10"
          >
            <span className="text-[11px] leading-none">{date.toLocaleDateString("en-IN", { weekday: "short" })}</span>
            <span className="mt-1.5 text-[17px] leading-none font-semibold tabular-nums">{date.getDate()}</span>
            <span className="mt-auto mb-2 h-1.5 flex items-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: Math.min(count, 4) }, (_, i) => <i key={i} className="w-1.5 h-1.5 rounded-full bg-brand" />)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
