import { Arrow, Dot, Flow, Line, Note, Ring } from "./kit";
import { GOOD, HOT, INK, LINE, TAU, TEXT, clamp, inkOn, range } from "./math";
import { MOLECULES, layout } from "./molecule";

// Things for pictures in chemistry.
const FILL = "var(--bg-tertiary)"; const DARK = "var(--bg-secondary)";
const LOOK = { H: [6, "var(--stage)", INK, INK], C: [9, LINE, DARK, DARK], O: [9, HOT, DARK, inkOn(HOT)], N: [9, INK, DARK, DARK], A: [9, HOT, DARK, inkOn(HOT)], B: [9, INK, DARK, DARK] };
/** An atom as a ball with its letters. */
export const Atom = ({ x, y, name, s = 1, r, color, words }) => { const [size, fill, edge, ink] = LOOK[name] ?? [11, FILL, INK, INK]; const R = (r ?? size) * s; const letters = Math.min(14, R * (String(words ?? name).length > 1 ? 0.88 : 1.12)); return <g><circle cx={x} cy={y} r={R} fill={color ?? fill} stroke={color ? DARK : edge} strokeWidth="1.4" />{R > 7 && <Note x={x} y={y + letters * 0.36} color={color ? inkOn(color) : ink} size={letters}>{words ?? name}</Note>}</g>; };
/** A small molecule as balls. */
export const Mol = ({ x, y, kind, s = 1, turn = 0, opacity }) => { const [c, q] = [Math.cos(turn), Math.sin(turn)]; return <g opacity={opacity}>{MOLECULES[kind].map(([name, a, b], i) => <Atom key={i} x={x + (a * c - b * q) * s} y={y + (a * q + b * c) * s} name={name} s={s} />)}</g>; };

/** A structure that is written as in SMILES (see molecule.js). `k` is the length of a bond, x and y are the middle. */
export function Struct({ of, x, y, k = 26, size = 14, color = INK, ends = true, turn = 0, opacity, nums = {}, numColor = GOOD }) {
  const { atoms, bonds, rings } = layout(of, ends, turn);
  const tint = (mark) => (mark === "hot" ? HOT : mark === "good" ? GOOD : color);
  const at = ({ x: a, y: b }) => [a * k, b * k];
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {bonds.map(([p, q, order, home], i) => {
        const [[x1, y1], [x2, y2]] = [at(atoms[p]), at(atoms[q])];
        const [ux, uy] = [(x2 - x1) / k, (y2 - y1) / k];
        // Room for the letters: more when the bond leaves on the side of the longer words
        const room = (atom, dx, dy) => (atom.words ? size * (0.62 + (Math.abs(dy) < 0.75 && atom.words.length > 1 && (atom.left ? dx < 0 : dx > 0) ? 0.5 * atom.words.length : 0) * Math.abs(dx)) : 0);
        const [a, b] = [Math.min(k * 0.45, room(atoms[p], ux, uy)), k - Math.min(k * 0.45, room(atoms[q], -ux, -uy))];
        const spot = (s, side = 0) => `${(x1 + ux * s - uy * side).toFixed(1)} ${(y1 + uy * s + ux * side).toFixed(1)}`;
        const paint = atoms[p].mark && atoms[p].mark === atoms[q].mark ? tint(atoms[p].mark) : color;
        if (order === "wedge") return <path key={i} d={`M${spot(a)}L${spot(b, 4.5)}L${spot(b, -4.5)}Z`} fill={paint} />;
        if (order === "dash") return <path key={i} d={range(6).map((n) => { const s = a + ((b - a) * (n + 0.5)) / 6; return `M${spot(s, 0.8 + n * 0.7)}L${spot(s, -0.8 - n * 0.7)}`; }).join("")} stroke={paint} strokeWidth="1.8" />;
        if (order === 2 && home) { const side = (home[0] * k - x1) * -uy + (home[1] * k - y1) * ux > 0 ? 4.6 : -4.6; return <g key={i}><Line d={`M${spot(a)}L${spot(b)}`} color={paint} /><Line d={`M${spot(Math.max(a, k * 0.16), side)}L${spot(Math.min(b, k * 0.84), side)}`} color={paint} /></g>; }
        return <g key={i}>{(order === 2 ? [-2.5, 2.5] : order === 3 ? [-4.2, 0, 4.2] : [0]).map((side) => <Line key={side} d={`M${spot(a, side)}L${spot(b, side)}`} color={paint} />)}</g>;
      })}
      {rings.map(([a, b, n]) => <circle key={`${a}${b}`} cx={a * k} cy={b * k} r={k * (n === 6 ? 0.56 : 0.44)} stroke={color} strokeWidth="1.5" />)}
      {atoms.map((atom, i) => { const mine = bonds.filter(([p, q]) => p === i || q === i); return !atom.words && mine.length === 2 && mine.every(([, , n]) => n === 2) && <Dot key={`m${i}`} x={atom.x * k} y={atom.y * k} r={3.4} color={color} />; })}
      {Object.entries(nums).map(([i, words]) => { const [a, b] = at(atoms[i]); const [sx, sy] = bonds.filter(([p, q]) => p === Number(i) || q === Number(i)).reduce(([u, v], [p, q]) => { const o = atoms[p === Number(i) ? q : p]; return [u + o.x - atoms[i].x, v + o.y - atoms[i].y]; }, [0, 0]); const n = Math.hypot(sx, sy); const [dx, dy] = atoms[i].words.length > 1 ? [0, sy < 0 ? 1 : -1] : n < 0.2 ? [0, -1] : [-sx / n, -sy / n]; const far = size * (atoms[i].words ? 1.25 : 0.95); return <Note key={`n${i}`} x={a + dx * far} y={b + dy * far + size * 0.33} color={numColor} size={size - 1}>{words}</Note>; })}
      {atoms.map((atom, i) => { const [a, b] = at(atom); const wide = atom.words.length > 1; const half = size * 0.36 * (atom.letter?.length > 1 ? 1.6 : 1); return atom.words ? <Note key={i} x={wide ? a + (atom.left ? half : -half) : a} y={b + size * 0.35} at={wide ? (atom.left ? "end" : "start") : "middle"} color={tint(atom.mark)} size={size}>{atom.words}{atom.over && <tspan x={a} dy={atom.over * size * 0.92}>H</tspan>}</Note> : atom.mark && <Dot key={i} x={a} y={b} r={4.5} color={tint(atom.mark)} />; })}
    </g>
  );
}
/** The arrow of a reaction with words above and below. `x` is its middle. `both` for an equilibrium. */
export const To = ({ x, y, w = 50, children, below, color = LINE, both, size = 13 }) => (
  <g>{both ? <><Arrow from={[x - w / 2, y - 3]} to={[x + w / 2, y - 3]} color={color} /><Arrow from={[x + w / 2, y + 4]} to={[x - w / 2, y + 4]} color={color} /></> : <Arrow from={[x - w / 2, y]} to={[x + w / 2, y]} color={color} />}{children && <Note x={x} y={y - 9} size={size}>{children}</Note>}{below && <Note x={x} y={y + 19} size={size}>{below}</Note>}</g>
);

