import { useState } from "react";
import { plural } from "../../utils/format";

const name = (date, weekday) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { weekday });
const MOST = 30; // The radius of the busiest day

/** The seven days of a week as planets: the bigger, the more was answered, and the filled part is what was right. A click names the numbers of one day. */
export default function WeekChart({ days }) {
  const most = Math.max(5, ...days.map((d) => d.answered));
  const best = days.reduce((a, b) => (b.answered > a.answered ? b : a));
  const [chosen, setChosen] = useState(null);
  const day = days.find((d) => d.date === chosen) || (best.answered > 0 ? best : null);
  return (
    <figure>
      <ol className="week">
        {days.map(({ date, answered, correct }) => {
          const r = answered ? 7 + (MOST - 7) * Math.sqrt(answered / most) : 3.5;
          return (
            <li key={date}>
              <button
                type="button" disabled={!answered} aria-pressed={day?.date === date} onClick={() => setChosen(date)} onPointerEnter={(e) => e.pointerType === "mouse" && answered > 0 && setChosen(date)}
                aria-label={`${name(date, "long")}: ${answered} answered, ${correct} right`} className="week-day"
              >
                <svg viewBox="-34 -34 68 68" fill="none" aria-hidden="true">
                  <circle r={r} fill={answered ? "var(--bg-hover)" : "var(--border-primary)"} />
                  {correct > 0 && <circle r={r * Math.sqrt(correct / answered)} fill="var(--brand-orange)" className="week-right" />}
                </svg>
                <span>{name(date, "short")}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <figcaption aria-live="polite" className="mt-2 text-center text-sm text-muted">
        {day ? <><b className="font-semibold text-ink">{name(day.date, "long")}:</b> {plural(day.answered, "answer")}, {day.correct} right. The filled part is what was right.</> : "No answers in this week."}
      </figcaption>
    </figure>
  );
}
