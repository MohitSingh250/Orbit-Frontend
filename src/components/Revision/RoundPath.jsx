import { Check } from "lucide-react";

const DAYS = [1, 3, 7, 15, 30];

/** The way out of the revision list: five rounds, further apart each time. A planet for every problem that waits for its round. */
export default function RoundPath({ rows }) {
  const waiting = DAYS.map((_, i) => rows.filter((row) => row.stage === i).length);
  const most = Math.max(1, ...waiting);
  const size = (i) => (waiting[i] ? 32 + 14 * Math.sqrt(waiting[i] / most) : 28);
  return (
    <section aria-label="Rounds" className="card p-5 sm:px-8 sm:py-7 mb-6">
      <ol className="relative flex items-start [--first:0.1] sm:[--first:0.05]">
        <li aria-hidden="true" className="absolute top-[26px] right-6 h-px bg-line" style={{ left: "calc((100% - 48px) * var(--first))" }} />
        {DAYS.map((days, i) => (
          <li key={days} className="relative min-w-0 basis-0 grow sm:grow-(--far) flex flex-col items-center text-center" style={{ "--far": i + 2 }}>
            <span className="relative h-[52px] flex items-center justify-center">
              <span
                className={`flex items-center justify-center rounded-full font-bold tabular-nums ${waiting[i] ? "bg-brand text-brand-ink" : "bg-surface border-[1.5px] border-line text-faint"}`}
                style={{ width: size(i), height: size(i), fontSize: waiting[i] ? 16 : 13 }}
              >
                {waiting[i]}
              </span>
            </span>
            <span className="mt-2 text-sm font-semibold whitespace-nowrap">{days}<span className="max-sm:hidden"> {days === 1 ? "day" : "days"}</span><span className="sm:hidden font-normal text-faint"> d</span></span>
            <span className="text-[13px] text-faint max-sm:hidden">{waiting[i] ? `${waiting[i]} waiting` : `Round ${i + 1}`}</span>
          </li>
        ))}
        <li className="relative w-12 shrink-0 flex flex-col items-center text-center">
          <span className="h-[52px] flex items-center justify-center"><span className="relative w-8 h-8 flex items-center justify-center rounded-full border-[1.5px] border-success bg-surface text-success"><Check size={16} strokeWidth={3} /></span></span>
          <span className="mt-2 text-sm font-semibold">Done</span>
        </li>
      </ol>
    </section>
  );
}
