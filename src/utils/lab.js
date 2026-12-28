// The goals a student has reached in the experiments. They stay on this device, like a tick in a book.
const KEY = "orbit-lab";

export function labDone() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

/** Ticks the goal number `index` of an experiment and returns all its ticks. */
export function tickGoal(id, index) {
  const all = labDone();
  const own = [...new Set([...(all[id] || []), index])];
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: own }));
  } catch {
    // Without storage the tick lasts until the page is closed.
  }
  return own;
}

/** A number with a fixed count of decimals and a real minus sign, so words beside it do not jump. */
export const num = (x, digits = 1) => {
  if (!Number.isFinite(x)) return x < 0 ? "−∞" : "∞";
  const text = x.toFixed(digits);
  return Number(text) === 0 ? text.replace("-", "") : text.replace("-", "−");
};

/** The same for a formula in LaTeX. */
export const tex = (x, digits = 1) => num(x, digits).replace("−", "-").replace("∞", "\\infty");

/**
 * Fits the part x0..x1 and y0..y1 of a plane into a drawing. `equal` keeps circles round and puts the rest of the room on both sides.
 * `pad` is the free edge: left, right, top, bottom.
 */
export function view(w, h, [x0, x1], [y0, y1], { pad = [24, 24, 24, 24], equal } = {}) {
  const [left, right, top, bottom] = pad;
  let sx = (w - left - right) / (x1 - x0);
  let sy = (h - top - bottom) / (y1 - y0);
  if (equal) sx = sy = Math.min(sx, sy);
  const [dx, dy] = [(w - left - right - sx * (x1 - x0)) / 2, (h - top - bottom - sy * (y1 - y0)) / 2];
  const X = (x) => left + dx + (x - x0) * sx;
  const Y = (y) => h - bottom - dy - (y - y0) * sy;
  return { sx, sy, X, Y, at: ([x, y]) => [X(x), Y(y)], back: (px, py) => [x0 + (px - left - dx) / sx, y0 + (h - bottom - dy - py) / sy] };
}

/** Round numbers between two ends, about `count` of them. */
export function ticks(from, to, count = 5) {
  const rough = (to - from) / count;
  const ten = 10 ** Math.floor(Math.log10(rough));
  const step = ten * [1, 2, 5, 10].find((n) => n * ten >= rough * 0.99);
  const first = Math.ceil(from / step - 1e-9);
  const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  return Array.from({ length: Math.floor(to / step + 1e-9) - first + 1 }, (_, i) => [(first + i) * step, num((first + i) * step, digits)]);
}

/** Rounds to a step, without tails such as 0.30000000000000004. */
export const snap = (x, step) => Number((Math.round(x / step) * step).toFixed(6));
