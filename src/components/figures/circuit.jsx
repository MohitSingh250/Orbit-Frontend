import { Battery, Capacitor, Dot, Flow, Line, Note, Resistor } from "./kit";
import { HOT, INK, LINE, SOFT, TEXT } from "./math";

const BACK = "var(--stage)";
/** A gap in the wire for a part that is not in the kit. */
const Gap = ({ x, y, down, g }) => <Line d={down ? `M${x} ${y - g}v${2 * g}` : `M${x - g} ${y}h${2 * g}`} color={BACK} w={6} />;

/**
 * One part of a circuit: [kind, x, y, words, options]. The kind is a letter with signs behind it. "|" stands on a wire
 * that goes down, "_" puts the words under a level part and "<" to the left of an upright one.
 * R resistor, C capacitor, B battery (plus on top or on the left, "-" turns it), L lamp (`on` from 0 to 1), S switch (`shut`),
 * W coil, D diode (`turn`), Z Zener diode, M meter with the letter `in`.
 */
export function Part({ part: [kind, x, y, words, { color, on = 0, shut, turn = 0, in: letter = "V", dx = 0, dy = 0, size } = {}] }) {
  const down = kind.includes("|");
  const left = kind.includes("<");
  const far = { R: 14, C: 20, B: 21, L: 19, S: 16, W: 14, D: 16, Z: 18, M: 20 }[kind[0]];
  const note = down ? [left ? -far : far, 5] : [0, kind.includes("_") ? far + 12 : -far - 2];
  const place = { x, y, down };
  const thing = {
    R: () => <Resistor {...place} color={color ?? LINE} />,
    C: () => <Capacitor {...place} color={color ?? LINE} />,
    B: () => <g transform={kind.includes("-") ? `rotate(180 ${x} ${y})` : undefined}><Battery {...place} /></g>,
    L: () => <g><circle cx={x} cy={y} r="22" fill={HOT} opacity={0.22 * on} /><circle cx={x} cy={y} r="12" fill={BACK} /><circle cx={x} cy={y} r="12" stroke={on ? HOT : LINE} strokeWidth="2" fill={HOT} fillOpacity={0.75 * on} /><Line d={`M${x - 8.4} ${y - 8.4}l16.8 16.8M${x + 8.4} ${y - 8.4}l-16.8 16.8`} color={on > 0.5 ? INK : LINE} w={1.6} /></g>,
    S: () => <g><Gap {...place} g={16} /><Dot x={down ? x : x - 16} y={down ? y - 16 : y} r={3} color={color ?? INK} /><Dot x={down ? x : x + 16} y={down ? y + 16 : y} r={3} color={color ?? INK} /><Line d={shut ? (down ? `M${x} ${y - 16}v32` : `M${x - 16} ${y}h32`) : down ? `M${x} ${y - 16}l15 27` : `M${x - 16} ${y}l27 -15`} color={color ?? INK} w={2.4} /></g>,
    W: () => <g><Gap {...place} g={24} /><g transform={`translate(${x} ${y}) rotate(${down ? 90 : 0})`}><path d="M-24 0q6 -13 12 0q6 -13 12 0q6 -13 12 0q6 -13 12 0" stroke={color ?? LINE} strokeWidth="2.2" /></g></g>,
    D: () => <g transform={`translate(${x} ${y}) rotate(${(down ? 90 : 0) + turn})`}><path d="M-9 -9V9L8 0Z" fill={color ?? BACK} stroke={color ?? LINE} strokeWidth="2" strokeLinejoin="round" /><path d="M8 -9V9" stroke={color ?? LINE} strokeWidth="2.4" /></g>,
    Z: () => <g transform={`translate(${x} ${y}) rotate(${(down ? 90 : 0) + turn})`}><path d="M-9 -9V9L8 0Z" fill={color ?? BACK} stroke={color ?? HOT} strokeWidth="2" strokeLinejoin="round" /><path d="M13 -12L8 -9V9L3 12" stroke={color ?? HOT} strokeWidth="2.4" /></g>,
    M: () => <g><circle cx={x} cy={y} r="14" fill={BACK} stroke={color ?? LINE} strokeWidth="2" /><Note x={x} y={y + 5} color={INK}>{letter}</Note></g>,
  }[kind[0]]();
  return <g>{thing}{words && <Note x={x + note[0] + dx} y={y + note[1] + dy} at={down ? (left ? "end" : "start") : "middle"} color={color ?? TEXT} size={size}>{words}</Note>}</g>;
}

/**
 * A circuit: `wires` are paths, `parts` stand on them, `flows` are [points, steps in a second] for the moving charges,
 * `nodes` are [x, y, name, dx, dy, colour].
 */
export const Circuit = ({ wires, parts = [], flows = [], nodes = [], t = 0, gap = 22 }) => (
  <g>
    <Line d={wires} />
    {flows.map(([on, rate], i) => (rate ? <Flow key={i} on={on} t={t} rate={rate} gap={gap} /> : null))}
    {parts.map((part, i) => <Part key={i} part={part} />)}
    {nodes.map(([x, y, name, dx = 0, dy = -9, color = INK]) => <g key={`${x} ${y}`}><Dot x={x} y={y} r={3.4} color={color} />{name && <Note x={x + dx} y={y + dy} color={color}>{name}</Note>}</g>)}
  </g>
);

/** The bar of a level that falls or grows, for voltages, charges and energies. `share` is from 0 to 1. */
export const Level = ({ x, y, h = 90, w = 16, share, color = HOT, children }) => (
  <g><rect x={x - w / 2} y={y - h} width={w} height={h} rx="2" stroke={SOFT} strokeWidth="1.6" /><rect x={x - w / 2} y={y - h * share} width={w} height={h * share} rx="2" fill={color} fillOpacity="0.7" /><Note x={x} y={y + 16} size={13}>{children}</Note></g>
);

/** A logic gate as a box. Its middle is at x, y. */
export const Gate = ({ x, y, w = 62, h = 42, color = LINE, children }) => <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="6" stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x} y={y + 5} color={INK} size={13}>{children}</Note></g>;