/** Boxes of a subshell with electrons: `n` of them, `up` first one each (Hund). `x` is the left end. */
export const Boxes = ({ x, y, orbitals, n, name, s = 22, color = HOT }) => (
  <g>{range(orbitals).map((i) => { const up = i < Math.min(n, orbitals); const down = i < n - orbitals; const cx = x + i * s + s / 2; return <g key={i}><rect x={x + i * s} y={y - s / 2} width={s} height={s} stroke={LINE} strokeWidth="1.6" fill={FILL} />{up && <Arrow from={[cx - (down ? 4 : 0), y + s * 0.32]} to={[cx - (down ? 4 : 0), y - s * 0.34]} color={color} w={1.7} />}{down && <Arrow from={[cx + 4, y - s * 0.32]} to={[cx + 4, y + s * 0.34]} color={color} w={1.7} />}</g>; })}{name && <Note x={x + (orbitals * s) / 2} y={y + s / 2 + 16} size={13}>{name}</Note>}</g>
);
/** The shells of an atom with their electrons. */
export const Shells = ({ x, y, z, shells, r0 = 18, step = 15, t = 0, color = LINE, hot }) => <g><circle cx={x} cy={y} r={r0 * 0.62} fill={HOT} fillOpacity="0.85" /><Note x={x} y={y + 4.5} size={12} color={inkOn(HOT)}>{z}</Note>{shells.map((n, i) => { const r = r0 + step * i; return <g key={i}><Ring x={x} y={y} r={r} color={color} w={1.4} />{range(n).map((k) => { const a = (k / n) * TAU + t * (0.8 / (i + 1)) + i; return <Dot key={k} x={x + r * Math.cos(a)} y={y + r * Math.sin(a)} r={3.2} color={i === shells.length - 1 && hot ? hot : INK} />; })}</g>; })}</g>;

