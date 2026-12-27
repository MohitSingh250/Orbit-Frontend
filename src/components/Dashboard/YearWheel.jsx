import { memo } from "react";
import { monthOf, TURN, utc } from "../../utils/year";

const CENTRE = 160;
const INNER = 104;
const LONGEST = 38;

const point = (angle, radius) => [CENTRE + radius * Math.sin(angle), CENTRE - radius * Math.cos(angle)];

const reach = (day) => INNER + 5 + LONGEST * day.share;

/** All rays. They draw again only when the period or the marked month changes. */
const Rays = memo(function Rays({ days, month, today }) {
  return (
    <g className="year-rays">
      {days.map((day) => {
        const dim = month && monthOf(day.key) !== month;
        if (!day.count) {
          const [cx, cy] = point(day.angle, INNER + 2);
          return <circle key={day.key} cx={cx} cy={cy} r="0.8" fill="var(--text-tertiary)" opacity={dim || day.key > today ? 0.25 : 0.6} />;
        }
        const [x1, y1] = point(day.angle, INNER + 1);
        const [x2, y2] = point(day.angle, reach(day));
        return <line key={day.key} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--year-ray)" strokeWidth="1.35" strokeLinecap="round" opacity={dim ? 0.18 : 0.45 + 0.55 * day.share} />;
      })}
    </g>
  );
});

const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/**
 * A year as a sun: one ray for each day, longer when more was sent in. Point at a ray, or use the arrow keys, to read its day.
 * `day` is the chosen day or null, `month` marks one month, `run` is drawn as an arc inside the rays.
 */
export default function YearWheel({ days, months, today, day, month, run, onDay, label, valueText, children }) {
  const past = days.filter((d) => d.key <= today);
  const last = past.at(-1);

  const dayAt = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 320 - CENTRE;
    const y = ((e.clientY - box.top) / box.height) * 320 - CENTRE;
    const distance = Math.hypot(x, y);
    if (distance < 84 || distance > 160) return null;
    const angle = (Math.atan2(x, -y) + TURN) % TURN;
    return past.reduce((near, d) => (Math.abs(d.angle - angle) < Math.abs(near.angle - angle) ? d : near), last);
  };
  const onKeyDown = (e) => {
    const index = day ? past.indexOf(day) : past.length;
    const next = { Home: 0, End: past.length - 1, PageUp: index - 30, PageDown: index + 30, Escape: null }[e.key];
    if (e.key === "Escape") return onDay(null);
    if (next === undefined && !KEYS[e.key]) return undefined;
    e.preventDefault();
    return onDay(past[Math.min(past.length - 1, Math.max(0, next ?? index + KEYS[e.key]))]);
  };

  const [tipX, tipY] = day ? point(day.angle, reach(day)) : [];
  const [footX, footY] = day ? point(day.angle, INNER) : [];
  const [nowX, nowY] = last ? point(last.angle, INNER - 7) : [];
  const arc = run && {
    from: point(run[0].angle, INNER - 7),
    to: point(run[1].angle, INNER - 7),
    large: run[1].angle - run[0].angle > Math.PI ? 1 : 0,
  };

  return (
    <div className="relative mx-auto w-full max-w-[380px] aspect-square">
      <div
        role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={past.length} aria-valuenow={day ? past.indexOf(day) + 1 : past.length} aria-valuetext={valueText}
        onKeyDown={onKeyDown} onBlur={() => onDay(null)} className="absolute inset-0 rounded-full"
      >
        <svg
          viewBox="0 0 320 320" fill="none" aria-hidden="true" className="w-full h-full overflow-visible select-none touch-pan-y"
          onPointerMove={(e) => onDay(dayAt(e))} onPointerDown={(e) => onDay(dayAt(e))} onPointerLeave={(e) => e.pointerType === "mouse" && onDay(null)}
        >
          <rect width="320" height="320" fill="transparent" />
          <Rays days={days} month={month} today={today} />
          {arc && <path d={`M${arc.from.join(" ")}A${INNER - 7} ${INNER - 7} 0 ${arc.large} 1 ${arc.to.join(" ")}`} stroke="var(--gold)" strokeWidth="2.5" strokeLinecap="round" />}
          {last && !day && <circle cx={nowX} cy={nowY} r="3.5" fill="var(--brand-orange)" />}
          {months.filter((m) => m.last - m.first > 12).map((m) => {
            const [x, y] = point(m.angle, 154);
            return (
              <text key={m.key} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight={month === m.key ? 700 : 500} fill={month === m.key ? "var(--text-primary)" : "var(--text-tertiary)"}>
                {utc(`${m.key}-01`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" })}
              </text>
            );
          })}
          {day && (
            <g>
              <line x1={footX} y1={footY} x2={tipX} y2={tipY} stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" />
              <circle cx={tipX} cy={tipY} r="4.5" fill="var(--text-primary)" stroke="var(--bg-secondary)" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>
      <div className="absolute inset-0 m-auto w-[52%] h-[40%] flex flex-col items-center justify-center text-center pointer-events-none">{children}</div>
    </div>
  );
}
