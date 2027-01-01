import { Arrow, Dot, Line, Note } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, clamp, grid, inkOn, range, through } from "./math";

// What maths questions need: number lines, planes, matrices, sets, dice, trees and bodies in space.

/** A table of squares. `x`, `y` is the corner at the top left, `s` the size [w, h]. `fill` and `words` get (row, column). */
export const Cells = ({ x, y, rows, cols, s: [w, h] = [24, 24], fill, words, size = 13, color, opacity = 0.32 }) => range(rows * cols).map((n) => {
  const [i, j] = [Math.floor(n / cols), n % cols];
  const paint = fill?.(i, j) || undefined;
  return <g key={n}><rect x={x + j * w} y={y + i * h} width={w} height={h} fill={paint ?? "none"} fillOpacity={opacity} stroke={LINE} strokeWidth="1.2" />{words && <Note x={x + (j + 0.5) * w} y={y + (i + 0.5) * h + size * 0.35} size={size} color={color?.(i, j) ?? INK}>{words(i, j)}</Note>}</g>;
});

/** A matrix round the middle `x`, `y`. `bars` makes it a determinant. `on` gives the colour of the element (row, column). */
export const Mat = ({ x, y, rows, w = 32, h = 26, size = 15, on, bars, color = LINE }) => {
  const [a, b] = [(rows[0].length * w) / 2, (rows.length * h) / 2];
  const side = (k) => (bars ? `M${x + k * (a + 2)} ${y - b}V${y + b}` : `M${x + k * (a - 4)} ${y - b}Q${x + k * (a + 9)} ${y} ${x + k * (a - 4)} ${y + b}`);
  return <g><Line d={side(-1) + side(1)} color={color} />{rows.map((row, i) => row.map((v, j) => <Note key={`${i} ${j}`} x={x - a + (j + 0.5) * w} y={y - b + (i + 0.5) * h + size * 0.35} size={size} color={on?.(i, j) || INK}>{String(v).replace(/^-/, "−")}</Note>))}</g>;
};

/** A line of numbers from `from` to `to`. `marks` are numbers or [number, words]. `children` gets the place of a number. */
export const Numbers = ({ x = 30, y, w = 330, from, to, marks = [], name, size = 13, children }) => {
  const at = (v) => x + ((v - from) / (to - from)) * w;
  return <g><Arrow from={[x - 12, y]} to={[x + w + 16, y]} color={LINE} w={1.6} />{marks.map((m) => { const [v, words] = Array.isArray(m) ? m : [m, String(m).replace("-", "−")]; return <g key={v}><Line d={`M${at(v)} ${y - 4}v8`} w={1.6} /><Note x={at(v)} y={y + 20} size={size}>{words}</Note></g>; })}{name && <Note x={x + w + 16} y={y - 9} at="end" size={13}>{name}</Note>}{children?.(at)}</g>;
};
/** A stretch of a line of numbers. `open` says which ends do not belong to it: "l", "r" or "lr". */
export const Stretch = ({ from, to, y, color = GOOD, open = "", ends = true }) => <g><Line d={`M${from} ${y}H${to}`} color={color} w={4.5} opacity="0.75" />{ends && [["l", from], ["r", to]].map(([k, x]) => <circle key={k} cx={x} cy={y} r="4.6" fill={open.includes(k) ? "var(--stage)" : color} stroke={color} strokeWidth="2" />)}</g>;