/** A conical flask with a liquid. `y` is its bottom. */
export const Flask = ({ x, y, s = 1, level = 0.45, color = HOT, deep = 0.3, children }) => { const [w, h] = [46 * s, 92 * s]; const half = (v) => (v < 0.68 ? w - (w - 10 * s) * (v / 0.68) : 10 * s); return <g><path d={`M${x - w} ${y}L${x - half(level)} ${y - h * level}H${x + half(level)}L${x + w} ${y}Z`} fill={color} fillOpacity={deep} /><path d={`M${x - 10 * s} ${y - h}V${y - h * 0.68}L${x - w} ${y}H${x + w}L${x + 10 * s} ${y - h * 0.68}V${y - h}`} stroke={LINE} strokeWidth="2.2" /><Line d={`M${x - 13 * s} ${y - h}H${x + 13 * s}`} w={2.2} />{children && <Note x={x} y={y - h * 0.16} color={INK} size={13}>{children}</Note>}</g>; };
/** A burette: `used` from 0 to 1. `y` is its tip. */
export const Burette = ({ x, y, h = 100, used = 0, color = INK, drops }) => <g><rect x={x - 7} y={y - h} width="14" height={h - 14} stroke={LINE} strokeWidth="1.8" /><rect x={x - 6} y={y - h + (h - 16) * clamp(used)} width="12" height={(h - 16) * (1 - clamp(used))} fill={color} fillOpacity="0.35" />{range(9).map((i) => <Line key={i} d={`M${x - 7} ${y - h + 8 + i * ((h - 26) / 8)}h5`} color={LINE} w={1.2} />)}<Line d={`M${x} ${y - 14}V${y}M${x - 8} ${y - 10}H${x + 8}`} color={LINE} w={2.4} />{drops && <Dot x={x} y={y + 8} r={2.6} color={color} />}</g>;
/** A test tube or a wide jar with a liquid and solid on its ground. */
export const Tube = ({ x, y, w = 26, h = 84, level = 0.55, color = HOT, deep = 0.3, solid, children }) => { const r = w / 2; const c = Math.min(r, 18); const top = y - h * level; const wall = (d) => `V${y - c}Q${x - r + d} ${y - d} ${x - r + c} ${y - d}H${x + r - c}Q${x + r - d} ${y - d} ${x + r - d} ${y - c}`; return <g><path d={`M${x - r} ${top}${wall(0)}V${top}Z`} fill={color} fillOpacity={deep} />{solid && <path d={`M${x - r + 1.5} ${y - c}${wall(1.5)}Q${x} ${y - c - 7} ${x - r + 1.5} ${y - c}Z`} fill={solid} />}<path d={`M${x - r} ${y - h}${wall(0)}V${y - h}`} stroke={LINE} strokeWidth="2.2" /><Line d={`M${x - r - 3} ${y - h}H${x + r + 3}`} w={2.2} />{children && <Note x={x} y={y + 20} size={13}>{children}</Note>}</g>; };
/** Ions or particles spread in a box: `n` of them, wandering with the time. */
export const Crowd = ({ x, y, w, h, n, t = 0, r = 4, color = HOT, seed = 1, children }) => range(n).map((i) => { const [a, b] = [x + r + ((i * 0.75488 + seed * 0.31) % 1) * (w - 2 * r), y + r + ((i * 0.56984 + seed * 0.47) % 1) * (h - 2 * r)]; const [cx, cy] = [clamp(a + 5 * Math.sin(t * 1.3 + i * 2), x + r, x + w - r), clamp(b + 5 * Math.cos(t * 1.1 + i * 3), y + r, y + h - r)]; return children ? <g key={i} transform={`translate(${cx} ${cy})`}>{children}</g> : <Dot key={i} x={cx} y={cy} r={r} color={color} />; });

