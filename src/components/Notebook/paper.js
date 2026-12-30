/** One square of the paper. Every line of text stands on one, so all heights are counted in squares. */
export const LINE = 26;

// The right page of the drawn book: how high the paper lies at the distance x from the spine, seen from a little in front.
const TILT = Math.sin((16 * Math.PI) / 180);
const FLAT = 0.496;
const height = (x) => {
  const rise = 1 - Math.exp(-((x / 0.24) ** 1.2));
  return 0.06 + (FLAT - 0.06) * rise + 0.1 * (x / 0.5) * Math.exp(1 - x / 0.5) * rise;
};
const sink = (x) => (height(4) - height(Math.max(x, 0.005))) * TILT * 100;

/** The squares as one path for a page of this size. They follow the bend of the paper into the spine. `start` is any line that is written on. */
export function squares(width, high, start) {
  const steps = [0, 3, 6, 9, 13, 18, 24, 32, 42, 56, 74, 100, 140, 200, 300].filter((x) => x < width - 20).concat(width);
  let path = "";
  for (let y = start % LINE; y < high - 8; y += LINE) {
    if (y > 12) path += `M${steps.map((x) => `${x} ${(y + sink(x / 100)).toFixed(1)}`).join("L")}`;
  }
  // Along the paper the squares keep their size, so they stand closer where the paper goes down.
  let way = 0;
  let next = LINE * 0.9;
  for (let x = width; x > 2; x -= 0.5) {
    way += Math.hypot(0.5, (height(x / 100) - height((x - 0.5) / 100)) * 100);
    if (way < next) continue;
    next += LINE;
    const top = sink(x / 100);
    path += `M${x} ${(top + 1).toFixed(1)}V${(high + top - 1).toFixed(1)}`;
  }
  return path;
}
