/* The ring of Maths: an ellipse that leans, seen a little from above. All places are in pixels from the middle of the planet. */
export const RISE = 146; // Half the height of the ring
export const SLOPE = -0.25; // How far it leans, in radians
export const BALL = 192;
const LONGEST = 100; // Half of the widest name does not count: a name stands beside its moon
const GAP = 20; // From the edge of a moon to its name

/** Half the width of the ring in a column of `width`, so that the names on both sides stay inside it. */
export const reachIn = (width) => Math.min(436, width / 2 - LONGEST - GAP - 8);

/** How far a name goes to one side: with the moon at first, and fully to the side before its corner could enter the ring around the moon. */
const aside = (v) => {
  const t = Math.min(1, Math.max(0, (Math.abs(v) - 0.4) / 0.28));
  return Math.sign(v) * (Math.abs(v) + (1 - Math.abs(v)) * t * t * (3 - 2 * t));
};

/** Where a moon is at the angle `a`: { x, y, near }, with `near` from 0 (behind the planet) to 1 (in front of it). */
export function moonAt(a, reach) {
  const [x0, y0] = [reach * Math.cos(a), RISE * Math.sin(a)];
  return { x: x0 * Math.cos(SLOPE) - y0 * Math.sin(SLOPE), y: x0 * Math.sin(SLOPE) + y0 * Math.cos(SLOPE), near: (Math.sin(a) + 1) / 2 };
}

/** The middle of the name beside that moon. `size` is the width of the moon, `w` and `h` are those of the name. */
export function nameAt(a, size, w, h) {
  const [cos, sin] = [Math.cos(a), Math.sin(a)];
  const free = size / 2 + GAP;
  return [cos * free + aside(cos) * (w / 2), sin * free + aside(sin) * (h / 2)];
}
