import { Line, Note } from "../kit";
import { HOT, INK, LINE, SOFT, TAU, clamp, range } from "../math";

/** Bars under each other that grow one after the other while `grow` goes from 0 to 1. Rows are [words, length in px, value, colour]. */
export const Bars = ({ x, y, rows, step = 25, grow = 1 }) => rows.map(([name, length, value, color = HOT], i) => {
  const now = clamp(grow * rows.length - i);
  return (
    <g key={name}>
      <Note x={x - 10} y={y + i * step + 5} at="end">{name}</Note>
      <Line d={`M${x} ${y + i * step - 9}v18`} color={SOFT} />
      {now > 0 && <rect x={x} y={y + i * step - 7} width={length * now} height="14" rx="3" fill={color} />}
      {now === 1 && <Note x={x + length + 9} y={y + i * step + 5} at="start" color={color}>{value}</Note>}
    </g>
  );
});

const bounce = (value) => 1 - Math.abs((((value % 2) + 2) % 2) - 1); // Runs from 0 to 1 and back again

/** Molecules in a box. `way` is how far a usual molecule has gone, in px. `pair` draws molecules of two atoms. */
export const Gas = ({ x, y, w, h, n = 12, way = 0, r = 4, pair, color = HOT, first = 0 }) => range(n).map((i) => {
  const k = i + first;
  const turn = 0.5 + 0.55 * ((k * 0.618) % 1) + (TAU / 4) * (k % 4);
  const speed = 0.75 + 0.5 * ((k * 0.414) % 1);
  const edge = pair ? 2 * r : r;
  const place = (start, side, room) => edge + bounce(start + (way * speed * side) / (room - 2 * edge)) * (room - 2 * edge);
  const [px, py] = [x + place((k * 0.755 + 0.13) % 1, Math.cos(turn), w), y + place((k * 0.57 + 0.31) % 1, Math.sin(turn), h)];
  if (!pair) return <circle key={i} cx={px} cy={py} r={r} fill={color} />;
  return <g key={i} transform={`translate(${px} ${py}) rotate(${k * 67 + way * (k % 2 ? 1.6 : -1.6)})`}><path d={`M${-r} 0H${r}`} stroke={color} strokeWidth="3" /><circle cx={-r} r={r * 0.85} fill={color} /><circle cx={r} r={r * 0.85} fill={color} /></g>;
});

/** Waves of heat that rise. `x` is their middle, `y` their lower end. */
export const Heat = ({ x, y, t = 0, n = 3, on = true }) => (
  <path d={range(n).map((i) => `M${x + (i - (n - 1) / 2) * 16} ${y - 2 - 3 * Math.sin(5 * t + i)}q7 -6 0 -12t0 -12`).join("")} stroke={HOT} strokeWidth="2.6" opacity={on ? 1 : 0.25} />
);

/** A thermometer that is filled up to `share`. `x` is its middle, `y` its bottom. */
export const Thermo = ({ x, y, h = 90, share, color = HOT, children }) => (
  <g>
    <rect x={x - 5} y={y - h} width="10" height={h - 8} rx="5" stroke={LINE} strokeWidth="2" />
    <circle cx={x} cy={y - 8} r="9" fill={color} stroke={LINE} strokeWidth="2" />
    <path d={`M${x} ${y - 10}V${y - 16 - (h - 24) * clamp(share)}`} stroke={color} strokeWidth="5" />
    {children && <Note x={x} y={y + 18} color={INK}>{children}</Note>}
  </g>
);
