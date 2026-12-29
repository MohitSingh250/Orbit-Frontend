import { useEffect, useState } from "react";
import { levelOf, nextLevel, points, toNext, wayThrough } from "../../utils/rating";

/** The way from the start of a level to the next one. With `before`, the last step is drawn in its own colour. */
export default function LevelBar({ rating, before, className = "" }) {
  const level = levelOf(rating);
  const next = nextLevel(rating);
  const [now, old] = [wayThrough(rating, level), before === undefined ? null : wayThrough(before, level)];
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const solid = old === null ? now : Math.min(now, old);
  const step = old === null ? 0 : Math.abs(now - old);
  return (
    <div className={className}>
      <div role="img" aria-label={`${points(rating)}, ${toNext(rating)}`} className="relative h-2 rounded-full bg-fill-hover overflow-hidden">
        <span className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ease-out" style={{ width: `${shown ? solid * 100 : 0}%`, backgroundColor: level.color }} />
        {step > 0 && <span className={`absolute inset-y-0 border-l-2 border-surface transition-[width] delay-500 duration-700 ease-out ${now > old ? "bg-success" : "bg-danger/70"}`} style={{ left: `${solid * 100}%`, width: `${shown ? step * 100 : 0}%` }} />}
      </div>
      <p className="mt-1.5 flex justify-between gap-3 text-[13px] text-muted">
        <span>{toNext(rating)}</span>{next && <span className="text-faint">{points(next.from)}</span>}
      </p>
    </div>
  );
}
