import { useEffect, useState } from "react";

/** A thin progress bar that fills up when it appears. `value` goes from 0 to 1; `mark` puts a small line at another value. */
export default function Bar({ value = 0, mark, color = "var(--brand-orange)", label, className = "" }) {
  const share = Math.min(1, Math.max(0, Number(value) || 0));
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(share));
    return () => cancelAnimationFrame(frame);
  }, [share]);

  return (
    <div role="img" aria-label={label || `${Math.round(share * 100)}%`} className={`relative h-1.5 ${className}`}>
      <div className="h-full rounded-full bg-fill-hover overflow-hidden">
        <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: `${shown * 100}%`, backgroundColor: color }} />
      </div>
      {mark > 0 && <span className="absolute -inset-y-[3px] w-0.5 -ml-px rounded-full bg-ink" style={{ left: `${mark * 100}%` }} />}
    </div>
  );
}
