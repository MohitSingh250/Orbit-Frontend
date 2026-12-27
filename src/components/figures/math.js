// Colours and small helpers for the drawings of the questions. Every colour is one of the site, so a drawing fits both themes.
export const INK = "var(--text-primary)";
export const TEXT = "var(--text-secondary)";
export const LINE = "var(--text-tertiary)";
export const SOFT = "var(--border-primary)";
export const HOT = "var(--brand-orange)";
export const GOOD = "var(--color-success)";
export const BAD = "var(--color-error)";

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
