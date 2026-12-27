import { useRef, useState } from "react";

const CENTRE = 120;
const RADIUS = 90;
const LABELS = [1, 5, 10, 15, 20, 25, 30];
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/** Solved days that follow each other: [first, last]. */
const runsOf = (solved) =>
  [...solved].sort((a, b) => a - b).reduce((runs, day) => {
    const run = runs[runs.length - 1];
    if (run?.[1] === day - 1) run[1] = day;
    else runs.push([day, day]);
    return runs;
  }, []);

/**
 * One month as a dial, with its weeks as arcs inside. Every day is a small planet, solved days in a row are joined, and the big planet is the
 * chosen day: click a day, drag the planet around, or use the arrow keys.
 * `month` YYYY-MM with `count` days, `last` the last day that can be chosen, `today` its number or 0, `solved` a Set of numbers.
 */
export default function MonthOrbit({ month, count, last, today, solved, value, onPick, onStep, onMonth, label, valueText, children }) {
  const svg = useRef(null);
  const [hover, setHover] = useState(0);
  const [dragging, setDragging] = useState(false);

  const turn = (day) => ((day - 0.5) * 360) / count; // Degrees from the top
  const place = (day, radius) => {
    const angle = ((turn(day) - 90) * Math.PI) / 180;
    return [CENTRE + radius * Math.cos(angle), CENTRE + radius * Math.sin(angle)];
  };
  const dayAt = (e) => {
    const box = svg.current.getBoundingClientRect();
    const angle = (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180) / Math.PI + 90;
    return Math.min(count, Math.floor((((angle + 360) % 360) * count) / 360) + 1);
  };

  const onPointerDown = (e) => {
    const day = dayAt(e);
    if (e.button !== 0 || day > last) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setHover(0);
    onPick(day);
  };
  const onPointerMove = (e) => {
    const day = dayAt(e);
    if (dragging) {
      if (day <= last && day !== value) onPick(day);
    } else if (e.pointerType === "mouse") setHover(day <= last ? day : 0);
  };
  const stop = () => setDragging(false);

  const onKeyDown = (e) => {
    const action = {
      Home: () => onPick(1),
      End: () => onPick(last),
      PageUp: () => onMonth(-1),
      PageDown: () => onMonth(1),
    }[e.key] || (KEYS[e.key] && (() => onStep(KEYS[e.key])));
    if (!action) return;
    e.preventDefault();
    action();
  };

  const planet = solved.has(value) ? ["var(--gold)", "var(--gold-ink)"] : value === today ? ["var(--brand-orange)", "var(--brand-ink)"] : ["var(--text-primary)", "var(--bg-primary)"];
  const line = { cx: CENTRE, cy: CENTRE, r: RADIUS, fill: "none", pathLength: count, transform: `rotate(-90 ${CENTRE} ${CENTRE})` };
  const weeks = Array.from({ length: Math.ceil(count / 7) }, (_, w) => [w * 7 + 1, Math.min(count, w * 7 + 7)]);
  const move = { transition: `transform ${dragging ? "0.12s" : "0.5s"} var(--ease)` };
  const [hoverX, hoverY] = place(hover, RADIUS);

  return (
    <div className="relative mx-auto w-full max-w-[290px] aspect-square select-none">
      <div
        role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={last} aria-valuenow={value} aria-valuetext={valueText}
        onKeyDown={onKeyDown} className="absolute inset-0 rounded-full"
      >
        {/* touch-none has to be here: browsers ignore it on the parts of a drawing, and would scroll instead of drag */}
        <svg ref={svg} viewBox="0 0 240 240" aria-hidden="true" className="w-full h-full overflow-visible tabular-nums touch-none" textAnchor="middle" dominantBaseline="central">
          {/* The part of the month that is behind us */}
          <circle {...line} stroke="var(--border-primary)" strokeWidth="1.5" strokeDasharray={`${last === count ? count : last - 0.5} ${count}`} />
          <g key={month}>
            {/* The weeks: an arc fills up with the days that are solved in it */}
            {weeks.map(([a, b]) => {
              const share = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((d) => solved.has(d)).length / (b - a + 1);
              const arc = { cx: CENTRE, cy: CENTRE, r: 73, fill: "none", pathLength: count, strokeWidth: 2.5, strokeLinecap: "round", transform: `rotate(${turn(a - 0.12) - 90} ${CENTRE} ${CENTRE})` };
              const length = Math.max(0.05, b - a + 0.24);
              return (
                <g key={a}>
                  <circle {...arc} stroke="var(--border-primary)" strokeDasharray={`${length} ${count}`} />
                  {share > 0 && <circle {...arc} className="orbit-run" stroke="var(--gold)" strokeDasharray={`${length * share} ${count}`} />}
                </g>
              );
            })}
            {runsOf(solved).filter(([a, b]) => b > a).map(([a, b]) => (
              <circle key={`${a}-${b}`} {...line} className="orbit-run" stroke="var(--gold)" strokeWidth="3" strokeDasharray={`${b - a} ${count}`} strokeDashoffset={-(a - 0.5)} />
            ))}

            {Array.from({ length: count }, (_, i) => {
              const day = i + 1;
              const [cx, cy] = place(day, RADIUS);
              const near = hover ? Math.abs(day - hover) : 9;
              const look = day > last
                ? { r: 2, fill: "var(--border-primary)" }
                : solved.has(day)
                  ? { r: 5, fill: "var(--gold)" }
                  : day === today
                    ? { r: 4.5, fill: "var(--bg-primary)", stroke: "var(--brand-orange)", strokeWidth: 2 }
                    : { r: 3.75, fill: "var(--bg-primary)", stroke: "var(--text-tertiary)", strokeWidth: 1.5 };
              return <circle key={day} data-day={day} cx={cx} cy={cy} {...look} className="orbit-day" style={{ scale: near === 1 ? "1.35" : near === 2 ? "1.15" : undefined, animationDelay: `${i * 9}ms` }} />;
            })}
          </g>

          {LABELS.filter((day) => day <= count).map((day) => {
            const [x, y] = place(day, 112);
            return <text key={day} x={x} y={y} fontSize="10.5" fontWeight="500" fill="var(--text-tertiary)">{day}</text>;
          })}

          {hover > 0 && hover !== value && (
            <g key={hover} className="orbit-hover">
              <circle cx={hoverX} cy={hoverY} r="10.5" fill={solved.has(hover) ? "var(--gold)" : "var(--bg-hover)"} />
              <text x={hoverX} y={hoverY} fontSize="11" fontWeight="650" fill={solved.has(hover) ? "var(--gold-ink)" : "var(--text-primary)"}>{hover}</text>
            </g>
          )}

          <g style={{ ...move, transform: `rotate(${turn(value)}deg)`, transformOrigin: "120px 120px" }}>
            <g style={{ ...move, transform: `rotate(${-turn(value)}deg)`, transformOrigin: `120px ${CENTRE - RADIUS}px` }}>
              <circle cx={CENTRE} cy={CENTRE - RADIUS} r={dragging ? 14 : 12} fill={planet[0]} stroke="var(--bg-primary)" strokeWidth="3" style={{ transition: "r 0.2s var(--ease), fill 0.2s" }} />
              <text x={CENTRE} y={CENTRE - RADIUS} fontSize="11.5" fontWeight="700" fill={planet[1]}>{value}</text>
            </g>
          </g>

          {/* The whole band is the target, so nobody has to hit a small dot */}
          <circle
            cx={CENTRE} cy={CENTRE} r="95" fill="none" stroke="transparent" strokeWidth="48" pointerEvents="stroke"
            className={dragging ? "cursor-grabbing" : hover ? "cursor-pointer" : ""}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={stop} onPointerCancel={stop} onPointerLeave={() => setHover(0)}
          />
        </svg>
      </div>
      <div className="absolute inset-0 m-auto w-[130px] h-[130px] flex flex-col items-center justify-center text-center pointer-events-none">{children}</div>
    </div>
  );
}
