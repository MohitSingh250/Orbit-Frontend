import { Arrow, Dot, Line, Note, Wheel } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, TAU, rad, range, through, trace } from "./math";

// Things that stand in the pictures of the questions. `x` is the middle and `y` the ground under a thing, if nothing else is said.
// Angles are in degrees, counted from the right against the clock, as in maths.
const FILL = "var(--bg-tertiary)";

export const Car = ({ x, y, color = HOT, flip, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} stroke={color} strokeWidth={2 / s}>
    <path d="M-25 -6V-13q0 -4 5 -5l7 -1 7 -8h12l8 8 7 2q4 1 4 5V-6Z" fill={FILL} />
    <path d="M-10 -19H15M2 -27V-19" strokeWidth={1.4 / s} />
    <circle cx="-13" cy="-5.5" r="5.5" fill="var(--stage)" /><circle cx="14" cy="-5.5" r="5.5" fill="var(--stage)" />
  </g>
);

export const Bike = ({ x, y, color = INK }) => (
  <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2">
    <circle cx="-12" cy="-7" r="7" /><circle cx="12" cy="-7" r="7" />
    <path d="M-12 -7L-4 -17H8L12 -7M-4 -17L1 -7L8 -17M8 -17L6 -23H11M-7 -19H-1" />
    <path d="M-4 -19L0 -32L8 -23M-4 -19L2 -14L0 -7" /><circle cx="2" cy="-37" r="4" fill={color} />
  </g>
);

/** Somebody. `arms` are the places of the hands, counted from the shoulders in shares of the height. */
export const Person = ({ x, y, h = 38, color = INK, arms = [[-0.17, 0.27], [0.17, 0.27]], step = 0.13 }) => (
  <g stroke={color} strokeWidth="2.2">
    <circle cx={x} cy={y - h * 0.88} r={h * 0.12} fill={color} stroke="none" />
    <path d={`M${x} ${y - h * 0.74}V${y - h * 0.42}M${x - h * step} ${y}L${x} ${y - h * 0.42}L${x + h * step} ${y}${arms.map(([a, b]) => `M${x} ${y - h * 0.68}l${a * h} ${b * h}`).join("")}`} />
  </g>
);

export const Tree = ({ x, y, h = 50, color = LINE }) => (
  <g stroke={color} strokeWidth="2"><path d={`M${x} ${y}V${y - h * 0.45}`} /><path d={`M${x} ${y - h}L${x - h * 0.27} ${y - h * 0.58}H${x - h * 0.13}L${x - h * 0.33} ${y - h * 0.25}H${x + h * 0.33}L${x + h * 0.13} ${y - h * 0.58}H${x + h * 0.27}Z`} fill={FILL} /></g>
);

/** A tower, a wall or a house. `x` is its left side. */
export const Tower = ({ x, y, w = 40, h, children }) => (
  <g><rect x={x} y={y - h} width={w} height={h} stroke={LINE} strokeWidth="2" fill={FILL} />{children && <Note x={x + w / 2} y={y - h / 2 + 5} size={13}>{children}</Note>}</g>
);

/** A boat from above. */
export const Boat = ({ x, y, turn = 0, color = HOT, s = 1 }) => <path d="M22 0Q8 -10 -18 -8V8Q8 10 22 0Z" transform={`translate(${x} ${y}) rotate(${-turn}) scale(${s})`} stroke={color} strokeWidth={2 / s} fill={FILL} />;
/** A ship from the side. */
export const Ship = ({ x, y, color = INK, s = 1 }) => <path d="M-30 -10H30L22 4H-22ZM-14 -10V-20H8V-10M-4 -20V-28H2V-20" transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={2 / s} fill={FILL} />;

export const Balloon = ({ x, y, r = 20, color = HOT }) => (
  <g stroke={color} strokeWidth="2"><path d={`M${x - r * 0.35} ${y - r * 0.6}L${x - r * 0.9} ${y - r * 1.7}M${x + r * 0.35} ${y - r * 0.6}L${x + r * 0.9} ${y - r * 1.7}`} strokeWidth="1.3" /><circle cx={x} cy={y - r * 2.1} r={r} fill={FILL} /><rect x={x - r * 0.35} y={y - r * 0.6} width={r * 0.7} height={r * 0.6} rx="2" fill={FILL} /></g>
);

/** A solid ball with words in it. `y` is its middle. */
export const Ball = ({ x, y, r = 10, color = HOT, children, size = 13 }) => (
  <g><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2" fill={FILL} />{children && <Note x={x} y={y + 4.5} color={INK} size={size}>{children}</Note>}</g>
);

