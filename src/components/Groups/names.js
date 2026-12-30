/** Finds places for the names on the track, so that no name covers another one. A box is [left, top, right, bottom] in pixels. */

let pen;
export function textWidth(text, weight = 500, size = 13) {
  pen ??= document.createElement("canvas").getContext("2d");
  pen.font = `${weight} ${size}px "Schibsted Grotesk", system-ui, sans-serif`;
  return pen.measureText(text).width;
}

const boxAt = (x, y, w, h) => [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
const shared = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
export const covers = (box, others) => others.some((other) => shared(box, other) > 0);
export const discBox = ({ x, y, r }) => boxAt(x, y, 2 * r, 2 * r);

/** Moves a box of this size back inside the bounds. */
export const keepIn = (x, y, w, h, [left, top, right, bottom]) => [Math.max(left + w / 2, Math.min(right - w / 2, x)), Math.max(top + h / 2, Math.min(bottom - h / 2, y))];

const WAYS = Array.from({ length: 24 }, (_, i) => (i / 24) * 2 * Math.PI);
const STEPS = [3, 18, 34, 52, 72, 94, 120, 150, 180];

/**
 * `names` hold { id, x, y, r, w, h }: the planet and the size of its name, the most important ones first.
 * Returns { id: { x, y, box, line } }; `line` leads from a name that had to go far away back to its planet.
 * `avoid` are boxes that stay free, `discs` planets that should, and `price` adds to the costs of a place.
 */
export function placeNames(names, { bounds, avoid = [], discs = [], price }) {
  const taken = [...avoid];
  const places = {};
  for (const { id, x, y, r, w, h } of names) {
    let best;
    for (const [far, gap] of STEPS.entries()) {
      for (const way of WAYS) {
        const [dx, dy] = [Math.sin(way), -Math.cos(way)]; // the first one is straight above
        const [bx, by] = keepIn(x + dx * (r + gap + w / 2), y + dy * (r + gap + h / 2), w, h, bounds);
        const box = boxAt(bx, by, w, h);
        let cost = far * 30 + 16 * (1 + dy) + Math.abs(dx) * 6 + (price ? price(id, box) : 0);
        for (const other of taken) cost += Math.min(1, shared(box, other)) * 1500 + shared(box, other);
        for (const disc of discs) cost += shared(box, disc) * 0.45;
        if (!best || cost < best.cost) best = { x: bx, y: by, box, cost };
      }
    }
    const near = [Math.max(best.box[0], Math.min(best.box[2], x)), Math.max(best.box[1], Math.min(best.box[3], y))];
    if (near[0] !== x && Math.abs(y - best.y) < h) near[1] = best.y; // beside its planet: the line meets the middle of the name
    places[id] = { ...best, line: Math.hypot(near[0] - x, near[1] - y) > r + 12 ? [near, [x, y]] : null };
    taken.push([best.box[0] - 3, best.box[1] - 3, best.box[2] + 3, best.box[3] + 3]);
  }
  return places;
}
