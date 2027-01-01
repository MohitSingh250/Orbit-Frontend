import { Arrow, Dot, Line } from "./kit";
import { HOT, INK, LINE, SOFT, along, lengthOf, range, through } from "./math";

// Things for pictures with light. Lengths are half of the whole, `x` and `y` are the middle.
const FILL = "var(--bg-tertiary)";

/** A ray through points with an arrow on it. `at` says where the arrow sits, as a share of the way. */
export const Ray = ({ points, color = HOT, w = 1.8, at = 0.5, dash }) => {
  const all = lengthOf(points);
  const [a, b] = [along(points, all * at - 4), along(points, all * at + 4)];
  return <g><Line d={through(points)} color={color} w={w} dash={dash} />{at > 0 && !dash && <Arrow from={a} to={b} color={color} w={w} />}</g>;
};

/** A thin lens, thicker in the middle, or `hollow`: thinner in the middle. */
export const Lens = ({ x, y, h = 66, w = 10, hollow, color = INK, fill = FILL }) => (
  <path d={hollow ? `M${x - w} ${y - h}H${x + w}Q${x - w * 0.6} ${y} ${x + w} ${y + h}H${x - w}Q${x + w * 0.6} ${y} ${x - w} ${y - h}Z` : `M${x} ${y - h}Q${x + 2 * w} ${y} ${x} ${y + h}Q${x - 2 * w} ${y} ${x} ${y - h}Z`} stroke={color} strokeWidth="2" fill={fill} />
);

/** A curved mirror. Its middle is at `x`, the shiny side looks to the left. `deep` below zero bulges towards the light. */
export const Mirror = ({ x, y, h = 66, deep = 14, color = INK }) => (
  <g>
    <path d={`M${x - deep} ${y - h}Q${x + deep} ${y} ${x - deep} ${y + h}`} stroke={color} strokeWidth="3" />
    <Line d={range(9).map((i) => { const v = -1 + (i + 0.5) / 4.5; return `M${x - deep * v * v + 2} ${y + v * h}l7 6`; }).join("")} color={SOFT} w={1.5} />
  </g>
);

/** An object or an image: an arrow that stands on the axis. A height below zero hangs down. */
export const Thing = ({ x, y, h = 36, color = INK, opacity }) => <g opacity={opacity}><Arrow from={[x, y]} to={[x, y - h]} color={color} w={3} /></g>;

/** An eye that looks to the left, or turned by some degrees. */
export const Eye = ({ x, y, turn = 0, color = INK }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M-10 0Q2 -11 13 -8M-10 0Q2 11 13 8" stroke={color} strokeWidth="2" /><circle cx="-2" cy="0" r="3.6" fill={color} /></g>;

export const Screen = ({ x, y, h = 70, color = INK }) => <rect x={x} y={y - h} width="6" height={2 * h} rx="1" stroke={color} strokeWidth="1.8" fill={FILL} />;

/** A wall with openings at the heights `at`, each `gap` wide. */
export const Slits = ({ x, y, h = 70, at = [-14, 14], gap = 7, color = INK }) => {
  const cuts = [-h, ...at.flatMap((v) => [v - gap / 2, v + gap / 2]), h];
  return <Line d={range(cuts.length / 2).map((i) => `M${x} ${y + cuts[2 * i]}V${y + cuts[2 * i + 1]}`).join("")} color={color} w={4} strokeLinecap="butt" />;
};

/** Bright and dark stripes. `f` gives the brightness from 0 to 1 for a place from 0 to 1. */
export const Fringes = ({ x, y, w, h, f, n = 120, upright, color = HOT }) => (
  <g><rect x={x} y={y} width={w} height={h} fill="var(--bg-tertiary)" />{range(n).map((i) => { const b = f((i + 0.5) / n); return b > 0.02 && <rect key={i} x={upright ? x : x + (i * w) / n} y={upright ? y + (i * h) / n : y} width={upright ? w : w / n + 0.3} height={upright ? h / n + 0.3 : h} fill={color} fillOpacity={b} />; })}<rect x={x} y={y} width={w} height={h} stroke={LINE} strokeWidth="1.5" /></g>
);

/** A lamp or another point that sends out light. */
export const Source = ({ x, y, r = 5, color = HOT }) => <g><Dot x={x} y={y} r={r * 2.4} color={color} opacity="0.2" /><Dot x={x} y={y} r={r} color={color} /></g>;
