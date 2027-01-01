// Colours and small helpers for the drawings of the questions. Every colour is one of the site, so a drawing fits both themes.
export const INK = "var(--text-primary)";
export const TEXT = "var(--text-secondary)";
export const LINE = "var(--text-tertiary)";
export const SOFT = "var(--border-primary)";
export const HOT = "var(--brand-orange)";
export const GOOD = "var(--color-success)";
export const BAD = "var(--color-error)";
/** The colour of letters on a filled shape. Orange is bright in both themes, so it always needs dark ones. */
export const inkOn = (fill) => (fill === HOT ? "var(--brand-ink)" : "var(--bg-secondary)");

export const TAU = 2 * Math.PI;
export const rad = (degrees) => (degrees * Math.PI) / 180;
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
/** How much of the time between `from` and `to` has gone by, from 0 to 1. */
export const part = (t, from, to) => clamp((t - from) / (to - from));
export const mix = (a, b, share) => a + (b - a) * share;
export const soft = (x) => x * x * (3 - 2 * x);
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/** An SVG path through points. */
export const through = (points, closed) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}${closed ? "Z" : ""}`;
/** The points of a curve. `f` gives [x, y] for a number between `from` and `to`. */
export const trace = (f, from, to, steps = 60) => range(steps + 1).map((i) => f(from + ((to - from) * i) / steps));

/** The value at `x` on straight lines through data points. */
export function onLines(points, x) {
  const i = clamp(points.findIndex(([px]) => px >= x), 1, points.length - 1);
  const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]];
  return y1 + ((y2 - y1) * (clamp(x, x1, x2) - x1)) / (x2 - x1);
}

/** The area between a graph of straight lines and the axis from the start to `x`. Parts under the axis count as negative. */
export function areaTo(points, x) {
  let sum = 0;
  for (let i = 1; i < points.length && points[i - 1][0] < x; i++) {
    const end = Math.min(points[i][0], x);
    sum += ((points[i - 1][1] + onLines(points, end)) / 2) * (end - points[i - 1][0]);
  }
  return sum;
}

/** Follows a motion in small steps and returns a function that gives the state at a time. */
export function follow(start, step, seconds, dt = 0.005) {
  const states = [start];
  for (let i = 0; i < seconds / dt; i++) states.push(step(states[i], dt));
  return (t) => states[clamp(Math.round(t / dt), 0, states.length - 1)];
}

/** The point after the length `s` on a path of straight pieces. */
export function along(points, s) {
  for (let i = 1; i < points.length; i++) {
    const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]];
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (s <= length || i === points.length - 1) return [mix(x1, x2, clamp(s / length)), mix(y1, y2, clamp(s / length))];
    s -= length;
  }
}
export const lengthOf = (points) => points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);

/** A place in a coordinate system. `unit` is the length of 1 in pixels. */
export const grid = (x0, y0, unit, unitY = unit) => ([x, y]) => [x0 + x * unit, y0 - y * unitY];

/** Turns values into places. `x` and `y` are the ranges of the values, `box` is [left, top, right, bottom] in the picture. */
export const frame = ([x0, x1], [y0, y1], [left, top, right, bottom] = [48, 22, 340, 172]) => ([x, y]) => [
  left + ((x - x0) / (x1 - x0)) * (right - left), bottom - ((y - y0) / (y1 - y0)) * (bottom - top),
];


/** The place `s` along a slope that begins at `x`, `y` and `lift` above it. */
export const onSlope = (x, y, angle, flip) => (s, lift = 0) => {
  const [c, k] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  return [x + (flip ? -1 : 1) * (s * c - lift * k), y - s * k - lift * c];
};

/** A body on an ellipse round a sun at [0, 0]: its place after the share `s` of one round. Lengths are in half axes, it starts at its nearest point on the right. */
export const kepler = (e) => (s) => {
  let u = TAU * s;
  for (let i = 0; i < 12; i++) u -= (u - e * Math.sin(u) - TAU * s) / (1 - e * Math.cos(u));
  return [Math.cos(u) - e, Math.sqrt(1 - e * e) * Math.sin(u)];
};

/** A line of the field round point charges [x, y, q], from the place `start` until it meets a charge or leaves `far`. */
export function fieldLine(charges, start, { step = 3, steps = 240, far = [-20, -20, 420, 240], way = 1 } = {}) {
  const points = [start];
  for (let i = 0; i < steps; i++) {
    const [x, y] = points[i];
    let [ex, ey] = [0, 0];
    for (const [cx, cy, q] of charges) {
      const d = Math.hypot(x - cx, y - cy);
      if (i > 4 && d < step * 1.5) return [...points, [cx, cy]];
      ex += (q * (x - cx)) / d ** 3;
      ey += (q * (y - cy)) / d ** 3;
    }
    const e = Math.hypot(ex, ey) || 1;
    if (x < far[0] || y < far[1] || x > far[2] || y > far[3]) break;
    points.push([x + (way * step * ex) / e, y + (way * step * ey) / e]);
  }
  return points;
}

/** The direction of a ray after a surface with the normal `n` (against the ray). `k` is the index before divided by the one behind. Nothing for total reflection. */
export const bend = ([x, y], [nx, ny], k) => {
  const c = -(x * nx + y * ny);
  const s = 1 - k * k * (1 - c * c);
  return s < 0 ? null : [k * x + (k * c - Math.sqrt(s)) * nx, k * y + (k * c - Math.sqrt(s)) * ny];
};
export const bounce = ([x, y], [nx, ny]) => { const d = 2 * (x * nx + y * ny); return [x - d * nx, y - d * ny]; };

/** A level wave as a path: from x0 to x1 round the height y, `l` long, `a` high. */
export const wave = (x0, x1, y, l, a, shift = 0) => through(trace((x) => [x, y - a * Math.sin(((x - x0) / l) * TAU + shift)], x0, x1, Math.max(8, Math.round((Math.abs(x1 - x0) / l) * 16))));
/** Places for `n` balls that lie close together round the middle. */
export const heap = (n, size) => {
  if (n < 2) return [[0, 0]];
  if (n < 5) return range(n).map((i) => { const a = (i / n) * TAU + (n === 2 ? 0 : 0.6); const r = size / (2 * Math.sin(Math.PI / n)) * 1.7; return [r * Math.cos(a), r * Math.sin(a)]; });
  return range(n).map((i) => { const r = size * Math.sqrt(i); return [r * Math.cos(i * 2.39996), r * Math.sin(i * 2.39996)]; });
};

/** The pH after `v` mL of a strong base (`cb` mol/L) in `va` mL of an acid (`ca` mol/L) with the steps `pks`; none for a strong acid. */
export function titrate(v, va, ca, cb, pks = []) {
  const [acid, na] = [(ca * va) / (va + v), (cb * v) / (va + v)];
  const charge = (ph) => {
    const h = 10 ** -ph;
    const shares = [1];
    for (const pk of pks) shares.push((shares.at(-1) * 10 ** -pk) / h);
    const minus = pks.length ? shares.reduce((s, share, i) => s + i * share, 0) / shares.reduce((s, share) => s + share, 0) : 1;
    return h + na - 1e-14 / h - acid * minus;
  };
  let [low, high] = [0, 14];
  for (let i = 0; i < 40; i++) { const ph = (low + high) / 2; if (charge(ph) > 0) low = ph; else high = ph; }
  return (low + high) / 2;
}

/** Looks at a space from the side and from above: a function from [x, y, z] to a place in the picture. `x`, `y` is the origin there, `k` the length of 1. */
export const view = ({ x = 200, y = 130, k = 20, turn = 35, tilt = 22 } = {}) => {
  const [c, s, u, v] = [Math.cos(rad(turn)), Math.sin(rad(turn)), Math.cos(rad(tilt)), Math.sin(rad(tilt))];
  return ([a, b, h]) => [x + k * (b * c - a * s), y - k * (h * u - (a * c + b * s) * v)];
};
/** n over k. */
export const choose = (n, k) => range(k).reduce((value, i) => (value * (n - i)) / (i + 1), 1);
