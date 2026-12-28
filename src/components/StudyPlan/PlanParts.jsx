import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import OrbitRing from "../ui/OrbitRing";
import { splitTitle } from "../../utils/plans";

/**
 * All parts of a plan on one line, down the side or across the top of a phone. A ring closes with the share that is solved.
 * `parts` holds { title, solved, total }, `current` is the part with the next problem and `open` the one on the page.
 */
export default function PlanParts({ parts, current, open, onOpen }) {
  const list = useRef(null);

  // The open part stays in sight, without moving the page.
  useEffect(() => {
    const box = list.current;
    const tab = box.children[open];
    box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2, top: tab.offsetTop - (box.clientHeight - tab.offsetHeight) / 2, behavior: "smooth" });
  }, [open]);

  const move = (e) => {
    const next = { ArrowDown: open + 1, ArrowRight: open + 1, ArrowUp: open - 1, ArrowLeft: open - 1, Home: 0, End: parts.length - 1 }[e.key];
    if (next === undefined || !parts[next]) return;
    e.preventDefault();
    onOpen(next);
    list.current.children[next].focus({ preventScroll: true });
  };

  return (
    <div ref={list} role="tablist" aria-label="Parts of the plan" onKeyDown={move} className="plan-parts">
      {parts.map(({ title, solved, total }, i) => {
        const done = total > 0 && solved === total;
        const [label, name] = splitTitle(title);
        return (
          <button
            key={i} type="button" role="tab" id={`part-${i}`} aria-controls="plan-part" aria-selected={i === open} tabIndex={i === open ? 0 : -1} aria-label={`${title}: ${solved} of ${total} solved`}
            title={title} onClick={() => onOpen(i)} data-done={done || undefined} className="plan-part"
          >
            <span className="relative w-9 h-9 shrink-0 grid place-items-center">
              {done ? <span className="w-7 h-7 grid place-items-center rounded-full bg-success text-canvas"><Check size={14} strokeWidth={3.5} /></span> : (
                <>
                  {solved > 0 ? <OrbitRing value={solved / total} size={36} stroke={2.5} color="var(--color-success)" label={`${solved} of ${total}`} className="!absolute inset-0" /> : <span className="absolute inset-1 rounded-full border border-line bg-surface" />}
                  <span className={`relative grid place-items-center w-6 h-6 rounded-full text-xs font-semibold tabular-nums ${i === current ? "bg-brand text-brand-ink" : "bg-surface"}`}>{i + 1}</span>
                </>
              )}
            </span>
            <span className="plan-part-words">
              <span className="block truncate font-medium text-sm">{name}</span>
              <span className="block text-xs text-faint">{label && `${label}, `}{solved} of {total}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
