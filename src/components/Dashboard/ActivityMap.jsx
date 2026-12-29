import { useLayoutEffect, useMemo, useRef } from "react";
import useWidth from "../../hooks/useWidth";
import { plural } from "../../utils/format";
import { utc } from "../../utils/year";

const [GAP, MONTH_GAP, LABELS] = [2.5, 5, 22]; // between days, extra between months, and the row with the names of the months
const [LEAST, MOST, SCROLLED] = [10, 16, 13]; // How wide a column may be. Where a year does not fit, the columns are SCROLLED wide and the map can be scrolled.
const KEYS = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1 };
const read = (key, options) => utc(key).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });
const longDay = (key) => read(key, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

/** What the tooltip says about a day. */
const factsOf = (day) => [day.count > 0 && day.right > 0 && `${day.right} right`, day.daily && "Problem of the day solved"].filter(Boolean).join(" · ");

/**
 * A year of answers: one square for each day, darker with more answers. `run` is [first, last] day of a run to show alone.
 * The day that is pointed at, or chosen with the arrow keys, is `chosen`.
 */
export default function ActivityMap({ days, months, columns, today, run, chosen, onChoose, label }) {
  const frame = useRef(null);
  const scroller = useRef(null);
  const width = useWidth(frame);
  const gaps = (months.length - 1) * MONTH_GAP;
  const fitting = (width + GAP - gaps) / columns;
  const pitch = fitting < LEAST ? SCROLLED : Math.min(MOST, fitting);
  const size = pitch - GAP;
  const whole = columns * pitch + gaps - GAP;
  const height = LABELS + 7 * pitch - GAP;
  const xOf = (day) => day.col * pitch + day.block * MONTH_GAP;
  const index = useMemo(() => new Map(days.map((d, i) => [d.key, i])), [days]);
  const at = chosen && days[index.get(chosen)];

  // On a phone the newest days are what a student wants to see first.
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [width, days]);

  const point = (e) => onChoose(e.target.dataset?.day || null);
  const onKeyDown = (e) => {
    if (e.key === "Escape") return onChoose(null);
    if (!KEYS[e.key]) return undefined;
    e.preventDefault();
    const now = at ? index.get(chosen) + KEYS[e.key] : Math.min(days.length - 1, index.get(today) ?? days.length - 1);
    const next = Math.min(days.length - 1, Math.max(0, now));
    const box = scroller.current;
    const x = xOf(days[next]);
    if (x < box.scrollLeft || x + size > box.scrollLeft + box.clientWidth) box.scrollLeft = x - box.clientWidth / 2;
    return onChoose(days[next].key);
  };

  // The tooltip stays inside the card, also at the first and the last month.
  const scrolled = scroller.current?.scrollLeft || 0;
  const tipX = at ? xOf(at) + size / 2 - scrolled : 0;
  return (
    <div ref={frame} className="relative">
      <div
        ref={scroller} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={Math.max(...days.map((d) => d.count))} aria-valuenow={at ? at.count : 0}
        aria-valuetext={at ? `${longDay(at.key)}: ${plural(at.count, "answer")}. ${factsOf(at)}` : "No day chosen"}
        onKeyDown={onKeyDown} onBlur={() => onChoose(null)} onScroll={() => chosen && onChoose(null)} className="overflow-x-auto no-scrollbar rounded-md"
      >
        <svg width={whole} height={height} aria-hidden="true" className="activity-map block" data-focus={run ? "" : undefined} onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && onChoose(null)}>
          {width > 0 && days.map((day) => (
            <rect
              key={day.key} data-day={day.key} data-step={day.key > today ? "later" : day.step} data-run={run && day.key >= run[0] && day.key <= run[1] ? "" : undefined}
              x={xOf(day)} y={day.row * pitch} width={size} height={size} rx={Math.min(3, size * 0.26)}
              className={day.key === chosen ? "is-chosen" : day.key === today ? "is-today" : undefined} style={{ animationDelay: `${day.col * 7}ms` }}
            />
          ))}
          {months.map((month, i) => {
            const cells = month.last - month.first + 1;
            // Two days of a month at the edge have no room for a name.
            return cells >= 3 && <text key={month.key} x={((month.first + month.last + 1) / 2) * pitch + i * MONTH_GAP - GAP / 2} y={height - 3} textAnchor="middle">{read(`${month.key}-01`, { month: "short" }).slice(0, 3)}</text>;
          })}
        </svg>
      </div>
      {at && (
        <div role="presentation" className="chart-tip -translate-y-full" style={{ top: at.row * pitch - 8, left: Math.min(Math.max(0, tipX - 100), Math.max(0, width - 200)), width: 200 }}>
          <p className="font-semibold">{at.count ? plural(at.count, "answer") : "No answers"}</p>
          <p className="text-muted">{longDay(at.key)}</p>
          {factsOf(at) && <p className="mt-1 text-muted">{factsOf(at)}</p>}
        </div>
      )}
    </div>
  );
}
