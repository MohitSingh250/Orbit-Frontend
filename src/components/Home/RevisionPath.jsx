import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import useProgress from "../../hooks/useProgress";

const DAYS = [1, 3, 7, 15, 30];
// Each hop is wider and higher than the one before. The numbers are shares of the whole way.
const HOPS = [0.115, 0.145, 0.185, 0.24, 0.315];
const ENDS = HOPS.map((_, i) => HOPS.slice(0, i + 1).reduce((sum, hop) => sum + hop, 0));
const WIDTH = 1000;
const FLOOR = 170;

const hopStart = (i) => (i ? ENDS[i - 1] : 0);

/** The hop from landing `i` to the next one, drawn up to the share `t`. */
function hopPath(i, t = 1) {
  const from = hopStart(i) * WIDTH;
  const width = HOPS[i] * WIDTH;
  const top = 2 * 165 * (HOPS[i] / HOPS.at(-1));
  return `M${from} ${FLOOR}Q${from + (width / 2) * t} ${FLOOR - top * t} ${from + width * t} ${FLOOR - 2 * top * t * (1 - t)}`;
}

/** A wrong answer comes back like a ball: five hops, each one longer, until it stays solved. */
export default function RevisionPath() {
  const box = useRef(null);
  const [seen, setSeen] = useState(false);
  const progress = useProgress(seen, 3200);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.6 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const hop = Math.max(0, ENDS.findIndex((end) => progress <= end));
  const inHop = Math.min(1, (progress - hopStart(hop)) / HOPS[hop]);
  const lift = (165 * (HOPS[hop] / HOPS.at(-1)) * 4 * inHop * (1 - inHop)) / FLOOR;

  return (
    <div ref={box} className="card px-7 pt-8 pb-6 sm:px-14 sm:pt-10 sm:pb-8" role="img" aria-label="A wrong answer comes back after 1, 3, 7, 15 and 30 days">
      <div className="relative h-[90px] sm:h-[170px]">
        <svg viewBox={`0 0 ${WIDTH} ${FLOOR}`} preserveAspectRatio="none" fill="none" className="absolute inset-0 w-full h-full overflow-visible">
          <path d={`M0 ${FLOOR}H${WIDTH}`} stroke="var(--border-primary)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          {HOPS.map((_, i) => <path key={i} d={hopPath(i)} stroke="var(--border-primary)" strokeWidth="1.5" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" />)}
          {progress > 0 && HOPS.map((_, i) => i <= hop && <path key={i} d={hopPath(i, i < hop ? 1 : inHop)} stroke="var(--brand-orange)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {progress < 1 && (
          <span className="absolute w-3.5 h-3.5 -ml-[7px] -mb-[7px] rounded-full bg-brand" style={{ left: `${progress * 100}%`, bottom: `${lift * 100}%` }} />
        )}
        <Stop at={0} className="bg-danger text-canvas"><X size={15} strokeWidth={3} /></Stop>
        {ENDS.map((end, i) => {
          const last = i === ENDS.length - 1;
          const reached = progress >= end - 0.001;
          if (last) return <Stop key={end} at={end} className={reached ? "bg-success text-canvas" : "bg-surface border-[1.5px] border-faint text-faint"}><Check size={15} strokeWidth={3} /></Stop>;
          return <Stop key={end} at={end} small className={reached ? "bg-ink" : "bg-surface border-[1.5px] border-faint"} />;
        })}
      </div>
      <div className="relative mt-5 h-10 text-sm text-muted">
        <span className="absolute left-0 -translate-x-1/2 text-center leading-tight">Wrong<span className="max-sm:hidden"> answer</span></span>
        {DAYS.map((day, i) => (
          <span key={day} className="absolute -translate-x-1/2 text-center leading-tight whitespace-nowrap" style={{ left: `${ENDS[i] * 100}%` }}>
            <b className="block sm:inline font-semibold text-ink">{day}</b> {day === 1 ? "day" : "days"}
          </span>
        ))}
      </div>
    </div>
  );
}

const Stop = ({ at, small, className, children }) => (
  <span
    className={`absolute bottom-0 -translate-x-1/2 translate-y-1/2 inline-flex items-center justify-center rounded-full transition-colors duration-300 ${small ? "w-3.5 h-3.5" : "w-7 h-7"} ${className}`}
    style={{ left: `${at * 100}%` }}
  >
    {children}
  </span>
);
