import { FORMATS, clockTime, contestColor, contestPhase, contestTime } from "../../utils/contest";

/** "Live" or the colour of the exam, then the exam and the start. `dayShown`: the day is already next to it. */
export default function PhaseLabel({ contest, now, dayShown }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted">
      {contestPhase(contest, now) === "live"
        ? <span className="tag bg-danger/15 text-danger font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" /> Live</span>
        : <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: contestColor(contest) }} />}
      {[FORMATS[contest.format]?.label, (dayShown ? clockTime : contestTime)(contest.startTime)].filter(Boolean).join(" · ")}
    </p>
  );
}
