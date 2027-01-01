import { Arrow, Dot, Line, Note, Ring } from "./kit";
import { HOT, INK, LINE, SOFT, TAU, heap, range, wave } from "./math";

// Things for pictures of atoms, light quanta and energies.
const FILL = "var(--bg-tertiary)";

/** A light quantum: a short wave with an arrow. `at` is its middle, `l` the length of one wave. */
export const Photon = ({ at: [x, y], dir = 0, len = 44, l = 11, amp = 5, color = HOT, opacity }) => (
  <g transform={`translate(${x} ${y}) rotate(${-dir})`} opacity={opacity}><Line d={wave(-len / 2, len / 2 - 8, 0, l, amp)} color={color} w={1.8} /><Arrow from={[len / 2 - 8, 0]} to={[len / 2, 0]} color={color} w={1.8} /></g>
);

/** Protons (filled) and neutrons (open) close together, well mixed. */
export const Nucleus = ({ x, y, p, n, r = 6, color = HOT, turn = 0 }) => {
  const all = p + n;
  const rank = range(all).sort((a, b) => ((a * 0.618034) % 1) - ((b * 0.618034) % 1)).slice(0, p);
  return (
    <g transform={turn ? `rotate(${turn} ${x} ${y})` : undefined}>
      {heap(all, r * 1.12).map(([a, b], i) => { const proton = all < 5 ? i % 2 === 0 && i / 2 < p : rank.includes(i); return <circle key={i} cx={x + a} cy={y + b} r={r} fill={proton ? color : FILL} stroke={proton ? "var(--bg-secondary)" : INK} strokeWidth="1.4" />; })}
    </g>
  );
};

/** An orbit with an electron on it. `a` is the place of the electron in turns. */
export const Orbit = ({ x, y, r, a, color = LINE, e = INK, size = 4.5, dash }) => <g><Ring x={x} y={y} r={r} color={color} dash={dash} />{a !== undefined && <Dot x={x + r * Math.cos(a * TAU)} y={y - r * Math.sin(a * TAU)} r={size} color={e} />}</g>;

/** Energy levels: [height, words on the left, words on the right]. */
export const Levels = ({ x, w, list, color = INK, size = 13 }) => list.map(([y, name, value]) => (
  <g key={`${y}${name}`}><Line d={`M${x} ${y}H${x + w}`} color={color} w={2.2} />{name && <Note x={x - 8} y={y + 4.5} at="end" size={size}>{name}</Note>}{value && <Note x={x + w + 8} y={y + 4.5} at="start" size={size}>{value}</Note>}</g>
));

/** An arrow from one height to another, with words beside it. */
export const Jump = ({ x, from, to, color = HOT, children, left, size = 13, w = 2 }) => <g><Arrow from={[x, from]} to={[x, to]} color={color} w={w} />{children && <Note x={x + (left ? -8 : 8)} y={(from + to) / 2 + 4.5} at={left ? "end" : "start"} color={color} size={size}>{children}</Note>}</g>;

/** A bar made of parts that stand on each other: [value, words, colour]. `k` is the height of one unit. */
export const Stack = ({ x, y, w = 40, k, parts, side = 1, size = 13 }) => {
  let up = 0;
  return parts.map(([v, words, color = LINE], i) => {
    const h = Math.max(0, v * k);
    up += h;
    const inside = h > 18 && String(words ?? "").length * size * 0.56 < w - 4;
    return <g key={i}><rect x={x} y={y - up} width={w} height={h} fill={color} fillOpacity="0.22" stroke={color} strokeWidth="1.8" />{words && h > 1 && <Note x={inside ? x + w / 2 : x + (side > 0 ? w + 7 : -7)} y={y - up + h / 2 + 4.5} at={inside ? "middle" : side > 0 ? "start" : "end"} color={color === LINE ? undefined : color} size={size}>{words}</Note>}</g>;
  });
};

/** A beam that spreads or stays level, as a soft band. */
export const Beam = ({ d, color = HOT, opacity = 0.22 }) => <path d={d} fill={color} fillOpacity={opacity} />;
export const Plate = ({ x, y, h = 60, w = 7, color = INK }) => <rect x={x} y={y - h} width={w} height={2 * h} rx="1.5" fill={color} />;
/** Where the electron of an atom may be: a soft cloud. */
export const Cloud = ({ x, y, r, color = SOFT }) => <g>{[1, 0.72, 0.45].map((k) => <circle key={k} cx={x} cy={y} r={r * k} fill={color} fillOpacity="0.16" />)}</g>;
