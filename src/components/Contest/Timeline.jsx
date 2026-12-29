import { RATING_AFTER, contestTime } from "../../utils/contest";

/** The four moments of a contest with their real times, until its ratings are out. The part that is over is orange. */
export default function Timeline({ contest, now }) {
  const { startsAt, closesAt, resultsAt } = contest;
  const steps = [
    ["Registration", contest.me ? "You are registered" : now < closesAt ? "Open until the end" : "Closed", true],
    ["Start", contestTime(startsAt), now >= startsAt],
    ["End and results", contestTime(closesAt), now >= closesAt && !!resultsAt],
    ["Rating and coins", contestTime(closesAt + RATING_AFTER), false],
  ];
  const current = steps.findLastIndex(([, , done]) => done);
  // Between the start and the end the line shows how much of the contest is over.
  const part = current === 1 ? Math.min(1, (now - startsAt) / (closesAt - startsAt)) : 0;
  return (
    <ol aria-label="Timeline of this contest" className="grid sm:grid-cols-4">
      {steps.map(([title, text, done], i) => (
        <li key={title} aria-current={i === current ? "step" : undefined} className="relative flex sm:flex-col gap-4 sm:gap-3 max-sm:pb-6 max-sm:last:pb-0">
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="absolute max-sm:left-[8px] max-sm:top-5 max-sm:bottom-0 max-sm:w-0.5 sm:left-6 sm:right-1.5 sm:top-[8px] sm:h-0.5 rounded-full bg-line overflow-hidden">
              <span
                className="block w-full h-full bg-brand max-sm:origin-top sm:origin-left max-sm:[transform:scaleY(var(--part))] sm:[transform:scaleX(var(--part))]"
                style={{ "--part": i < current ? 1 : i === current ? part : 0 }}
              />
            </span>
          )}
          <span aria-hidden="true" className={`relative w-[18px] h-[18px] shrink-0 rounded-full border-2 ${i === current ? "border-brand bg-brand/25" : done ? "border-brand bg-brand" : "border-faint"}`}>
            {i === current && <span className="absolute inset-[3px] rounded-full bg-brand" />}
          </span>
          <span className="-mt-0.5 sm:mt-0 sm:pr-4">
            <span className={`block font-semibold leading-tight ${done ? "" : "text-muted"}`}>{title}</span>
            <span className="mt-1 block text-[13px] text-muted">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
