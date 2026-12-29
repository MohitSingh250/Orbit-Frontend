import { useId, useMemo, useRef } from "react";
import useChartTip from "../../hooks/useChartTip";
import useWidth from "../../hooks/useWidth";
import { plural } from "../../utils/format";
import { LEVELS, levelOf, points } from "../../utils/rating";
import LevelMedal from "../Rating/LevelMedal";
import "../Rating/rating.css";

const [BAND, FEWEST] = [100, 7]; // the server counts students in steps of 100 points; the picture is at least 7 steps wide
const [TOP, BOTTOM, EDGE] = [48, 26, 60];
const SOFT = 78; // How far a group of students spreads to both sides, in points
const [MEDAL, ROOM] = [32, 36]; // the size of a medal, and the least distance between two numbers of the scale
const [NEAR, LIFT] = [18, 14]; // a medal that is this near to the student stands higher, so that both can be seen
const SIDES = [[28, -16], [-28, -16], [0, -38], [28, 22], [-28, 22]]; // where "You" may stand, from the point to the middle of the word

const spread = (from, to, count = 90) => Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1));

function Hill({ rating, highest, ranked, mine, buckets, height }) {
  const id = useId();
  const frame = useRef(null);
  const width = useWidth(frame);
  const { tip, tipFor } = useChartTip();

  const { first, last, high } = useMemo(() => {
    const steps = buckets.map((b) => b.from);
    for (let below = true; steps.length < FEWEST; below = !below) {
      if (below) steps.unshift(steps[0] - BAND);
      else steps.push(steps.at(-1) + BAND);
    }
    const [from, to] = [steps[0] - EDGE, steps.at(-1) + BAND + EDGE];
    const many = (value) => buckets.reduce((sum, b) => sum + b.count * Math.exp(-(((value - b.from - BAND / 2) / SOFT) ** 2)), 0);
    const most = Math.max(...spread(from, to, 200).map(many));
    return { first: from, last: to, high: (value) => many(value) / most };
  }, [buckets]);

  const base = height - BOTTOM;
  const xOf = (value) => ((value - first) / (last - first)) * width;
  const yOf = (value) => base - high(value) * (base - TOP);
  const ridge = (from, to) => spread(from, to).map((value) => `${xOf(value).toFixed(1)} ${yOf(value).toFixed(1)}`).join("L");
  const area = (from, to) => `M${ridge(from, to)}V${base}H${xOf(from)}Z`;
  const { color } = levelOf(rating);
  const [x, y] = [xOf(rating), yOf(rating)];
  const camps = LEVELS.filter((l) => l.from > first + 20 && l.from < last - 20).map((level) => {
    const at = xOf(level.from);
    return { level, x: at, y: yOf(level.from) - (ranked && Math.abs(at - x) < NEAR ? LIFT : 0) };
  });
  const numbers = camps.reduce((all, camp) => (all.length && camp.x - all.at(-1).x < ROOM ? all : [...all, camp]), []);
  // "You" stands on the first side where it covers neither the line of the hill nor a medal.
  const heightAt = (px) => yOf(first + (px / width) * (last - first));
  const [dx, dy] = SIDES.find(([sx, sy]) => {
    const [cx, cy] = [x + sx, y + sy];
    const line = [heightAt(cx - 14), heightAt(cx + 14)];
    const clear = Math.min(...line) > cy + 7 || Math.max(...line) < cy - 7;
    return clear && cx > 14 && cx < width - 14 && cy < base - 7 && camps.every((c) => Math.abs(c.x - cx) > 25 || Math.abs(c.y - 11 - cy) > 23);
  }) || SIDES[0];

  return (
    <div ref={frame} className="relative" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} fill="none" role="img" aria-label={buckets.map((b) => `${b.from} to ${b.from + BAND - 1}: ${plural(b.count, "student")}`).join(", ")} className="rating-chart block overflow-visible">
          <defs><linearGradient id={`${id}hill`} x1="0" x2="0" y1="0" y2="1"><stop style={{ stopColor: color }} stopOpacity="0.55" /><stop offset="1" style={{ stopColor: color }} stopOpacity="0.05" /></linearGradient></defs>
          <path d={area(first, last)} fill="color-mix(in srgb, var(--text-tertiary) 13%, transparent)" />
          <path d={`M${ridge(ranked ? rating : first, last)}`} stroke="var(--text-tertiary)" strokeWidth="1.5" opacity="0.7" />
          {ranked && (
            <g>
              <path d={area(first, rating)} fill={`url(#${id}hill)`} className="chart-area" />
              <path d={`M${ridge(first, rating)}`} pathLength="1" stroke={color} className="chart-line" />
              <path d={`M${x} ${y}V${base}`} stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
            </g>
          )}
          <path d={`M0 ${base}H${width}`} className="chart-grid" />
          {camps.map(({ level, x: at, y: top }) => <path key={level.id} d={`M${at} ${top}V${base}`} stroke="var(--border-primary)" />)}
          {numbers.map(({ level, x: at }) => <text key={level.id} x={at} y={height - 6} textAnchor="middle">{points(level.from)}</text>)}
          {buckets.filter((b) => b.count > 0).map(({ from, count }) => (
            <rect key={from} x={xOf(from)} y={TOP / 2} width={xOf(from + BAND) - xOf(from)} height={base - TOP / 2} fill="transparent" {...tipFor(`${points(from)} to ${points(from + BAND - 1)}, ${levelOf(from).name}: ${plural(count, "student")}`)} />
          ))}
        </svg>
      )}
      {/* The medals are not in the drawing, because Safari does not take the colour away from a part of one. */}
      {width > 0 && camps.map(({ level, x: at, y: top }) => (
        <span key={level.id} className="absolute flex pointer-events-none" style={{ left: at - MEDAL / 2, top: top - MEDAL + 5 }}><LevelMedal level={level} size={MEDAL} won={!ranked || level.from <= highest} /></span>
      ))}
      {width > 0 && ranked && (
        <svg width={width} height={height} aria-hidden="true" className="rating-chart absolute inset-0 overflow-visible pointer-events-none">
          <circle cx={x} cy={y} r="11" fill={color} opacity="0.2" />
          <circle cx={x} cy={y} r="5.5" fill={color} className="chart-now" />
          {mine && <text x={x + dx} y={y + dy + 4} textAnchor="middle" className="is-mine">You</text>}
        </svg>
      )}
      {tip}
    </div>
  );
}

/**
 * All rated students as a hill: the higher it is, the more students have this rating. For a `ranked` student it is filled up to them.
 * The medals stand where their levels begin; those above the `highest` rating of the student are still to be won.
 */
export default function StudentHill({ rating, highest = rating, ranked, mine, buckets = [], height = 200 }) {
  return buckets.length ? <Hill rating={rating} highest={highest} ranked={ranked} mine={mine} buckets={buckets} height={height} /> : <p className="text-sm text-muted">No one has a rating yet.</p>;
}
