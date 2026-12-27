import { Arrow, Dot, Line, Note } from "../kit";
import { HOT, INK, LINE, mix, range, through, trace } from "../math";

/** A ray that grows along its path. `share` is how much of it is there. */
export function Ray({ on, share = 1, color = HOT, w = 2.2, dash }) {
  const lengths = on.slice(1).map(([x, y], i) => Math.hypot(x - on[i][0], y - on[i][1]));
  let left = share * lengths.reduce((a, b) => a + b, 0);
  const points = [on[0]];
  for (let i = 0; i < lengths.length && left > 0; i++) {
    const k = Math.min(1, left / lengths[i]);
    points.push([mix(on[i][0], on[i + 1][0], k), mix(on[i][1], on[i + 1][1], k)]);
    left -= lengths[i];
  }
  if (points.length < 2) return null;
  return <><Line d={through(points.slice(0, -1))} color={color} w={w} dash={dash} />{share < 1 || dash ? <Line d={through(points.slice(-2))} color={color} w={w} dash={dash} /> : <Arrow from={points.at(-2)} to={points.at(-1)} color={color} w={w} />}</>;
}

/** A field that points into the page, as small crosses, or out of it, as dots. */
export const Field = ({ x1, x2, y1, y2, out, step = 34 }) => (
  <g>
    {range(Math.floor((x2 - x1) / step) + 1).flatMap((i) => range(Math.floor((y2 - y1) / step) + 1).map((j) => {
      const [x, y] = [x1 + i * step, y1 + j * step];
      return out ? <circle key={`${i} ${j}`} cx={x} cy={y} r="1.8" fill={LINE} opacity="0.7" /> : <path key={`${i} ${j}`} d={`M${x - 3.5} ${y - 3.5}l7 7m0 -7l-7 7`} stroke={LINE} strokeWidth="1.3" opacity="0.7" />;
    }))}
  </g>
);

export const Joints = ({ at }) => at.map(([x, y]) => <Dot key={`${x} ${y}`} x={x} y={y} r={3.5} color={LINE} />);

/** A small charge with its sign. */
export const Charge = ({ x, y, r = 7, plus, color = plus ? HOT : INK, ...props }) => (
  <g {...props}><circle cx={x} cy={y} r={r} fill={color} /><path d={`M${x - r * 0.5} ${y}h${r}${plus ? `M${x} ${y - r * 0.5}v${r}` : ""}`} stroke="var(--stage)" strokeWidth={Math.max(1.2, r * 0.24)} /></g>
);

/** A short train of light waves. `x` and `y` are its middle, `turn` the direction in degrees. */
export const Photon = ({ x, y, long = 34, wave = 11, high = 5, turn = 0, color = HOT, w = 2.2, ...props }) => (
  <path d={through(trace((s) => [s, -high * Math.sin((2 * Math.PI * s) / wave) * Math.cos((Math.PI * s) / long)], -long / 2, long / 2, 48))} transform={`translate(${x} ${y}) rotate(${turn})`} stroke={color} strokeWidth={w} {...props} />
);

/** A lamp or a meter in a circuit: a circle on the wire with a cross or a letter in it. */
export const Round = ({ x, y, r = 15, color = LINE, letter, children, note = [0, -22], at }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="var(--stage)" stroke={color} strokeWidth="2.2" />
    {letter ? <Note x={x} y={y + 5} color={INK}>{letter}</Note> : <path d={`M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}M${x + r * 0.7} ${y - r * 0.7}L${x - r * 0.7} ${y + r * 0.7}`} stroke={color} strokeWidth="1.8" />}
    {children && <Note x={x + note[0]} y={y + note[1]} at={at}>{children}</Note>}
  </g>
);