/** An orbital in cross-section: s with `n` - 1 empty shells, p with two lobes, d with four, f with six. */
export const Orbital = ({ x, y, kind, n = 1, s = 1, color = HOT }) => {
  if (kind === "s") return <g>{range(n).map((i) => { const k = n - i; return <circle key={i} cx={x} cy={y} r={(34 * s * k) / n} fill={k % 2 === n % 2 ? color : FILL} fillOpacity={k % 2 === n % 2 ? 0.42 : 1} stroke={k === n ? color : LINE} strokeWidth="1.5" strokeDasharray={k === n ? undefined : "3 4"} />; })}</g>;
  const lobes = { p: 2, d: 4, f: 6 }[kind];
  return <g>{range(lobes).map((i) => <path key={i} d={`M0 0C${kind === "p" ? 24 : 18 - lobes} -14 ${kind === "p" ? 22 : 17 - lobes} -36 0 -36C${kind === "p" ? -22 : lobes - 17} -36 ${kind === "p" ? -24 : lobes - 18} -14 0 0Z`} transform={`translate(${x} ${y}) rotate(${(i * 360) / lobes + (kind === "d" ? 45 : 0)}) scale(${s})`} fill={i % 2 ? INK : color} fillOpacity={i % 2 ? 0.2 : 0.45} stroke={i % 2 ? INK : color} strokeWidth="1.5" />)}<Dot x={x} y={y} r={2.5} color={INK} /></g>;
};
/** Where an element stands in the table: [column from 0, row from 0]. The f elements stand below. */
const seat = (z) => {
  if (z === 1) return [0, 0]; if (z === 2) return [17, 0];
  if (z < 19) { const i = z < 11 ? z - 3 : z - 11; return [i < 2 ? i : i + 10, z < 11 ? 1 : 2]; }
  if (z < 55) return [(z - 19) % 18, z < 37 ? 3 : 4];
  const i = z - (z < 87 ? 55 : 87); const row = z < 87 ? 5 : 6;
  return i < 2 ? [i, row] : i < 16 ? [i + 1, row + 2.4] : [i - 14, row];
};
/** The table of the elements. `on` gives colours and words: { 51: ["Sb", GOOD] }. */
export const Elements = ({ x, y, s = 18, on = {}, f = true, last = 118 }) => <g>{range(last).map((i) => { const z = i + 1; const [a, b] = seat(z); if (!f && b > 6.5) return null; const [words, color] = on[z] ?? []; return <g key={z}><rect x={x + a * s + 1} y={y + b * s + 1} width={s - 2} height={s - 2} rx="2" fill={color ?? FILL} fillOpacity={color ? 0.85 : 1} stroke={color ?? "var(--border-primary)"} strokeWidth="1" />{words && <Note x={x + a * s + s / 2} y={y + b * s + s / 2 + 4} size={11} color={inkOn(color)}>{words}</Note>}</g>; })}</g>;

const ring = (n, y = 0, from = 0) => range(n).map((i) => { const a = from + (i / n) * TAU; return [Math.cos(a), y, Math.sin(a)]; });
const UP = [[0, 1, 0], [0, -1, 0]];
/** The places of the electron pairs around an atom. */
const PAIRS = {
  line: [[1, 0, 0], [-1, 0, 0]],
  flat: [[0, 1, 0], [0.866, -0.5, 0], [-0.866, -0.5, 0]],
  tetra: [[0, 1, 0], ...ring(3, -0.333, 0.5).map(([a, b, c]) => [a * 0.943, b, c * 0.943])],
  bipy: [...UP, ...ring(3)],
  octa: [...UP, ...ring(4)],
  seven: [...UP, ...ring(5)],
};
const VIEW = { line: 0, flat: 0, tetra: -0.95, bipy: 3, octa: 0.72, seven: 0.3 };
/**
 * A molecule in space. `of` says how the electron pairs stand (line, flat, tetra, bipy, octa, seven). `ends` are the names
 * at the places, null for a lone pair and undefined for nothing. `arms` are pairs of places that one ligand holds. `turn` turns it from its best view. The first two places of bipy, octa and seven are up and down.
 */
