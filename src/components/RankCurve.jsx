import { useRef } from "react";
import useWidth from "../hooks/useWidth";
import { bandCurve, MAX_MARKS, rankAtMarks } from "../utils/rank";

const LEFT = 58;
const RIGHT = 16;
const TOP = 18;
const BOTTOM = 30;
const RANKS = [[10, "10"], [100, "100"], [1000, "1,000"], [10000, "10,000"], [100000, "1 lakh"], [1000000, "10 lakh"]];
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -MAX_MARKS, End: MAX_MARKS };
const within = (marks) => Math.min(MAX_MARKS, Math.max(0, Math.round(marks)));

/**
 * What marks were worth: the higher the point, the better the rank. The soft band is how far shifts lie apart. The point can be pulled.
 * `goal` is { rank, marks } and puts a flag on the curve; `text` says the result for screen readers.
 */
export default function RankCurve({ marks, goal, text, onChange }) {
  const svg = useRef(null);
  const frame = useRef(null);
  const width = useWidth(frame);
  const height = width < 520 ? 240 : 290;
  const x = (value) => LEFT + (value / MAX_MARKS) * (width - LEFT - RIGHT);
  const [least, most] = [Math.log10(5), Math.log10(1600000)];
  const y = (rank) => TOP + ((Math.min(most, Math.max(least, Math.log10(rank))) - least) / (most - least)) * (height - TOP - BOTTOM);
  const band = bandCurve();
  const line = (points) => points.map(([value, rank]) => `${x(value).toFixed(1)} ${y(rank).toFixed(1)}`).join("L");
  const pull = (e) => onChange(within(((e.clientX - svg.current.getBoundingClientRect().left - LEFT) / (width - LEFT - RIGHT)) * MAX_MARKS));
  const you = [x(marks), y(rankAtMarks(marks))];
  const flag = [x(goal.marks), y(rankAtMarks(goal.marks))];

  return (
    <div ref={frame} style={{ height }}>
      {width > 0 && (
        <svg
          ref={svg} width={width} height={height} fill="none" className="curve" role="slider" tabIndex={0} aria-label="Your marks" aria-valuemin={0} aria-valuemax={MAX_MARKS} aria-valuenow={marks} aria-valuetext={text}
          onPointerDown={(e) => {
            if (e.button > 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pull(e);
          }}
          onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && pull(e)}
          onKeyDown={(e) => {
            if (!KEYS[e.key]) return;
            e.preventDefault();
            onChange(within(marks + KEYS[e.key]));
          }}
        >
          {RANKS.map(([rank, label]) => (
            <g key={rank}>
              <path d={`M${LEFT} ${y(rank)}H${width - RIGHT}`} stroke="var(--border-secondary)" />
              <text x={LEFT - 10} y={y(rank) + 4} textAnchor="end">{label}</text>
            </g>
          ))}
          {[0, 50, 100, 150, 200, 250, 300].map((value) => <text key={value} x={x(value)} y={height - 8} textAnchor="middle">{value}</text>)}
          <path d={`M${line(band.map(([value, best]) => [value, best]))}L${line(band.map(([value, , worst]) => [value, worst]).reverse())}Z`} fill="var(--brand-orange)" opacity="0.16" />
          <path d={`M${line(band.map(([value]) => [value, rankAtMarks(value)]))}`} stroke="var(--brand-orange)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

          <path d={`M${LEFT} ${flag[1]}H${flag[0]}V${height - BOTTOM}`} stroke="var(--text-tertiary)" strokeDasharray="2 5" />
          <circle cx={flag[0]} cy={flag[1]} r="5.5" fill="var(--bg-secondary)" stroke="var(--text-primary)" strokeWidth="2" />

          <path d={`M${you[0]} ${you[1]}V${height - BOTTOM}`} stroke="var(--brand-orange)" strokeWidth="1.5" />
          <circle cx={you[0]} cy={you[1]} r="11" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="4" className="curve-you" />
        </svg>
      )}
    </div>
  );
}
