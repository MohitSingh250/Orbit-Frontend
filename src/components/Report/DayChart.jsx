import { plural } from "../../utils/format";
import { chartTop, dayName } from "../../utils/report";

/** The seven days as columns, the right answers below and the wrong ones on top of them. */
export default function DayChart({ days }) {
  const top = chartTop(days);
  return (
    <div className="rp-chart">
      {[top, top / 2, 0].map((line) => <span key={line} aria-hidden="true" style={{ "--y": line / top }}>{line}</span>)}
      <ol>
        {days.map(({ date, answered, correct }) => {
          const text = answered ? `${dayName(date)}: ${plural(answered, "question")}, ${correct} right` : `${dayName(date)}: no questions`;
          return (
            <li key={date} title={text}>
              <span className="sr-only">{text}</span>
              <i aria-hidden="true" style={{ height: `${(answered / top) * 100}%` }}>
                {answered > 0 && <b>{answered}</b>}
                {answered > correct && <s style={{ flexGrow: answered - correct }} />}
                {correct > 0 && <u style={{ flexGrow: correct }} />}
              </i>
              <small aria-hidden="true">{dayName(date, "short")}</small>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