/** A wheel that rope runs over. `hang` is the place it is fixed to. */
export const Pulley = ({ x, y, r = 16, turn = 0, hang, color = LINE }) => (
  <g>{hang && <Line d={`M${x} ${y}L${hang[0]} ${hang[1]}`} color={color} w={3} />}<Wheel x={x} y={y} r={r} turn={turn} color={color} fill="var(--stage)" /><Dot x={x} y={y} r={2.5} color={color} /></g>
);

/** The ceiling or a wall, with short lines behind it. `side` is where the solid part is: "up", "left" or "right". */
export const Wall = ({ x, y, w = 60, side = "up" }) => {
  const n = Math.max(2, Math.floor(w / 12));
  const marks = range(n).map((i) => (i + 0.6) * (w / n));
  return side === "up"
    ? <g><Line d={`M${x - w / 2} ${y}h${w}`} w={2.4} /><Line d={marks.map((m) => `M${x - w / 2 + m} ${y - 2}l6 -7`).join("")} color={SOFT} w={1.5} /></g>
    : <g><Line d={`M${x} ${y - w / 2}v${w}`} w={2.4} /><Line d={marks.map((m) => `M${x + (side === "left" ? -2 : 2)} ${y - w / 2 + m}l${side === "left" ? -7 : 7} 6`).join("")} color={SOFT} w={1.5} /></g>;
};

/** An arrow that starts at `at` with its name behind the tip. */
export function Force({ at: [x, y], dir, len = 44, color = HOT, w, children, size = 14, gap = 7, dx = 0, dy = 0 }) {
  if (len < 3) return null;
  const [ux, uy] = [Math.cos(rad(dir)), -Math.sin(rad(dir))];
  const [tx, ty] = [x + ux * len, y + uy * len];
  return (
    <g>
      <Arrow from={[x, y]} to={[tx, ty]} color={color} w={w} />
      {children && <Note x={tx + ux * gap + dx} y={ty + uy * (gap + 6) + 4.5 + dy} at={ux > 0.45 ? "start" : ux < -0.45 ? "end" : "middle"} color={color} size={size}>{children}</Note>}
    </g>
  );
}

/** An angle at `at` between two directions, with its name. */
export function Angle({ at: [x, y], from, to, r = 26, gap = 13, color = TEXT, children, size = 13 }) {
  const place = (deg, radius) => [x + Math.cos(rad(deg)) * radius, y - Math.sin(rad(deg)) * radius];
  const [nx, ny] = place((from + to) / 2, r + gap);
  return <g><Line d={through(trace((d) => place(d, r), from, to, 24))} color={color} w={1.5} />{children && <Note x={nx} y={ny + 4.5} color={color} size={size}>{children}</Note>}</g>;
}

/** How long something is. The words stand beside the middle of the line, on its left when you walk from `from` to `to`; `gap` below zero takes the other side. */
export function Size({ from: [x1, y1], to: [x2, y2], gap = 11, color = LINE, children, size = 13, ends }) {
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [(y2 - y1) / length, -(x2 - x1) / length];
  const flat = Math.abs(ny) > 0.55;
  return (
    <g>
      {ends && <Line d={`M${x1 - nx * 5} ${y1 - ny * 5}l${nx * 10} ${ny * 10}M${x2 - nx * 5} ${y2 - ny * 5}l${nx * 10} ${ny * 10}`} color={color} w={1.2} />}
      <Arrow from={[x1, y1]} to={[x2, y2]} color={color} w={1.3} both />
      <Note x={(x1 + x2) / 2 + nx * gap} y={(y1 + y2) / 2 + ny * gap + 4.5} at={flat ? "middle" : nx * gap > 0 ? "start" : "end"} color={color === LINE ? TEXT : color} size={size} clear>{children}</Note>
    </g>
  );
}

/** A slope that rises from `x`, `y` to the right, or to the left with `flip`. `w` is the length of its base. */
export const Slope = ({ x, y, w, angle, flip, children, r = 34 }) => {
  const way = flip ? -1 : 1;
  const top = Math.tan(rad(angle)) * w;
  return (
    <g>
      <path d={`M${x} ${y}H${x + way * w}V${y - top}Z`} stroke={LINE} strokeWidth="2" fill={FILL} />
      {children && <Angle at={[x, y]} from={flip ? 180 - angle : 0} to={flip ? 180 : angle} r={r}>{children}</Angle>}
    </g>
  );
};
/** A bar with round ends, from one point to another. */
export const Rod = ({ from: [x1, y1], to: [x2, y2], color = INK, w = 8 }) => <><Line d={`M${x1} ${y1}L${x2} ${y2}`} color={color} w={w} /><Line d={`M${x1} ${y1}L${x2} ${y2}`} color="var(--bg-tertiary)" w={w - 4} /></>;