export const Shape = ({ x, y, of, centre, ends, s = 40, turn = 0, tilt = of === "flat" || of === "line" ? 0 : 0.32, color, lone = HOT, r = 12, bond = INK, opacity, spin = 0, arms = [], long = 1 }) => {
  const view = VIEW[of] + turn;
  const parts = PAIRS[of].map(([a, b0, c], i) => {
    const b = i < 2 ? b0 * long : b0;
    const [u, w] = [a * Math.cos(view) + c * Math.sin(view), c * Math.cos(view) - a * Math.sin(view)];
    const [v, z] = [b * Math.cos(tilt) - w * Math.sin(tilt), b * Math.sin(tilt) + w * Math.cos(tilt)];
    const k = s * (1 + z * 0.12);
    return { i, z, dx: (u * Math.cos(spin) - v * Math.sin(spin)) * k, dy: -(u * Math.sin(spin) + v * Math.cos(spin)) * k, name: ends[i] };
  });
  // Ligands that hold with two ends: a bow outside the bonds
  const bows = arms.map(([i, j]) => { const [p, q] = [parts[i], parts[j]]; const [mx, my] = [p.dx + q.dx, p.dy + q.dy]; const l = Math.hypot(mx, my) || 1; const far = (s * 2.1) / Math.max(l, s * 0.7); return { z: (p.z + q.z) / 2, d: `M${x + p.dx} ${y + p.dy}Q${x + mx * far * 0.62} ${y + my * far * 0.62} ${x + q.dx} ${y + q.dy}` }; });
  const shown = parts.filter(({ name }) => name !== undefined).sort((a, b) => a.z - b.z);
  const draw = ({ i, z, dx, dy, name }) => {
    if (name === null) { const angle = (Math.atan2(dy, dx) * 180) / Math.PI; const l = Math.max(0.55, Math.hypot(dx, dy) / s) * s * 0.78; return <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}><path d={`M${r * 0.6} 0C${l * 0.6} ${-l * 0.42} ${l} ${-l * 0.34} ${l} 0C${l} ${l * 0.34} ${l * 0.6} ${l * 0.42} ${r * 0.6} 0Z`} fill={lone} fillOpacity="0.28" stroke={lone} strokeWidth="1.4" /><Dot x={l * 0.76} y={-3.6} r={2.2} color={lone} /><Dot x={l * 0.76} y={3.6} r={2.2} color={lone} /></g>; }
    const from = z > 0.02 ? Math.min(0.9, r / Math.hypot(dx, dy)) : 0;
    return <g key={i}><Line d={`M${x + dx * from} ${y + dy * from}L${x + dx} ${y + dy}`} color={bond} w={2.4 + z * 0.8} /><Atom x={x + dx} y={y + dy} name={name} r={r * (0.86 + z * 0.1)} color={color?.[name]} /></g>;
  };
  const bow = ({ d }) => <Line key={d} d={d} color={LINE} w={2.4} />;
  return <g opacity={opacity}>{bows.filter(({ z }) => z < 0).map(bow)}{shown.filter(({ z }) => z < 0.02).map(draw)}<Atom x={x} y={y} name={centre} r={r} color={color?.centre} />{bows.filter(({ z }) => z >= 0).map(bow)}{shown.filter(({ z }) => z >= 0.02).map(draw)}</g>;
};

/** The molecule orbitals of two atoms of period 2, with `n` outer electrons. `heavy` from O₂ on. `y` is the lowest line. */
export const Mos = ({ x, y, n = 0, heavy, step = 23, s = 17, names = true, hot = GOOD, from = 0 }) => {
  const list = [["σ2s", 1], ["σ*2s", 1], ...(heavy ? [["σ2p", 1], ["π2p", 2]] : [["π2p", 2], ["σ2p", 1]]), ["π*2p", 2], ["σ*2p", 1]];
  let rest = n;
  return list.map(([name, width], i) => {
    const e = Math.min(rest, width * 2); rest -= e;
    if (i < from) return null;
    const v = y - (i - from) * step;
    return <g key={name}>{range(width).map((k) => { const cx = x + (k - (width - 1) / 2) * (s + 6); const [up, down] = [k < Math.min(e, width), k < e - width]; const color = up && !down ? hot : HOT; return <g key={k}><Line d={`M${cx - s / 2} ${v}H${cx + s / 2}`} color={name.includes("*") ? LINE : INK} w={2.2} />{up && <Arrow from={[cx - (down ? 3.5 : 0), v + 7]} to={[cx - (down ? 3.5 : 0), v - 8]} color={color} w={1.6} />}{down && <Arrow from={[cx + 3.5, v - 7]} to={[cx + 3.5, v + 8]} color={color} w={1.6} />}</g>; })}{names && <Note x={x - s - 14} y={v + 4.5} at="end" size={12}>{name}</Note>}</g>;
  });
};

/** Names in frames, in rows of `cols`: [words, true for green or a colour]. */
export const Tiles = ({ list, x = 30, y = 26, cols = 4, w = 76, h = 42, gap = 12, size = 14 }) => list.map(([words, on], i) => { const color = on === true ? GOOD : on || LINE; const [a, b] = [x + (i % cols) * (w + gap), y + Math.floor(i / cols) * (h + gap)]; return <g key={i}><rect x={a} y={b} width={w} height={h} rx="6" stroke={color} strokeWidth={on ? 2.4 : 1.6} fill={FILL} /><Note x={a + w / 2} y={b + h / 2 + size * 0.36} color={on ? color : INK} size={size}>{words}</Note></g>; });

