import { Arrow, Dot, Line, Note } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, clamp, mix, part, range, soft } from "../math";
import { dice, heap } from "./shapes-chemistry-b";

/** Shows its children from the time `at` on. With `until` they go away again. */
export const From = ({ t, at, until = 1e6, over = 0.35, children }) => t >= at && t < until + over && (
  <g opacity={Math.min(part(t, at, at + over), 1 - part(t, until, until + over))}>{children}</g>
);

/** A bent arrow: the way of an atom or of two electrons. `by` says how far it bends to the left. */
export function Bend({ from: [x1, y1], to: [x2, y2], by = 20, color = HOT, w = 2 }) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [cx, cy] = [(x1 + x2) / 2 + ((y2 - y1) / length) * by * 2, (y1 + y2) / 2 - ((x2 - x1) / length) * by * 2];
  const angle = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <g>
      <path d={`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`} stroke={color} strokeWidth={w} strokeLinecap="butt" />
      <path d="M1 0L-8 4V-4Z" fill={color} transform={`translate(${x2} ${y2}) rotate(${angle})`} />
    </g>
  );
}

/** An electron in an orbital, as a small arrow up or down. */
export const Spin = ({ x, y, down, color = INK, h = 9 }) => (
  <path d={`M0 ${h}V${-h}M-3.6 ${4.5 - h}L0 ${-h}L3.6 ${4.5 - h}`} transform={`translate(${x} ${y}) rotate(${down ? 180 : 0})`} stroke={color} strokeWidth="2" />
);

/** Lines for orbitals with electrons on them. `places` are the middles of the lines, `spins` how many electrons each one holds. */
export const Orbitals = ({ places, spins = [], w = 30, color = INK, line = LINE }) => places.map(([x, y], i) => (
  <g key={i}>
    <Line d={`M${x - w / 2} ${y}H${x + w / 2}`} color={line} w={2.4} />
    {spins[i] > 0 && <Spin x={spins[i] > 1 ? x - 5 : x} y={y - 12} color={color} />}
    {spins[i] > 1 && <Spin x={x + 5} y={y - 12} down color={color} />}
  </g>
));

/** A bar with words behind it. */
export const Bar = ({ x, y, w, h = 16, color = HOT, children, at = "start", words = color }) => (
  <g>
    <rect x={x} y={y - h / 2} width={Math.max(0, w)} height={h} rx="3" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.5" />
    {children && <Note x={at === "middle" ? x + w / 2 : x + w + 8} y={y + 5} at={at} color={words}>{children}</Note>}
  </g>
);

/** Small grains of a solid that forms in a liquid and sinks. `share` goes from 0 to 1. `y` is the ground, `h` the height of the liquid. */
export const Solid = ({ x, y, w, h, share, r = 0, n = 26, color = INK, size = 2.6 }) => heap(n, w, r).map(([dx, dy], i) => {
  const born = dice(i, 0.5698) * 0.4;
  if (share <= born) return null;
  const down = soft(part(share, born, born + 0.6));
  const start = [(dice(i) - 0.5) * (w - 10), -h * (0.4 + 0.52 * dice(i, 0.7549))];
  return <Dot key={i} x={x + mix(start[0], dx, down)} y={y + mix(start[1], dy, down)} r={size * part(share, born, born + 0.12)} color={color} />;
});

/** A test tube. `x` is its middle and `y` its lowest point. */
export function Tube({ x, y, w = 36, h = 104, level = 0.62, color = HOT, deep = 0.18, solid = 0, grain = INK, grains = 26, words = TEXT, children }) {
  const r = w / 2;
  const top = y - h * level;
  const wall = `V${y - r}A${r} ${r} 0 0 0 ${x + r} ${y - r}V`;
  return (
    <g>
      <path d={`M${x - r} ${top}${wall}${top}Z`} fill={color} fillOpacity={deep} />
      <Line d={`M${x - r} ${top}H${x + r}`} color={deep > 0.05 ? color : LINE} w={1.5} />
      <Solid x={x} y={y - 1} w={w} h={h * level} r={r - 1} share={solid} color={grain} n={grains} />
      <Line d={`M${x - r - 3} ${y - h}H${x - r}${wall}${y - h}H${x + r + 3}`} w={2.2} />
      {children && <Note x={x} y={y + 20} color={words}>{children}</Note>}
    </g>
  );
}