/** Circles for sets: [x, y, r, name, place of the name x, y, colour]. */
export const Venn = ({ list, frame: box, name }) => <g>{box && <rect x={box[0]} y={box[1]} width={box[2] - box[0]} height={box[3] - box[1]} rx="8" stroke={SOFT} strokeWidth="2" />}{name && <Note x={box[2] - 10} y={box[3] - 12} at="end">{name}</Note>}{list.map(([x, y, r, words, nx, ny, color = LINE]) => <g key={words}><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2" fill={color} fillOpacity="0.08" /><Note x={nx} y={ny} color={INK}>{words}</Note></g>)}</g>;

/** Arrows from one set of things to another. `pairs` are [from, to, colour]. */
export const Maps = ({ x = 90, w = 200, y = 30, step = 30, from, to, pairs = [], names = [], r = 11 }) => {
  const tall = Math.max(from.length, to.length);
  const place = (list, i) => y + ((tall - list.length) / 2 + i) * step;
  const row = (list, px) => list.map((words, i) => <Note key={i} x={px} y={place(list, i) + 5} color={INK} size={15}>{words}</Note>);
  return <g>{[x, x + w].map((px, i) => <g key={px}><rect x={px - 24} y={y - step * 0.7} width="48" height={(tall + 0.4) * step} rx="24" stroke={LINE} strokeWidth="1.8" />{names[i] && <Note x={px + (i ? 40 : -40)} y={y - 2} at={i ? "start" : "end"}>{names[i]}</Note>}</g>)}{row(from, x)}{row(to, x + w)}{pairs.map(([i, j, color = HOT], k) => <Arrow key={k} from={[x + r + 2, place(from, i)]} to={[x + w - r - 3, place(to, j)]} color={color} w={1.9} />)}</g>;
};

/** A plane with equal units. `x`, `y` is the origin, `k` the length of 1, `reach` is [left, right, down, up] in units. `children` gets the function for places. */
export const Plane = ({ x = 200, y = 100, k = 20, reach, names = ["x", "y"], xt = [], yt = [], net, children }) => {
  const at = grid(x, y, k);
  const [l, r, d, u] = reach;
  const words = (v) => (Array.isArray(v) ? v : [v, String(v).replace("-", "−")]);
  return (
    <g>
      {net && <Line d={range(r + l + 1).map((i) => `M${at([i - l, 0])[0]} ${y + d * k}V${y - u * k}`).join("") + range(u + d + 1).map((i) => `M${x - l * k} ${at([0, i - d])[1]}H${x + r * k}`).join("")} color={SOFT} w={1} />}
      <Arrow from={[x - l * k, y]} to={[x + r * k + 12, y]} color={LINE} w={1.5} /><Arrow from={[x, y + d * k]} to={[x, y - u * k - 10]} color={LINE} w={1.5} />
      <Note x={x + r * k + 14} y={y - 8} at="end" size={13}>{names[0]}</Note><Note x={x + 8} y={y - u * k - 3} at="start" size={13}>{names[1]}</Note>
      {xt.map(words).map(([v, w]) => <g key={v}><Line d={`M${x + v * k} ${y - 4}v8`} w={1.5} /><Note x={x + v * k} y={y + 18} size={13}>{w}</Note></g>)}
      {yt.map(words).map(([v, w]) => <g key={v}><Line d={`M${x - 4} ${y - v * k}h8`} w={1.5} /><Note x={x - 9} y={y - v * k + 4.5} at="end" size={13}>{w}</Note></g>)}
      {children?.(at)}
    </g>
  );
};
/** A point with words beside it. */
export const Point = ({ p: [x, y], children, dx = 9, dy = -8, side = "start", color = INK, r = 4.6, size = 13, open }) => <g>{open ? <circle cx={x} cy={y} r={r} fill="var(--stage)" stroke={color} strokeWidth="2" /> : <Dot x={x} y={y} r={r} color={color} />}{children && <Note x={x + dx} y={y + dy} at={side} color={color} size={size}>{children}</Note>}</g>;
/** Straight lines through places, `fill` for a surface. */
export const Poly = ({ of, color = LINE, w = 2, fill, dash, open, opacity = 0.18 }) => <path d={through(of, !open)} stroke={color} strokeWidth={w} fill={fill ?? "none"} fillOpacity={opacity} strokeDasharray={dash ? "4 5" : undefined} />;

/** Bars that stand side by side: [value, words under it, colour, words over it]. */
export const Bars = ({ x, y, w = 30, gap = 10, k, list, size = 13, base }) => <g>{list.map(([v, under, color = HOT, over], i) => <g key={i}><rect x={x + i * (w + gap)} y={y - v * k} width={w} height={Math.max(0, v * k)} fill={color} fillOpacity="0.3" stroke={color} strokeWidth="1.6" /><Note x={x + i * (w + gap) + w / 2} y={y + 18} size={size}>{under}</Note>{over !== undefined && <Note x={x + i * (w + gap) + w / 2} y={y - v * k - 7} size={size} color={INK}>{over}</Note>}</g>)}<Line d={`M${x - 8} ${y}H${x + (base ?? list.length * (w + gap)) - gap + 8}`} /></g>;

const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
/** One face of a die round the middle. */
export const Die = ({ x, y, s = 36, n, color = INK, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" />{PIPS[n] ? PIPS[n].map(([a, b], i) => <circle key={i} cx={a * s * 0.26} cy={b * s * 0.26} r={s * 0.085} fill={color} />) : <Note x={0} y={s * 0.16} color={color} size={s * 0.46}>{n}</Note>}</g>;
export const Coin = ({ x, y, r = 17, children, color = LINE }) => <g><circle cx={x} cy={y} r={r} stroke={color} strokeWidth="2.2" fill="var(--bg-tertiary)" /><circle cx={x} cy={y} r={r - 4} stroke={color} strokeWidth="1" /><Note x={x} y={y + 5} color={INK} size={14}>{children}</Note></g>;
export const Card = ({ x, y, w = 30, h = 42, children, color = INK, fill = "var(--bg-tertiary)", edge = LINE, size = 16 }) => <g><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" stroke={edge} strokeWidth="1.8" fill={fill} /><Note x={x} y={y + size * 0.36} color={color} size={size}>{children}</Note></g>;
/** A box of balls. `list` are the colours, from the bottom up. */
export const Urn = ({ x, y, list, cols = 4, r = 9, children, edge = LINE }) => { const w = cols * r * 2.15 + 8; const rows = Math.ceil(list.length / cols); const tall = rows * r * 2.15 + 14; return <g><path d={`M${x - w / 2 - 5} ${y - tall}H${x - w / 2}V${y}H${x + w / 2}V${y - tall}H${x + w / 2 + 5}`} stroke={edge} strokeWidth="2.2" />{list.map((color, i) => { const row = Math.floor(i / cols); const n = Math.min(cols, list.length - row * cols); return <circle key={i} cx={x + ((i % cols) - (n - 1) / 2) * r * 2.15} cy={y - r - 3 - row * r * 2.15} r={r} fill={color} fillOpacity="0.85" />; })}{children && <Note x={x} y={y + 19}>{children}</Note>}</g>; };

/**
 * A tree of chances that grows to the right. Every branch is [words at the end, words on the line, colour, branches after it].
 * `x` are the places of the columns.
 */
export const Tree = ({ x, y, h, branches, size = 13 }) => {
  const grow = (list, depth, top, tall, from) => list.map(([words, chance, color = LINE, more], i) => {
    const mine = tall / list.length;
    const to = [x[depth + 1], top + (i + 0.5) * mine];
    const start = [from[0] + (depth ? 26 : 5), from[1]];
    const end = [to[0] - 26, to[1]];
    return <g key={`${depth} ${i}`}><Line d={through([start, end])} color={color} w={2} />{chance && <Note x={(start[0] + end[0]) / 2} y={(start[1] + end[1]) / 2 - 6} size={size} color={color === LINE ? TEXT : color} clear>{chance}</Note>}<Note x={to[0]} y={to[1] + 5} size={size + 1} color={color === LINE ? INK : color}>{words}</Note>{more && grow(more, depth + 1, top + i * mine, mine, to)}</g>;
  });
  return <g><Dot x={x[0]} y={y + h / 2} r={4} />{grow(branches, 0, y, h, [x[0], y + h / 2])}</g>;
};

/** Places with lines between them. `at` are the places, `links` are [from, to, colour, dashed]. */
export const Net = ({ at, links = [], names, r = 13, on, loops }) => <g>{links.map(([a, b, color = LINE, dash], i) => <Line key={i} d={through([at[a], at[b]])} color={color} w={2.2} dash={dash} />)}{loops && at.map(([x, y], i) => <circle key={i} cx={x} cy={y - r - 7} r="8" stroke={loops} strokeWidth="1.8" />)}{at.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={r} fill="var(--stage)" stroke={on?.(i) ?? LINE} strokeWidth="2" /><Note x={x} y={y + 5} color={on?.(i) ?? INK}>{names?.[i] ?? i + 1}</Note></g>)}</g>;

/** The three axes of a space. `at` comes from `view` in math.js. */
export const Axes3 = ({ at, reach = [3, 3, 3], names = ["x", "y", "z"], back }) => range(3).map((i) => { const tip = [0, 0, 0]; tip[i] = reach[i]; const tail = tip.map((v) => -v * (back ?? 0)); const [px, py] = at(tip); const [ox, oy] = at([0, 0, 0]); const d = Math.hypot(px - ox, py - oy) || 1; return <g key={i}><Arrow from={at(tail)} to={[px, py]} color={LINE} w={1.5} /><Note x={px + ((px - ox) / d) * 11} y={py + ((py - oy) / d) * 11 + 4} size={13}>{names[i]}</Note></g>; });
/** A box with the corner `from` and the edges `size`, the lines behind are dashed. */
export const Box3 = ({ at, from: [x, y, z] = [0, 0, 0], size: [a, b, c], color = LINE, fill, hide = [0, 0, 0] }) => {
  const p = (i, j, k) => at([x + i * a, y + j * b, z + k * c]);
  const edges = [0, 1].flatMap((i) => [0, 1].flatMap((j) => [[[0, i, j], [1, i, j]], [[i, 0, j], [i, 1, j]], [[i, j, 0], [i, j, 1]]]));
  return <g>{fill && [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]].map((f, i) => <Poly key={i} of={f.map((q) => p(...q))} color="none" fill={fill} />)}{edges.map(([m, n], i) => { const behind = [m, n].some((q) => q.join() === hide.join()); return <Line key={i} d={through([p(...m), p(...n)])} color={color} w={behind ? 1.3 : 2} dash={behind} />; })}</g>;
};
/** A flat piece in space through the corners `of`. */
export const Sheet3 = ({ at, of, color = HOT, opacity = 0.18, dash }) => <Poly of={of.map(at)} color={color} w={1.6} fill={color} opacity={opacity} dash={dash} />;

/** A small number that counts up with the time. */
export const Count = ({ x, y, to, s, color = GOOD, size = 18, children }) => <Note x={x} y={y} color={color} size={size}>{children}{Math.round(to * clamp(s))}</Note>;
/** A person from the front, small. `y` is the middle. */
export const Folk = ({ x, y, s = 1, color = LINE, children }) => <g><circle cx={x} cy={y - 8 * s} r={5.6 * s} fill={color} fillOpacity="0.85" /><path d={`M${x - 9 * s} ${y + 12 * s}V${y + 7 * s}Q${x - 9 * s} ${y} ${x} ${y}Q${x + 9 * s} ${y} ${x + 9 * s} ${y + 7 * s}V${y + 12 * s}Z`} fill={color} fillOpacity="0.85" />{children && <Note x={x} y={y + 30 * s} size={13}>{children}</Note>}</g>;
/** Boxes side by side: [words in it, words under it, colour, words over it]. */
export const Slots = ({ list, x = 200, y, w = 46, h = 44, gap = 12, size = 18 }) => list.map(([words, low, color, top], i) => { const a = x + (i - (list.length - 1) / 2) * (w + gap); return <g key={i}><rect x={a - w / 2} y={y - h / 2} width={w} height={h} rx="6" stroke={color || LINE} strokeWidth="2" fill={color || "none"} fillOpacity="0.14" /><Note x={a} y={y + size * 0.36} color={INK} size={size}>{words}</Note>{low && <Note x={a} y={y + h / 2 + 19}>{low}</Note>}{top && <Note x={a} y={y - h / 2 - 9}>{top}</Note>}</g>; });
/** Places on a circle, the first one at the top. `n` of them, `r` from the middle. */
export const Round = ({ x, y, r, n, size = 11, table, children, on, words, links = [], color = LINE }) => { const at = (i) => { const a = (i / n) * 2 * Math.PI; return [x + r * Math.sin(a), y - r * Math.cos(a)]; }; return <g>{table && <circle cx={x} cy={y} r={r - size - 8} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />}{links.map(([a, b, c = LINE]) => <Line key={`${a} ${b}`} d={through([at(a), at(b)])} color={c} />)}{range(n).map((i) => <g key={i}><circle cx={at(i)[0]} cy={at(i)[1]} r={size} fill={on?.(i) || "var(--stage)"} fillOpacity={on?.(i) ? 0.85 : 1} stroke={on?.(i) || color} strokeWidth="2" />{words && <Note x={at(i)[0]} y={at(i)[1] + 5} color={on?.(i) ? inkOn(on(i)) : INK} size={size + 2}>{words[i]}</Note>}</g>)}{children}</g>; };
/** The line through a point of a graph with the slope `m`, `l` pixels to each side. */
export const Tangent = ({ at, p, m, l = 46, color = GOOD, w = 2.2, dot = true, dash }) => { const [x, y] = at(p); const [a, b] = at([p[0] + 1, p[1] + m]); const d = Math.hypot(a - x, b - y); const [u, v] = [((a - x) / d) * l, ((b - y) / d) * l]; return <g><Line d={`M${x - u} ${y - v}L${x + u} ${y + v}`} color={color} w={w} dash={dash} />{dot && <Dot x={x} y={y} r={4.6} color={color} />}</g>; };
/** Small graphs side by side: [name, [[f, from, to, colour], …], words under it, [dots]]. */
export const Minis = ({ list, done, y = 66, s = 42, reach = [2, 2], show, w = 400, low = true }) => list.map(([name, curves, words, dots = []], i) => { const x = (w * (i + 0.5)) / list.length; const at = ([a, b]) => [x + (a / reach[0]) * s, y - (b / reach[1]) * s]; return <g key={name}><Line d={`M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`} w={1.3} />{(done || show) && curves.map(([f, a, b, color = HOT], k) => <Line key={k} d={through(range(61).map((n) => a + ((b - a) * n) / 60).map((v) => at([v, f(v)])))} color={color} w={2.4} />)}{(done || show) && dots.map(([a, b, open], k) => <circle key={k} cx={at([a, b])[0]} cy={at([a, b])[1]} r="3.6" fill={open ? "var(--stage)" : HOT} stroke={HOT} strokeWidth="1.8" />)}<Note x={x} y={y + s + 22} color={INK} size={13}>{name}</Note>{done && low && <Note x={x} y={y + s + 43} color={GOOD} size={13}>{words}</Note>}</g>; });
/** Short lines that show the slope f(x, y) at many places of a graph. */
export const Slopes = ({ at, f, xs, ys, l = 7, color = LINE }) => <Line d={xs.flatMap((x) => ys.map((y) => { const m = f(x, y); if (!Number.isFinite(m)) return ""; const [a, b] = at([x, y]); const [c, d] = at([x + 1, y + m]); const s = l / Math.hypot(c - a, d - b); return `M${(a - (c - a) * s).toFixed(1)} ${(b - (d - b) * s).toFixed(1)}L${(a + (c - a) * s).toFixed(1)} ${(b + (d - b) * s).toFixed(1)}`; })).join("")} color={color} w={1.6} />;