/** Energies step by step, up and down from the first line: [change, words, colour]. `k` is the height of one unit. */
export const Stairs = ({ x, y, k, w = 46, steps, size = 12, end, show = steps.length }) => {
  let e = 0;
  return <g><Line d={`M${x - 6} ${y}H${x + w * 0.5}`} color={INK} w={2.2} />{steps.slice(0, show).map(([d, words, color = d > 0 ? HOT : LINE], i) => { const from = y - e * k; e += d; const to = y - e * k; const cx = x + w * (i + 0.35); const last = i === steps.length - 1; return <g key={i}><Arrow from={[cx, from]} to={[cx, to]} color={color} w={2} /><Line d={`M${cx - 8} ${to}H${cx + w * (last ? 0.6 : 1.15)}`} color={last && end ? GOOD : INK} w={2.2} />{words && <Note x={cx + 6} y={Math.abs(d * k) < 15 ? Math.min(from, to) - 6 : (from + to) / 2 + 4.5} at="start" size={size} color={color === LINE ? undefined : color}>{words}</Note>}</g>; })}</g>;
};

/** A U-shaped tube with a skin in the middle that only lets water through. `rise` is how much higher the right side stands, `n` its particles, `press` the words on a piston there. */
export const Osmo = ({ x, y, rise = 0, n = 12, t = 0, press, r = 4, h = 104, w = 46, gap = 74, color = HOT, down = 0 }) => {
  const [a, b] = [x - gap - w / 2, x + gap - w / 2]; const base = y - 34; const [left, right] = [base - h * 0.42 + rise / 2 + down, base - h * 0.42 - rise / 2 - down * (press ? -1 : 1)];
  return (
    <g>
      <path d={`M${a} ${left}V${y}H${b + w}V${right}H${b}V${base}H${a + w}V${left}Z`} fill={INK} fillOpacity="0.08" />
      <path d={`M${a} ${base - h}V${y}H${b + w}V${base - h}M${a + w} ${base - h}V${base}H${b}V${base - h}`} stroke={LINE} strokeWidth="2.2" />
      <Line d={`M${a} ${left}h${w}M${b} ${right}h${w}`} color={INK} w={1.6} /><Line d={`M${x} ${base}V${y}`} color={INK} w={3} dash />
      <Crowd x={x + 6} y={base + 3} w={b + w - x - 8} h={y - base - 6} n={Math.round(n * 0.45)} t={t} r={r} color={color} seed={2} />
      <Crowd x={b + 2} y={right + 3} w={w - 4} h={base - right} n={n - Math.round(n * 0.45)} t={t} r={r} color={color} />
      {press && <g><rect x={b + 1} y={right - 9} width={w - 2} height="8" fill={INK} /><Arrow from={[b + w / 2, right - 50]} to={[b + w / 2, right - 12]} color={INK} w={3} /><Note x={b + w + 8} y={right - 30} at="start" color={INK}>{press === true ? "" : press}</Note></g>}
    </g>
  );
};
/** The pH scale from 0 to 14 with marks: [pH, words, colour, below]. */
export const Ph = ({ x = 40, y, w = 320, marks = [], ticks = [0, 7, 14] }) => <g><rect x={x} y={y - 5} width={w / 2} height="10" fill={HOT} fillOpacity="0.4" /><rect x={x + w / 2} y={y - 5} width={w / 2} height="10" fill={LINE} fillOpacity="0.4" /><rect x={x} y={y - 5} width={w} height="10" rx="2" stroke={LINE} strokeWidth="1.6" />{ticks.map((v) => <Note key={v} x={x + (v / 14) * w} y={y + 23} size={13}>{v}</Note>)}{marks.map(([v, words, color = INK, below]) => { const cx = x + (v / 14) * w; return <g key={`${v}${words}`}><path d={below ? `M${cx} ${y + 6}l-6 10h12Z` : `M${cx} ${y - 6}l-6 -10h12Z`} fill={color} /><Note x={cx} y={below ? y + 31 : y - 22} color={color} size={13}>{words}</Note></g>; })}</g>;

/** Bubbles that rise from `y` to the height `h` above it. */
export const Bubbles = ({ x, y, w = 14, h = 60, n = 6, t = 0, r = 3, color = INK }) => range(n).map((i) => { const s = (i / n + t * 0.45) % 1; return <Ring key={i} x={x + ((i * 0.618) % 1 - 0.5) * w + 2 * Math.sin(t * 3 + i)} y={y - s * h} r={r * (0.7 + 0.5 * s)} color={color} w={1.4} />; });
/**
 * A galvanic cell: two glasses with a metal each, joined by a salt bridge and by a wire with a meter. `left` and `right` are
 * [metal, words under the glass, colour]. With `on` electrons run through the wire from left to right.
 */