/** A mass on a thread that hangs from `x`, `y` and is `a` radians away from the vertical. */
export const Bob = ({ x, y, L, a, r = 9, color = HOT }) => <><Line d={`M${x} ${y}L${x + L * Math.sin(a)} ${y + L * Math.cos(a)}`} color={INK} /><Ball x={x + L * Math.sin(a)} y={y + L * Math.cos(a)} r={r} color={color} /></>;

/** A scale with its number. */
export const Scale = ({ x, y, w = 80, children }) => (
  <g><rect x={x - w / 2} y={y - 18} width={w} height="18" rx="4" stroke={LINE} strokeWidth="2" fill={FILL} /><Note x={x} y={y - 4.5} size={13} color={INK}>{children}</Note></g>
);

/** A clock whose hand turns once in `round` seconds. */
export const Clock = ({ x, y, r = 14, t, round = 1 }) => (
  <g><circle cx={x} cy={y} r={r} stroke={LINE} strokeWidth="2" /><Line d={`M${x} ${y}L${x + Math.sin((t / round) * TAU) * r * 0.75} ${y - Math.cos((t / round) * TAU) * r * 0.75}`} color={HOT} /></g>
);

/** Water with a wavy top. `x` is its left side, `y` its top. */
export const Water = ({ x, y, w, h, t = 0, waves = 1.2 }) => (
  <g>
    <path d={`${through(trace((v) => [x + v, y + Math.sin(v / 9 + t * 3) * waves], 0, w, Math.ceil(w / 4)))}V${y + h}H${x}Z`} fill={HOT} fillOpacity="0.13" />
    <Line d={through(trace((v) => [x + v, y + Math.sin(v / 9 + t * 3) * waves], 0, w, Math.ceil(w / 4)))} color={HOT} w={1.5} />
  </g>
);

/** Small particles that fly about in a box. `s` is how far they have come in pixels, so a changing speed stays smooth. `pair` makes molecules of two atoms. */
export const Gas = ({ x, y, w, h, n = 14, s = 0, r = 2.6, color = INK, seed = 0, pair, opacity }) => {
  const swing = (v) => 1 - Math.abs((((v % 2) + 2) % 2) - 1);
  return range(n).map((i) => {
    const [a, b, turn] = [0.62, 0.41, 0.77].map((k, j) => ((i + 1 + seed) * k * (j + 1.37)) % 1);
    const dir = turn * TAU;
    const [px, py] = [x + r + swing(a * 2 + (Math.cos(dir) * s) / w) * (w - 2 * r), y + r + swing(b * 2 + (Math.sin(dir) * s) / h) * (h - 2 * r)];
    if (!pair) return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={opacity} />;
    const [dx, dy] = [Math.cos(dir * 3 + s / 20) * r * 0.95, Math.sin(dir * 3 + s / 20) * r * 0.95];
    return <g key={i} opacity={opacity}><circle cx={px + dx} cy={py + dy} r={r} fill={color} /><circle cx={px - dx} cy={py - dy} r={r} fill={color} /></g>;
  });
};

/** An upright cylinder with gas under a piston. `x` is its middle, `y` its bottom, `gas` the height of the gas. `thick` walls let no heat through. */
export const Cylinder = ({ x, y, w = 90, h = 120, gas, s, n, color, thick, load = 0, children }) => (
  <g>
    {gas > 14 && <Gas x={x - w / 2 + 2} y={y - gas + 2} w={w - 4} h={gas - 4} n={n} s={s} color={color} />}
    {thick && <Line d={`M${x - w / 2 - 6} ${y - h}V${y + 6}H${x + w / 2 + 6}V${y - h}`} color={SOFT} w={8} />}
    <Line d={`M${x - w / 2} ${y - h}V${y}H${x + w / 2}V${y - h}`} w={2.4} />
    <rect x={x - w / 2 + 1.5} y={y - gas - 9} width={w - 3} height="9" rx="2" stroke={INK} strokeWidth="1.8" fill={FILL} />
    {load > 0 ? <rect x={x - 16} y={y - gas - 9 - load} width="32" height={load} rx="2" stroke={INK} strokeWidth="1.8" fill={FILL} /> : load === 0 && <Line d={`M${x} ${y - gas - 9}v-22`} color={INK} w={3} />}
    {children}
  </g>
);

