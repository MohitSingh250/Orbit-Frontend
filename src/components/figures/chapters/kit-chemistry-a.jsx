import { Arrow, Line, Note } from "../kit";
import { HOT, INK, LINE, SOFT, mix, range, through, trace } from "../math";

/** A filled bar that stands on `y`. With `h` below zero it hangs from it. */
export const Bar = ({ x, y, w = 40, h, color = HOT, strong }) => Math.abs(h) > 0.5 && (
  <rect x={x - w / 2} y={h > 0 ? y - h : y} width={w} height={Math.abs(h)} rx="3" fill={color} fillOpacity={strong ? 0.55 : 0.28} stroke={color} strokeWidth="1.6" />
);
/** An empty box for particles. */
export const Box = ({ x, y, w, h, color = LINE, dash, fill }) => <rect x={x} y={y} width={w} height={h} rx="8" stroke={color} strokeWidth="2" strokeDasharray={dash ? "4 5" : undefined} fill={fill} fillOpacity={fill && 0.14} />;

/** A particle made of balls. Balls are [x, y, size, colour]. */
export const Balls = ({ x, y, of, turn = 0, scale = 1, opacity }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={opacity}>
    {of.map(([bx, by, r, color], i) => <circle key={i} cx={bx} cy={by} r={r} fill={color} stroke="var(--stage)" strokeWidth="1" />)}
  </g>
);
/** A round ion or atom with its name. */
export const Ion = ({ x, y, r = 13, color = INK, size = 12, quiet, children }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={quiet ? "var(--stage)" : color} stroke={color} strokeWidth="2" />
    <Note x={x} y={y + size * 0.36} size={size} color={quiet ? color : "var(--bg-primary)"}>{children}</Note>
  </g>
);

/** Boxes for orbitals. `spins` has one text for each box: "", "u", "ud". `x` and `y` are the left bottom corner. */
export const Orbitals = ({ x, y, spins, name, side = 24, color = HOT, line = LINE, under }) => (
  <g>
    {spins.map((spin, i) => (
      <g key={i} transform={`translate(${x + i * side} ${y})`}>
        <rect y={-side} width={side} height={side} stroke={line} strokeWidth="1.6" />
        {spin.includes("u") && <Spin x={side * (spin.length > 1 ? 0.32 : 0.5)} y={-side / 2} up size={side * 0.33} color={color} />}
        {spin.includes("d") && <Spin x={side * 0.68} y={-side / 2} size={side * 0.33} color={color} />}
      </g>
    ))}
    {name && <Note x={x + (spins.length * side) / 2} y={under ? y + 16 : y - side - 7} size={13}>{name}</Note>}
  </g>
);
/** One electron as an arrow. */
const Spin = ({ x, y, up, size = 8, color = HOT }) => <path d={up ? `M${x} ${y + size}V${y - size}M${x - 3.5} ${y - size + 4.5}L${x} ${y - size}L${x + 3.5} ${y - size + 4.5}` : `M${x} ${y - size}V${y + size}M${x - 3.5} ${y + size - 4.5}L${x} ${y + size}L${x + 3.5} ${y + size - 4.5}`} stroke={color} strokeWidth="1.8" />;

/** A curve that is drawn up to `to`. */
export const Curve = ({ f, at, from = 0, to, steps = 80, ...line }) => to > from && <Line d={through(trace((x) => at([x, f(x)]), from, to, steps))} w={2.6} {...line} />;

/** A level of energy with words over it. */
export const Level = ({ x, y, w = 80, color = INK, children, under, ...line }) => <g><Line d={`M${x} ${y}h${w}`} color={color} w={2.4} {...line} /><Note x={x + w / 2} y={under ? y + 18 : y - 8} size={13} color={color === INK ? undefined : color}>{children}</Note></g>;
/** The places of levels that come later, so the drawing is not empty at the start. `levels` are [x, y, width]. */
export const Later = ({ levels }) => <Line d={levels.map(([x, y, w]) => `M${x} ${y}h${w}`).join("")} color={SOFT} dash />;
/** An arrow that grows from one height to another, with a number beside it. */
export const Climb = ({ x, from, to, share = 1, color = HOT, side = "start", children, size = 14 }) => share > 0.02 && (
  <g><Arrow from={[x, from]} to={[x, mix(from, to, share)]} color={color} />{share > 0.6 && <Note x={x + (side === "start" ? 9 : -9)} y={(from + to) / 2 + 5} at={side} color={color} size={size} clear>{children}</Note>}</g>
);

/** A long glass tube with a tap. `left` is how much is still in it, from 0 to 1. Drops fall down to `floor` while `runs`. */
export const Burette = ({ x, y = 10, h = 96, left, t = 0, runs, floor, color = HOT }) => {
  const fall = (t * 1.6) % 1;
  return (
    <g>
      <rect x={x - 7} y={y + (h - 6) * (1 - left) + 6} width="14" height={(h - 6) * left} fill={color} fillOpacity="0.45" />
      <Line d={`M${x - 8} ${y}V${y + h}L${x - 2} ${y + h + 8}V${y + h + 22}M${x + 8} ${y}V${y + h}L${x + 2} ${y + h + 8}V${y + h + 22}`} color={LINE} w={1.8} />
      <Line d={range(6).map((i) => `M${x + 8} ${y + 10 + (i * (h - 16)) / 5}h-5`).join("")} w={1.2} />
      <Line d={`M${x - 9} ${y + h + 13}h18`} color={INK} w={3.4} />
      {runs && <circle cx={x} cy={mix(y + h + 26, floor, fall * fall)} r="2.8" fill={color} />}
    </g>
  );
};
/** A flask with a wide bottom. `x` is its middle and `y` its bottom. */
export const Flask = ({ x, y, w = 84, h = 84, level = 0.4, color = HOT, deep = 0.2 }) => {
  const half = (up) => mix(w / 2, 10, Math.min(1, up / 0.72));
  return (
    <g>
      <path d={`M${x - half(0) + 1} ${y - 1}L${x - half(level)} ${y - h * level}H${x + half(level)}L${x + half(0) - 1} ${y - 1}Z`} fill={color} fillOpacity={deep} />
      <Line d={`M${x - half(level)} ${y - h * level}H${x + half(level)}`} color={LINE} w={1.4} />
      <Line d={`M${x - 10} ${y - h}V${y - h * 0.72}L${x - w / 2} ${y}H${x + w / 2}L${x + 10} ${y - h * 0.72}V${y - h}M${x - 14} ${y - h}H${x + 14}`} color={LINE} w={2.2} />
    </g>
  );
};

/** A cylinder that stands. The gas in it is `h` high, over it is the piston. */
export const Piston = ({ x, y, w = 90, h, top, color = HOT, deep = 0.12, rod = true }) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={color} fillOpacity={deep} />
    <Line d={`M${x - w / 2 - 2} ${top}V${y}H${x + w / 2 + 2}V${top}`} color={INK} w={2.4} />
    <path d={`M${x - w / 2} ${y - h - 3}H${x + w / 2}`} stroke={INK} strokeWidth="7" strokeLinecap="butt" />
    {rod && <Line d={`M${x} ${y - h - 6}V${Math.max(8, y - h - 40)}`} color={INK} w={3} />}
  </g>
);

/** A quiet frame line for the place where a value is still wanted. */
export const Wanted = ({ x, y, w = 40, h, words = "?" }) => <g><rect x={x - w / 2} y={y - h} width={w} height={h} rx="3" stroke={SOFT} strokeWidth="2" strokeDasharray="4 5" /><Note x={x} y={y - h / 2 + 6} color={HOT} size={17}>{words}</Note></g>;