export const Cell = ({ x = 200, y = 158, left, right, volt = "V", t = 0, on, color = INK, gas, children }) => {
  const sides = [[x - 92, x - 116, left], [x + 92, x + 116, right]];
  const wire = [[x - 116, y - 104], [x - 116, y - 124], [x + 116, y - 124], [x + 116, y - 104]];
  return (
    <g>
      <Line d={`M${wire.map((q) => q.join(" ")).join("L")}`} color={LINE} />
      {sides.map(([cx, ex, [metal, words, tint = LINE]], i) => <g key={i}><path d={`M${cx - 52} ${y - 54}V${y}H${cx + 52}V${y - 54}Z`} fill={INK} fillOpacity="0.08" /><path d={`M${cx - 52} ${y - 72}V${y}H${cx + 52}V${y - 72}`} stroke={LINE} strokeWidth="2.2" /><Line d={`M${cx - 52} ${y - 54}H${cx + 52}`} color={LINE} w={1.4} /><rect x={ex - 6} y={y - 106} width="12" height="94" rx="1.5" fill={tint} />{gas === i && <Bubbles x={ex} y={y - 14} w={26} h={44} t={t} />}<Note x={ex + (i ? 13 : -13)} y={y - 88} at={i ? "start" : "end"} color={INK}>{metal}</Note><Note x={cx} y={y + 20} size={13}>{words}</Note></g>)}
      <path d={`M${x - 58} ${y - 22}V${y - 80}Q${x - 58} ${y - 88} ${x - 50} ${y - 88}H${x + 50}Q${x + 58} ${y - 88} ${x + 58} ${y - 80}V${y - 22}M${x - 48} ${y - 22}V${y - 78}H${x + 48}V${y - 22}`} stroke={LINE} strokeWidth="1.8" />
      {on && <Flow on={wire} t={t} rate={1.1} gap={26} r={3} color={GOOD} />}
      <rect x={x - 32} y={y - 138} width="64" height="28" rx="6" stroke={LINE} strokeWidth="2" fill={FILL} /><Note x={x} y={y - 119} color={color}>{volt}</Note>
      {children}
    </g>
  );
};
/** An electrolysis. The minus pole is on the left. `coat` is the metal on it from 0 to 1, `gases` the bubbles at both poles. */
export const Bath = ({ x = 200, y = 160, w = 190, h = 98, t = 0, coat = 0, gases = [0, 0], tint = LINE, metal = HOT, color = INK, deep = 0.08, names = [], children }) => {
  const [a, b] = [x - w * 0.27, x + w * 0.27]; const top = y - h - 26;
  return (
    <g>
      <rect x={x - w / 2} y={y - h * 0.8} width={w} height={h * 0.8} fill={color} fillOpacity={deep} />
      <path d={`M${x - w / 2} ${y - h}V${y}H${x + w / 2}V${y - h}`} stroke={LINE} strokeWidth="2.2" /><Line d={`M${x - w / 2} ${y - h * 0.8}h${w}`} color={LINE} w={1.4} />
      <Line d={`M${a} ${y - h - 4}V${top}H${x - 5}M${x + 5} ${top}H${b}V${y - h - 4}`} color={LINE} /><Line d={`M${x - 5} ${top - 6}v12`} color={INK} w={4} /><Line d={`M${x + 5} ${top - 11}v22`} color={INK} w={2.2} />
      {coat > 0 && <rect x={a - 5 - 6 * coat} y={y - h * 0.7} width={10 + 12 * coat} height={h * 0.7 - 12} rx="3" fill={metal} />}
      {[a, b].map((cx) => <rect key={cx} x={cx - 5} y={y - h - 6} width="10" height={h - 8} rx="1.5" fill={tint} />)}
      {gases.map((n, i) => n > 0 && <Bubbles key={i} x={i ? b : a} y={y - 16} w={30} h={h * 0.6} n={n} t={t} />)}
      <Note x={a - 14} y={top + 14} size={16} color={INK}>−</Note><Note x={b + 14} y={top + 14} size={16} color={INK}>+</Note>
      {names.map((words, i) => words && <Note key={i} x={i ? x + w / 2 + 10 : x - w / 2 - 10} y={y - h * 0.4} at={i ? "start" : "end"} size={13}>{words}</Note>)}
      {children}
    </g>
  );
};

