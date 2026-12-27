import { FORMATS, clockTime, contestColor } from "../../utils/contest";

/**
 * A contest as an admit card: a stub with the day, and the card itself with `children`. The stub lifts a little under the
 * pointer. `stamp` is a short word like "Registered".
 */
export default function AdmitCard({ contest, stamp, children, className = "" }) {
  const day = new Date(contest.startTime);
  const say = (options) => day.toLocaleString(undefined, options);
  return (
    <span style={{ "--exam": contestColor(contest) }} className={`admit-card ${className}`}>
      <span className="admit-stub">
        <span className="text-[13px] font-semibold">{say({ weekday: "long" })}</span>
        <span className="my-1 text-[44px] leading-none font-semibold tracking-[-0.03em]">{day.getDate()}</span>
        <span className="text-[13px] text-muted">{say({ month: "long" })}</span>
      </span>
      <span className="admit-body">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5">
          <span className="flex items-center gap-2 text-[13px] font-medium text-muted">
            <span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full bg-[var(--exam)]" /> {[FORMATS[contest.format]?.label, clockTime(day)].filter(Boolean).join(", ")}
          </span>
          {stamp && <span className="admit-stamp">{stamp}</span>}
        </span>
        {children}
      </span>
    </span>
  );
}