export const Flame = ({ x, y, s = 1, color = HOT }) => <path d={`M${x} ${y}q${-9 * s} ${-6 * s} ${-3 * s} ${-16 * s}q${s} ${5 * s} ${4 * s} ${6 * s}q${-s} ${-9 * s} ${4 * s} ${-14 * s}q0 ${8 * s} ${5 * s} ${13 * s}q${3 * s} ${8 * s} ${-10 * s} ${11 * s}Z`} fill={color} />;

/** A thermometer that is filled to the share `level`, with its number beside it. `y` is its bottom, `h` its height. */
export const Thermometer = ({ x, y, h = 100, level, children, color = INK }) => (
  <g><rect x={x - 6} y={y - h} width="12" height={h - 8} rx="6" stroke={LINE} strokeWidth="1.8" /><circle cx={x} cy={y - 6} r="10" fill={HOT} /><Line d={`M${x} ${y - 8}V${y - 14 - (h - 26) * level}`} color={HOT} w={5} />{children && <Note x={x + 14} y={y - 9 - (h - 26) * level} at="start" color={color} size={13}>{children}</Note>}</g>
);

/** An engine between two bodies: heat runs down from the hot one, a part leaves to the side as work. `back` turns it into a refrigerator. */
export const Engine = ({ x = 200, y = 20, step = 66, hot, cold, q1, q2, w, t = 0, back, color = HOT, w0 = 110 }) => {
  const [a, b] = [y + 26, y + step];
  const flow = (from, to, key) => <g key={key}><Line d={`M${from.join(" ")}L${to.join(" ")}`} color={SOFT} w={9} />{range(3).map((i) => { const s = (t * 0.6 + i / 3) % 1; return <circle key={i} cx={from[0] + (to[0] - from[0]) * s} cy={from[1] + (to[1] - from[1]) * s} r="2.8" fill={color} />; })}</g>;
  const way = (from, to, key) => (back ? flow(to, from, key) : flow(from, to, key));
  return (
    <g>
      {way([x, a], [x, b - 18], 1)}{way([x, b + 18], [x, b + 40], 2)}{way([x + 18, b], [x + 62, b], 3)}
      <rect x={x - w0 / 2} y={y} width={w0} height="26" rx="4" stroke={HOT} strokeWidth="2" fill={FILL} /><Note x={x} y={y + 18} color={INK} size={13}>{hot}</Note>
      <circle cx={x} cy={b} r="18" stroke={INK} strokeWidth="2.2" fill={FILL} />
      <rect x={x - w0 / 2} y={b + 40} width={w0} height="26" rx="4" stroke={LINE} strokeWidth="2" fill={FILL} /><Note x={x} y={b + 58} color={INK} size={13}>{cold}</Note>
      <Note x={x - 12} y={(a + b - 18) / 2 + 5} at="end" size={13}>{q1}</Note><Note x={x - 12} y={b + 34} at="end" size={13}>{q2}</Note><Note x={x + 68} y={b + 5} at="start" size={13}>{w}</Note>
    </g>
  );
};

/** A charge with its sign. `sign` is above zero for plus, below for minus, 0 for none. */
export const Charge = ({ x, y, sign = 1, r = 11, color = sign > 0 ? HOT : INK, dim }) => (
  <g opacity={dim}><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2" fill={FILL} />{sign !== 0 && <Line d={`M${x - r * 0.45} ${y}h${r * 0.9}${sign > 0 ? `M${x} ${y - r * 0.45}v${r * 0.9}` : ""}`} color={color} w={Math.max(1.6, r / 5)} />}</g>
);

/** The sign for a joint with the earth. */
export const Earth = ({ x, y, color = LINE }) => <Line d={`M${x} ${y - 12}V${y}M${x - 10} ${y}h20M${x - 6} ${y + 4}h12M${x - 2.5} ${y + 8}h5`} color={color} w={1.8} />;

/** A magnetic field at right angles to the page: crosses into it, or dots `out` of it. */
export const Field = ({ x, y, w, h, nx = 8, ny = 4, out, color = LINE }) => range(nx * ny).map((i) => {
  const [a, b] = [x + ((i % nx) + 0.5) * (w / nx), y + (Math.floor(i / nx) + 0.5) * (h / ny)];
  return out ? <circle key={i} cx={a} cy={b} r="2" fill={color} opacity="0.8" /> : <path key={i} d={`M${a - 3} ${b - 3}l6 6M${a + 3} ${b - 3}l-6 6`} stroke={color} strokeWidth="1.4" opacity="0.8" />;
});

