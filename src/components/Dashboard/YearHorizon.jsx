import { useMemo, useRef } from "react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { scatter } from "../../utils/stars";
import { monthOf, utc } from "../../utils/year";

const TOP = 30; // Room for the label of a day above the longest ray
const STARS = scatter(60);
const LENS = 30; // How far the lens reaches to each side, in pixels
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
const nameOf = (month) => utc(`${month.key}-01`).toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }).slice(0, 3);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** How long the ray of a day is. */
const reach = (day, longest) => 4 + (longest - 12) * day.share ** 1.6;

/** The top of a very large planet that fills the width. `at` goes from 0 on the left to 1 on the right. */
function horizon(width) {
  const phone = width < 560;
  const rise = phone ? width * 0.2 : 62;
  const longest = phone ? 50 : 60;
  const radius = (width ** 2 / 4 + rise ** 2) / (2 * rise);
  const wide = Math.asin((width / 2 - 6) / (radius + longest + 6)); // So the longest ray at the edge still fits
  const top = TOP + longest;
  const point = (at, r) => {
    const angle = wide * (2 * at - 1);
    return [width / 2 + (radius + r) * Math.sin(angle), top + radius - (radius + r) * Math.cos(angle)];
  };
  return { point, radius, wide, longest, top, height: top + rise + 44 };
}

/**
 * A year as a sunrise: one ray for each day over the edge of a planet, longer when more was sent in. The rays grow around the mouse.
 * `day` is the chosen day or null, `month` marks one month, `run` is drawn on the edge itself. `children` stand on the planet.
 */
