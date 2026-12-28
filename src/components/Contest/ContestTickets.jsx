import { Check } from "lucide-react";
import { FORMATS, clockTime, contestColor, contestPhase } from "../../utils/contest";
import { timeLeft } from "../../utils/day";

/** The contests that are open or still to come, as small tickets. The chosen one is shown under the lamp. */
export default function ContestTickets({ contests, chosen, now, onChoose }) {
  return (
    <div role="group" aria-label="Contests to come" className="stagger flex max-sm:grid max-sm:grid-cols-3 sm:flex-wrap gap-2 sm:gap-3">
      {contests.map((contest) => {
        const { _id, title, format, startTime, startsAt, closesAt, me } = contest;
        const day = new Date(startTime);
        const live = contestPhase(contest, now) === "live";
        const say = (options) => day.toLocaleString(undefined, options);
        return (
          <button key={_id} type="button" aria-pressed={_id === chosen} onClick={() => onChoose(_id)} style={{ "--exam": contestColor(contest) }} className="ticket">
            <span className="ticket-day">
              <span className="text-[12px] text-muted">{say({ weekday: "short" })}</span>
              <span className="text-[22px] leading-none font-semibold tracking-[-0.02em]">{day.getDate()}</span>
              <span className="text-[12px] text-muted">{say({ month: "short" })}</span>
            </span>
            <span className="ticket-text">
              <span className="block truncate text-[12px] min-[360px]:text-[13px] sm:text-[15px] font-semibold tracking-[-0.01em]">{FORMATS[format]?.label || title}</span>
              <span className="flex items-center gap-1.5 max-sm:justify-center text-[12px] sm:text-[13px] text-muted">
                {live && <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0 rounded-full bg-danger animate-pulse" />}
                <span className="truncate">{live ? <>Live<span className="max-sm:hidden">, {timeLeft(closesAt - now)} left</span></> : <><span className="max-sm:hidden">{clockTime(day)}, in </span>{timeLeft(startsAt - now)}</>}</span>
              </span>
            </span>
            {me && <span title="You are registered" className="ticket-mark"><Check size={13} strokeWidth={3.2} /><span className="sr-only">You are registered</span></span>}
          </button>
        );
      })}
    </div>
  );
}
