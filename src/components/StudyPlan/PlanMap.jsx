import { Check } from "lucide-react";
import OrbitRing from "../ui/OrbitRing";

/** All parts of a plan at a glance. A ring closes with the share that is solved; a click opens the part. `parts` holds { title, solved, total }. */
export default function PlanMap({ parts, current, onOpen }) {
  return (
    <nav aria-label="Parts of the plan" className="card p-5 sm:p-6">
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-x-1.5 gap-y-3 justify-items-center">
        {parts.map(({ title, solved, total }, i) => {
          const done = total > 0 && solved === total;
          return (
            <li key={i}>
              <button
                type="button" onClick={() => onOpen(i)} title={title} aria-label={`${title}: ${solved} of ${total} solved`} aria-current={i === current ? "step" : undefined}
                className="group relative flex rounded-full transition-transform duration-200 hover:scale-110"
              >
                {done ? (
                  <span className="w-11 h-11 flex items-center justify-center"><span className="w-[34px] h-[34px] flex items-center justify-center rounded-full bg-success text-canvas"><Check size={16} strokeWidth={3.5} /></span></span>
                ) : (
                  <span className="relative w-11 h-11 flex items-center justify-center">
                    {solved > 0 ? <OrbitRing value={solved / total} size={44} stroke={3} color="var(--color-success)" label={`${solved} of ${total}`} className="!absolute inset-0" /> : <span className="absolute inset-[5px] rounded-full border border-line" />}
                    <span className={`relative flex items-center justify-center w-7 h-7 rounded-full text-[13px] font-semibold tabular-nums ${i === current ? "bg-brand text-brand-ink" : "text-muted group-hover:text-ink"}`}>{i + 1}</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
