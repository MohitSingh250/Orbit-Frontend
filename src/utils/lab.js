// Numbers, places and readings of the experiments.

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

/** Reads what a drawing shows: "−40.2 m" is [-40.2, "m"]. Words give null. */
export function reading(text) {
  const [, number, unit] = String(text).match(/^([−-]?\d+(?:\.\d+)?)\s*(.*)$/) || [];
  return number === undefined ? null : [Number(number.replace("−", "-")), unit];
}

const notesKey = (id) => `orbit-lab-notes-${id}`;
/** The notebook of an experiment on this device: [{ setup: { Angle: 40 }, cells: { Angle: "40°", Range: "40.2 m" } }] */
export function readNotes(id) {
  try {
    return JSON.parse(localStorage.getItem(notesKey(id))) || [];
  } catch {
    return [];
  }
}
export function saveNotes(id, notes) {
  try {
    localStorage.setItem(notesKey(id), JSON.stringify(notes));
  } catch {
    // Without storage the notes last until the page is closed.
  }
}

const LAST_KEY = "orbit-lab-last";
export const lastExperiment = () => {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
};
export const rememberExperiment = (id) => {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch {
    // It is only a shortcut.
  }
};

/** Ways to look at a column of the notebook. The right one turns a curve into a straight line. */
export const VIEWS = [
  ["plain", (name) => name, (x) => x], ["square", (name) => `(${name})²`, (x) => x * x], ["root", (name) => `√(${name})`, Math.sqrt],
  ["inverse", (name) => `1 / (${name})`, (x) => 1 / x], ["inverseSquare", (name) => `1 / (${name})²`, (x) => 1 / (x * x)], ["log", (name) => `ln (${name})`, Math.log],
];

/** The straight line that fits points best, and how well (1 is perfect). Null when all of them have the same x. */
export function straight(points) {
  const n = points.length;
  const [mx, my] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / n);
  const [xx, yy, xy] = points.reduce(([a, b, c], [x, y]) => [a + (x - mx) ** 2, b + (y - my) ** 2, c + (x - mx) * (y - my)], [0, 0, 0]);
  if (n < 2 || xx < 1e-18) return null;
  const slope = xy / xx;
  return { slope, start: my - slope * mx, fit: yy < 1e-18 ? 1 : (xy * xy) / (xx * yy) };
}