/** A wire at right angles to the page, with its current coming out or going in. */
export const Wire = ({ x, y, out = true, r = 10, color = HOT }) => <g><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2" fill={FILL} />{out ? <circle cx={x} cy={y} r={r * 0.25} fill={color} /> : <path d={`M${x - r * 0.5} ${y - r * 0.5}l${r} ${r}M${x + r * 0.5} ${y - r * 0.5}l${-r} ${r}`} stroke={color} strokeWidth="2" />}</g>;

/** A bar magnet. `x`, `y` is its middle, `turn` in degrees, the north pole is on the right. */
export const Magnet = ({ x, y, w = 80, h = 24, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="2" stroke={INK} strokeWidth="2" fill={FILL} /><rect x="0" y={-h / 2} width={w / 2} height={h} rx="2" fill={HOT} fillOpacity="0.45" stroke={HOT} strokeWidth="2" /><g transform={`rotate(${-turn} ${w / 4} 0)`}><Note x={w / 4} y={5} color={INK} size={13}>N</Note></g><g transform={`rotate(${-turn} ${-w / 4} 0)`}><Note x={-w / 4} y={5} color={INK} size={13}>S</Note></g></g>;

/**
 * A main scale with a sliding scale under it. `at` is the reading, `from` the value at the left end, `k` the width of one unit.
 * The sliding scale has `n` parts of the size `part`; the mark `hit` is green.
 */
export const Vernier = ({ x, y, w = 350, from, k, unit = 1, long = 5, name, at, n, part, hit }) => {
  const X = (v) => x + (v - from) * k;
  return (
    <g>
      <Line d={`M${x} ${y}H${x + w}`} />
      {range(Math.floor(w / k / unit + 1e-6) + 1).map((i) => { const v = from + i * unit; const step = Math.round(v / unit); const words = name?.(v); return <g key={i}><Line d={`M${X(v)} ${y}v${words ? -26 : step % long === 0 ? -20 : -13}`} w={1.5} />{words && <Note x={X(v)} y={y - 32} size={13}>{words}</Note>}</g>; })}
      {n && <><rect x={X(at) - 10} y={y + 1} width={n * part * k + 20} height="44" stroke={HOT} strokeWidth="1.6" fill="var(--bg-tertiary)" fillOpacity="0.5" />{range(n + 1).map((i) => <Line key={i} d={`M${X(at + i * part)} ${y + 1}v${i % (n > 20 ? 10 : 5) === 0 ? 20 : 13}`} color={i === hit ? GOOD : HOT} w={i === hit ? 3 : 1.5} />)}{hit !== undefined && <Line d={`M${X(at + hit * part)} ${y - 22}V${y + 1}`} color={GOOD} w={3} />}</>}
    </g>
  );
};

/** A screw gauge: the scale on its sleeve in millimetres and the head with its divisions. `open` in mm, `mark` on the head. */
export const Gauge = ({ x, y, open, mark, k = 22, color = HOT }) => (
  <g>
    <path d={`M${x - 26} ${y - 14}V${y + 60}H${x + 60}V${y + 22}H${x + 42}V${y + 42}H${x - 8}V${y - 14}Z`} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
    <path d={`M${x + open * k * 0.5} ${y - 9}H${x + 60}V${y + 9}H${x + open * k * 0.5}Z`} stroke={LINE} strokeWidth="1.8" fill="var(--bg-tertiary)" />
    <rect x={x + 60} y={y - 22} width={open * k + 26} height="44" stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" />
    <Line d={`M${x + 66} ${y}H${x + 86 + open * k}`} color={INK} w={1.5} />
    {range(Math.floor(open * 2 + 0.01) + 1).map((i) => <Line key={i} d={`M${x + 72 + i * k * 0.5} ${y}v${i % 2 ? 9 : -12}`} color={INK} w={1.5} />)}
    <path d={`M${x + 86 + open * k} ${y - 30}L${x + 100 + open * k} ${y - 38}H${x + 170 + open * k}V${y + 38}H${x + 100 + open * k}L${x + 86 + open * k} ${y + 30}Z`} stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" />
    {range(9).map((i) => { const v = i - 4; return <Line key={i} d={`M${x + 86 + open * k} ${y - v * 7}h${v === 0 ? 20 : 11}`} color={v === 0 ? GOOD : color} w={1.6} />; })}
    <Note x={x + 112 + open * k} y={y + 5} at="start" color={INK} size={13}>{mark}</Note>
  </g>
);