/**
 * The five d orbitals between ligands, in two groups `gap` apart. `y` is their middle without ligands. `n` electrons, first
 * in pairs below when it is `low` spin. `tetra`: two below and three above.
 */
export const Splits = ({ x, y, gap = 50, n = 0, low, tetra, s = 20, words, side = 1, names }) => {
  const [down, up] = tetra ? [2, 3] : [3, 2];
  const order = low ? [...range(down), ...range(down), ...range(up).map((i) => down + i), ...range(up).map((i) => down + i)] : [...range(5), ...range(5)];
  const count = range(5).map((i) => order.slice(0, n).filter((k) => k === i).length);
  const row = (from, m, v) => range(m).map((i) => { const cx = x + (i - (m - 1) / 2) * (s + 6); const e = count[from + i]; const color = e === 1 ? GOOD : HOT; return <g key={from + i}><Line d={`M${cx - s / 2} ${v}h${s}`} color={INK} w={2.2} />{e > 0 && <Arrow from={[cx - (e > 1 ? 4 : 0), v + 8]} to={[cx - (e > 1 ? 4 : 0), v - 9]} color={color} w={1.7} />}{e > 1 && <Arrow from={[cx + 4, v - 8]} to={[cx + 4, v + 9]} color={color} w={1.7} />}</g>; });
  const [a, b] = [y + (gap * up) / 5, y - (gap * down) / 5];
  const edge = x + side * (s * 1.5 + 14);
  return <g>{row(0, down, a)}{row(down, up, b)}{words && <><Arrow both from={[edge, a]} to={[edge, b]} color={LINE} w={1.6} /><Note x={edge + side * 8} y={(a + b) / 2 + 5} at={side > 0 ? "start" : "end"} size={13}>{words}</Note></>}{names && <Note x={x} y={a + 26} size={13}>{names}</Note>}</g>;
};
/** The cage of white phosphorus and of its oxides: `o` 0, 6 (bridges) or 10 (and four at the ends). */
export const Cage = ({ x, y, s = 46, o = 0, hot }) => {
  const P = [[0, -0.98], [-0.95, 0.42], [0.95, 0.42], [0.18, 0.9]].map(([a, b]) => [x + a * s, y + b * s]);
  const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; const out = [[0, -1], [-1, 0.3], [1, 0.3], [0.2, 1]];
  return <g>{pairs.map(([i, j]) => { const [a, b] = [P[i], P[j]]; const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const [cx, cy] = [x + (mx - x) * 1.28, y + (my - y) * 1.28]; return <g key={`${i}${j}`}><Line d={o ? `M${a.join(" ")}L${cx} ${cy}L${b.join(" ")}` : `M${a.join(" ")}L${b.join(" ")}`} color={i === 1 && j === 2 ? LINE : INK} w={i === 1 && j === 2 ? 1.6 : 2.2} />{o > 0 && <Atom x={cx} y={cy} name="O" r={8} color={hot} />}</g>; })}{o > 6 && P.map(([a, b], i) => <g key={i}><Line d={`M${a - 2} ${b}l${out[i][0] * 26} ${out[i][1] * 26}M${a + 3} ${b}l${out[i][0] * 26} ${out[i][1] * 26}`} color={INK} w={1.8} /><Atom x={a + out[i][0] * 28} y={b + out[i][1] * 28} name="O" r={8} /></g>)}{P.map(([a, b], i) => <Atom key={i} x={a} y={b} name="P" r={11} />)}</g>;
};

/** A glass with a liquid. `level` is how full it is, from 0 to 1, and `deep` how strong the liquid looks. `x` is its middle, `y` its bottom. */
export const Glass = ({ x, y, w = 90, h = 100, level = 0.6, color = HOT, deep = 0.2, children }) => (
  <g>
    <path d={`M${x - w / 2 + 1} ${y - h * level}H${x + w / 2 - 1}V${y - 1}H${x - w / 2 + 1}Z`} fill={color} fillOpacity={deep} />
    <Line d={`M${x - w / 2} ${y - h * level}H${x + w / 2}`} color={color} w={1.6} />
    <Line d={`M${x - w / 2} ${y - h}V${y}H${x + w / 2}V${y - h}`} color={LINE} w={2.4} />
    {children && <Note x={x} y={y + 20} color={TEXT}>{children}</Note>}
  </g>
);
