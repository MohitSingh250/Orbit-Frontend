import { Line, Note } from "../kit";
import { HOT, INK, LINE, TEXT, range, through, trace } from "../math";

/** A cell or a tile with a letter. `x` and `y` are its middle, `lit` fills it with its colour (0 to 1). */
export const Tile = ({ x, y, w = 28, h = w, color = LINE, lit = 0, size = 15, words = INK, children, ...props }) => (
  <g {...props}>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(5, w / 5)} fill={lit ? color : "var(--bg-tertiary)"} fillOpacity={lit || 1} stroke={color} strokeWidth="1.8" />
    {children != null && <Note x={x} y={y + size * 0.36} color={words} size={size}>{children}</Note>}
  </g>
);

/** Rows of numbers in the brackets of a matrix, or between the `bars` of a determinant. `x` and `y` are the middle of the first number. `look` gives the colour and the light of a number. */
export const Matrix = ({ x, y, rows, dx = 40, dy = 32, bars, size = 17, color = LINE, look = () => ({}) }) => {
  const [left, right, top, bottom] = [x - dx * 0.62, x + dx * (rows[0].length - 0.38), y - dy * 0.62, y + dy * (rows.length - 0.38)];
  return (
    <g>
      <Line d={bars ? `M${left} ${top}V${bottom}M${right} ${top}V${bottom}` : `M${left + 5} ${top}Q${left - 5} ${(top + bottom) / 2} ${left + 5} ${bottom}M${right - 5} ${top}Q${right + 5} ${(top + bottom) / 2} ${right - 5} ${bottom}`} color={color} />
      {rows.map((row, r) => row.map((words, c) => {
        const { color: ink = INK, lit = 0 } = look(r, c);
        return (
          <g key={`${r}${c}`}>
            {lit > 0 && <rect x={x + c * dx - dx * 0.42} y={y + r * dy - dy * 0.42} width={dx * 0.84} height={dy * 0.84} rx="5" fill={ink} fillOpacity={lit * 0.24} />}
            <Note x={x + c * dx} y={y + r * dy + size * 0.35} color={ink} size={size}>{words}</Note>
          </g>
        );
      }))}
    </g>
  );
};

/** A bent arrow between two round points of radius `r`. `bend` is how far its middle lies beside the straight line. */
export function Bow({ from: [x1, y1], to: [x2, y2], bend = 0, r = 14, color = LINE, w = 2, dash, share = 1 }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [mx, my] = [(x1 + x2) / 2 - ((y2 - y1) / length) * bend * 2, (y1 + y2) / 2 + ((x2 - x1) / length) * bend * 2];
  const at = (s) => [(1 - s) ** 2 * x1 + 2 * s * (1 - s) * mx + s * s * x2, (1 - s) ** 2 * y1 + 2 * s * (1 - s) * my + s * s * y2];
  const [a, b] = [r / length, 1 - (r + 2) / length];
  const end = a + (b - a) * share;
  if (share < 0.05) return null;
  const [[x, y], [px, py]] = [at(end), at(end - 0.03)];
  return (
    <g>
      <Line d={`M${range(25).map((i) => at(a + ((end - 0.02 - a) * i) / 24).map((v) => v.toFixed(1)).join(" ")).join("L")}`} color={color} w={w} dash={dash} />
      <path d="M0 0L-9 4.2V-4.2Z" fill={color} transform={`translate(${x} ${y}) rotate(${(Math.atan2(y - py, x - px) * 180) / Math.PI})`} />
    </g>
  );
}

/** An arrow from a round point back to itself. `turn` is the side on which it stands, 0 is on top. */
export const Loop = ({ x, y, r = 14, color = LINE, turn = 0, w = 2 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <Line d={`M-6 ${-r - 1}C-20 ${-r - 24} 20 ${-r - 24} 8 ${-r - 6}`} color={color} w={w} />
    <path d="M0 0L-9 4.2V-4.2Z" fill={color} transform={`translate(5.5 ${-r - 1}) rotate(112)`} />
  </g>
);

/** A round point with a word in it. */
export const Knot = ({ x, y, r = 14, color = INK, lit = 0, children }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={lit ? color : "var(--bg-tertiary)"} fillOpacity={lit || 1} stroke={color} strokeWidth="2" />
    <Note x={x} y={y + 5} color={INK}>{children}</Note>
  </g>
);

/** A part of a circle between two angles in radians, counted like in maths. `fill` makes a slice of it, `head` gives it an arrow head. */
export function Arc({ x, y, r, from = 0, to, color = HOT, w = 2, dash, fill, head }) {
  if (Math.abs(to - from) < 0.01) return null;
  const at = (a) => [x + r * Math.cos(a), y - r * Math.sin(a)];
  const back = to - (head ? Math.sign(to - from) * Math.min(Math.abs(to - from), 7 / r) : 0);
  const rim = trace(at, from, back, 48);
  return (
    <g>
      {fill && <path d={through([[x, y], ...rim], true)} fill={color} fillOpacity={fill} />}
      {w > 0 && <Line d={through(rim)} color={color} w={w} dash={dash} />}
      {head && <path d="M4 0L-6 4.2V-4.2Z" fill={color} transform={`translate(${at(back).join(" ")}) rotate(${(Math.atan2(at(to)[1] - at(back)[1], at(to)[0] - at(back)[0]) * 180) / Math.PI})`} />}
    </g>
  );
}

/** Lines of words under each other. Each one is [words, colour, size]. An empty place in the list keeps its line free. */
export const Words = ({ x, y, gap = 21, at = "start", lines }) => lines.map((line, i) => line && <Note key={i} x={x} y={y + i * gap} at={at} color={line[1] ?? TEXT} size={line[2] ?? 14}>{line[0]}</Note>);