/** A flask with a narrow neck. `level` is how full it is, from 0 to 1. */
export function Flask({ x, y, w = 78, h = 84, level = 0.4, color = HOT, deep = 0.18 }) {
  const neck = 11;
  const shoulder = y - h + 24;
  const top = y - (h - 24) * level;
  const half = mix(w / 2, neck, level);
  return (
    <g>
      <path d={`M${x - half} ${top}L${x - w / 2} ${y}H${x + w / 2}L${x + half} ${top}Z`} fill={color} fillOpacity={deep} />
      <Line d={`M${x - half} ${top}H${x + half}`} color={deep > 0.05 ? color : LINE} w={1.5} />
      <Line d={`M${x - neck - 3} ${y - h}H${x - neck}V${shoulder}L${x - w / 2} ${y}H${x + w / 2}L${x + neck} ${shoulder}V${y - h}H${x + neck + 3}`} w={2.2} />
    </g>
  );
}

/**
 * A burette that runs into a flask. `used` mL of `most` mL are out. `over` goes from 0 to 1 when the colour of the flask changes.
 * `above` and `below` are the words beside the burette and the flask.
 */
export function Titration({ t, x = 74, used, most = 25, full, over = 0, above, below, from = [0.05, 0.3], reading = `${Math.round(used)} mL` }) {
  const [top, bottom] = [16, 112];
  const level = top + ((bottom - top) * used) / most;
  const running = used > 0 && used < full;
  return (
    <g>
      <path d={`M${x - 7} ${level}H${x + 7}V${bottom}H${x - 7}Z`} fill={HOT} fillOpacity="0.45" />
      <Line d={`M${x - 7} 10V${bottom}L${x - 2} ${bottom + 8}V${bottom + 16}M${x + 7} 10V${bottom}L${x + 2} ${bottom + 8}V${bottom + 16}`} w={2} />
      <Line d={range(6).map((i) => `M${x - 7} ${top + ((bottom - top) * i) / 5}h5`).join("")} w={1.3} />
      <Line d={`M${x - 10} ${bottom + 7}h20`} color={INK} w={3} />
      {running && <Dot x={x} y={mix(134, 178, (t * 3) % 1)} r={2.8} color={HOT} />}
      <Flask x={x} y={214} h={82} level={0.42} color={HOT} deep={mix(from[0], from[1], over)} />
      <Note x={x + 18} y={clamp(level + 5, 21, 112)} at="start" color={HOT}>{reading}</Note>
      <Note x={x + 48} y={206} at="start">{below}</Note>
      {above && <Note x={x + 18} y={132} at="start">{above}</Note>}
    </g>
  );
}

/** Words that come one under another, each at its time. A line is [time, words, colour]. */
export const Lines = ({ t, x, y, step = 24, at = "start", lines, size = 14 }) => lines.map(([time, words, color], i) => (
  <From key={i} t={t} at={time}><Note x={x} y={y + i * step} at={at} color={color ?? (i === lines.length - 1 ? GOOD : TEXT)} size={size}>{words}</Note></From>
));

/** A card with words in it. `x` and `y` are its middle. */
export const Card = ({ x, y, w, h = 30, color = SOFT, words = INK, size = 14, children }) => (
  <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="6" fill="var(--bg-hover)" stroke={color} strokeWidth="1.5" /><Note x={x} y={y + 5} color={words} size={size}>{children}</Note></g>
);

/** An arrow of a reaction with its reagent above and below. */
export const Step = ({ from, to, above, below, color = LINE, words = TEXT, size = 13 }) => (
  <g>
    <Arrow from={from} to={to} color={color} w={1.8} />
    {above && <Note x={(from[0] + to[0]) / 2} y={(from[1] + to[1]) / 2 - 8} size={size} color={words}>{above}</Note>}
    {below && <Note x={(from[0] + to[0]) / 2} y={(from[1] + to[1]) / 2 + 17} size={size} color={words}>{below}</Note>}
  </g>
);