export default function YearHorizon({ days, months, today, day, month, run, onDay, onMonth, label, valueText, dayText, children }) {
  const frame = useRef(null);
  const [bright, quiet] = [useRef(null), useRef(null)];
  const lens = useRef({ at: 0.5, power: 0 });
  const width = useWidth(frame);
  const view = useMemo(() => horizon(width || 700), [width]);
  const past = useMemo(() => days.filter((d) => d.key <= today), [days, today]);
  const last = past.at(-1);
  const { point, height, longest, top, wide, radius } = view;

  useFrame(frame, ({ time, passed, still }) => {
    if (!bright.current) return; // Not measured yet
    const now = lens.current;
    now.power = still ? Number(Boolean(day)) : now.power + (Number(Boolean(day)) - now.power) * Math.min(1, passed * 10);
    if (day) now.at = still || now.power < 0.05 ? day.at : now.at + (day.at - now.at) * Math.min(1, passed * 18);
    const lines = ["", ""];
    for (const d of past) {
      if (!d.count) continue;
      const risen = still ? 1 : 1 - (1 - clamp(time * 1.5 - d.at * 0.9, 0, 1)) ** 3;
      const near = Math.exp(-((((d.at - now.at) * width) / LENS) ** 2)) * now.power;
      const breath = still ? 0 : 0.05 * Math.sin(time * 1.7 + d.at * 26);
      const length = Math.min(longest + 6, reach(d, longest) * (1 + breath) + near * 16) * risen;
      const [[x1, y1], [x2, y2]] = [point(d.at, 3), point(d.at, 3 + length)];
      lines[month && monthOf(d.key) !== month ? 1 : 0] += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    bright.current.setAttribute("d", lines[0] || "M0 0");
    quiet.current.setAttribute("d", lines[1] || "M0 0");
  });

  const dayAt = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left;
    // Down on the planet nobody is looking for a day.
    if (e.clientY - box.top > point(x / width, -34)[1]) return null;
    const angle = Math.asin(clamp((x - width / 2) / radius, -1, 1));
    const at = (angle / wide + 1) / 2;
    return past.reduce((near, d) => (Math.abs(d.at - at) < Math.abs(near.at - at) ? d : near), last);
  };
  const onKeyDown = (e) => {
    const index = day ? past.indexOf(day) : past.length;
    const next = { Home: 0, End: past.length - 1, PageUp: index - 30, PageDown: index + 30 }[e.key];
    if (e.key === "Escape") return onDay(null);
    if (next === undefined && !KEYS[e.key]) return undefined;
    e.preventDefault();
    return onDay(past[clamp(next ?? index + KEYS[e.key], 0, past.length - 1)]);
  };

  const arc = (from, to, r) => `M${point(from, r).join(" ")}A${radius + r} ${radius + r} 0 0 1 ${point(to, r).join(" ")}`;
  const chosen = day && [point(day.at, 0), point(day.at, Math.min(longest + 6, day.count ? reach(day, longest) + 16 : 10))];

  return (
    <div ref={frame} className="relative overflow-hidden" style={{ height }}>
      <div
        role="slider" tabIndex={0} aria-label={label} aria-valuemin={1} aria-valuemax={past.length} aria-valuenow={day ? past.indexOf(day) + 1 : past.length} aria-valuetext={valueText}
        onKeyDown={onKeyDown} onBlur={() => onDay(null)} className="absolute inset-0 !-outline-offset-2"
      >
        {width > 0 && (
          <svg
            width={width} height={height} fill="none" aria-hidden="true" className="block select-none touch-pan-y"
            onPointerMove={(e) => onDay(dayAt(e))} onPointerDown={(e) => onDay(dayAt(e))} onPointerLeave={(e) => e.pointerType === "mouse" && onDay(null)}
          >
            <rect width={width} height={height} fill="transparent" />
            {STARS.map(([x, y, r]) => <circle key={x} cx={x * width} cy={y * (top + 20)} r={r} fill="var(--text-tertiary)" opacity="0.4" />)}
            <circle cx={width / 2} cy={top + radius} r={radius} fill="var(--bg-tertiary)" stroke="var(--border-primary)" strokeWidth="1.5" />
            <path ref={quiet} stroke="var(--year-ray)" strokeWidth="1.5" strokeLinecap="round" opacity="0.2" />
            <path ref={bright} stroke="var(--year-ray)" strokeWidth={width < 560 ? 0.9 : 1.6} strokeLinecap="round" />
            {run && <path d={arc(run[0].at, run[1].at, -5)} stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />}
            {chosen ? (
              <g>
                <line x1={chosen[0][0]} y1={chosen[0][1]} x2={chosen[1][0]} y2={chosen[1][1]} stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" />
                <circle cx={chosen[1][0]} cy={chosen[1][1]} r="4" fill="var(--text-primary)" />
              </g>
            ) : (
              <g transform={`translate(${point(last.at, 0).join(" ")})`}>
                <circle r="4" stroke="var(--brand-orange)" strokeWidth="1.5" className="planet-call" />
                <circle r="4.5" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="2" />
              </g>
            )}
          </svg>
        )}
        {day && <span className="absolute -translate-x-1/2 -translate-y-full px-2 py-1 rounded-md bg-ink text-canvas text-xs font-semibold whitespace-nowrap pointer-events-none" style={{ left: clamp(chosen[1][0], 72, width - 72), top: chosen[1][1] - 9 }}>{dayText}</span>}
      </div>

      <div role="group" aria-label="Month">
        {width > 0 && months.filter((m) => m.last - m.first > 12).map((m) => {
          const [left, y] = point(m.at, -19);
          return (
            <button
              key={m.key} type="button" aria-pressed={month === m.key} aria-label={m.label} title={m.label} onClick={() => onMonth(month === m.key ? null : m.key)}
              className="absolute px-1 py-1 rounded text-[11px] sm:text-xs leading-none font-medium text-faint hover:text-ink aria-pressed:text-brand-text aria-pressed:font-bold" style={{ left, top: y, transform: `translate(-50%, -50%) rotate(${wide * (2 * m.at - 1)}rad)` }}
            >
              {width < 560 ? nameOf(m)[0] : nameOf(m)}
            </button>
          );
        })}
      </div>
      <div className="absolute inset-x-0 text-center pointer-events-none" style={{ top: top + 34 }}>{children}</div>
    </div>
  );
}
