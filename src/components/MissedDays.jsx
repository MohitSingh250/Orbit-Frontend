import { Check } from "lucide-react";
import useLoaded from "../hooks/useLoaded";
import { istDay } from "../utils/day";

const DAYS = 14;
const DAY = 86400000;
const say = (key, options) => new Date(key).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });

/** The last two weeks of daily problems. A day that was missed can be chosen, to go back to it. */
export default function MissedDays({ value, onChange }) {
  const { data } = useLoaded("/users/me/streak");
  if (!data) return null;
  const today = new Date(istDay()).getTime();
  const days = Array.from({ length: DAYS }, (_, i) => new Date(today - (DAYS - i) * DAY).toISOString().slice(0, 10));
  const done = new Set(data.dailyHistory);

  return (
    <ol aria-label="The last two weeks" className="grid grid-cols-7 sm:grid-cols-14 gap-y-3 max-sm:max-w-[320px]">
      {days.map((key) => {
        const name = say(key, { day: "numeric", month: "long" });
        return (
          <li key={key} className="flex flex-col items-center gap-1.5 text-xs text-faint">
            <span aria-hidden="true">{say(key, { weekday: "narrow" })}</span>
            {done.has(key)
              ? <span role="img" aria-label={`${name}, done`} title={name} className="w-8 h-8 grid place-items-center rounded-full bg-fill text-success"><Check size={15} strokeWidth={3} /></span>
              : <button type="button" onClick={() => onChange(key === value ? "" : key)} aria-pressed={key === value} aria-label={`${name}, missed`} title={name} className="missed-day">{Number(key.slice(8))}</button>}
          </li>
        );
      })}
    </ol>
  );
}
