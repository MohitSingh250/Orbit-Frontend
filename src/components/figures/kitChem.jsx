import { Line, Note } from "./kit";
import { HOT, INK, LINE, TEXT, rad, range } from "./math";

/** A molecule in space that is turned by `turn`. Atoms are [name, x, y, z, size], bonds are [from, to, how many]. "··" is a lone pair. */
export function Molecule({ atoms, bonds, turn, x = 200, y = 108, scale = 58, tilt = 18 }) {
  const placed = atoms.map(([name, ax, ay, az, size], i) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [rx, rz] = [ax * c + az * s, -ax * s + az * c];
    const [ct, st] = [Math.cos(rad(tilt)), Math.sin(rad(tilt))];
    return { name, size, i, x: x + rx * scale, y: y - (ay * ct - rz * st) * scale, z: ay * st + rz * ct };
  });
  const parts = [
    ...bonds.map(([a, b, n = 1], i) => ({ key: `b${i}`, z: (placed[a].z + placed[b].z) / 2 - 0.05, n, a: placed[a], b: placed[b] })),
    ...placed.map((atom) => ({ key: `a${atom.i}`, ...atom })),
  ].sort((p, q) => p.z - q.z);
  return parts.map((part) => {
    if (part.a) {
      // A bond begins at the skin of its atoms, so it does not cover their letters
      const [a, b] = [part.a, part.b];
      const far = Math.hypot(b.x - a.x, b.y - a.y, (b.z - a.z) * scale);
      const skin = (from, to) => [from.x + ((to.x - from.x) * from.size) / far, from.y + ((to.y - from.y) * from.size) / far];
      const [[x1, y1], [x2, y2]] = [skin(a, b), skin(b, a)];
      const length = Math.hypot(x2 - x1, y2 - y1) || 1;
      const [nx, ny] = [(y1 - y2) / length, (x2 - x1) / length];
      return <path key={part.key} d={range(part.n).map((k) => (k - (part.n - 1) / 2) * 7).map((d) => `M${x1 + nx * d} ${y1 + ny * d}L${x2 + nx * d} ${y2 + ny * d}`).join("")} stroke={LINE} strokeWidth="4" />;
    }
    const pair = part.name === "··";
    return (
      <g key={part.key}>
        <circle cx={part.x} cy={part.y} r={part.size * (1 + part.z * 0.1)} fill={pair ? HOT : part.size > 15 ? INK : "var(--text-secondary)"} fillOpacity={pair ? 0.3 : 1} stroke={pair ? HOT : "var(--stage)"} strokeWidth="1.5" />
        <Note x={part.x} y={part.y + 4.5} color={pair ? INK : "var(--bg-primary)"} size={13}>{part.name}</Note>
      </g>
    );
  });
}

/**
 * A structural formula on paper. Atoms are [words, x, y, colour], where "" is a corner of the carbon chain. Bonds are
 * [from, to, order, colour]: order 1, 2, 3, 1.5 for a half bond, "wedge" towards the reader or "dash" away from them.
 */
export function Formula({ atoms, bonds, x = 0, y = 0, scale = 1, size = 15 }) {
  const place = (i) => [atoms[i][1] * scale, atoms[i][2] * scale];
  return (
    <g transform={`translate(${x} ${y})`}>
      {bonds.map(([from, to, order = 1, color = INK], i) => {
        const [[x1, y1], [x2, y2]] = [place(from), place(to)];
        const length = Math.hypot(x2 - x1, y2 - y1);
        const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
        const room = (k) => (atoms[k][0] ? Math.min(length * 0.42, size * (0.62 + 0.24 * Math.abs(ux) * Math.min(3, String(atoms[k][0]).length - 1))) : 0);
        const [a, b] = [room(from), length - room(to)];
        const at = (s, side = 0) => `${(x1 + ux * s - uy * side).toFixed(1)} ${(y1 + uy * s + ux * side).toFixed(1)}`;
        if (order === "wedge") return <path key={i} d={`M${at(a)}L${at(b, 4.5)}L${at(b, -4.5)}Z`} fill={color} />;
        if (order === "dash") return <path key={i} d={range(6).map((n) => { const s = a + ((b - a) * (n + 0.5)) / 6; return `M${at(s, 0.8 + n * 0.75)}L${at(s, -0.8 - n * 0.75)}`; }).join("")} stroke={color} strokeWidth="1.8" />;
        const sides = order === 1 ? [0] : order === 3 ? [-4.5, 0, 4.5] : [-2.6, 2.6];
        return <g key={i}>{sides.map((side, n) => <Line key={side} d={`M${at(a, side)}L${at(b, side)}`} color={color} w={2} dash={order === 1.5 && n === 1} />)}</g>;
      })}
      {atoms.map(([words, ax, ay, color = INK], i) => words && <Note key={i} x={ax * scale} y={ay * scale + size * 0.35} color={color} size={size}>{words}</Note>)}
    </g>
  );
}

/** A glass with a liquid. `level` is how full it is, from 0 to 1, and `deep` how strong the liquid looks. `x` is its middle, `y` its bottom. */
export const Glass = ({ x, y, w = 90, h = 100, level = 0.6, color = HOT, deep = 0.2, children }) => (
  <g>
    <path d={`M${x - w / 2 + 1} ${y - h * level}H${x + w / 2 - 1}V${y - 1}H${x - w / 2 + 1}Z`} fill={color} fillOpacity={deep} />
    <Line d={`M${x - w / 2} ${y - h * level}H${x + w / 2}`} color={color} w={1.6} />
    <Line d={`M${x - w / 2} ${y - h}V${y}H${x + w / 2}V${y - h}`} color={LINE} w={2.4} />
    {children && <Note x={x} y={y + 20} color={TEXT}>{children}</Note>}
  </g>
);
