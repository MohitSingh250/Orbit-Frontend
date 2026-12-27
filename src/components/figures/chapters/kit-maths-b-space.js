import { rad, trace } from "../math";

// Vectors as lists of numbers, in the plane or in space, and a view of space for the maths drawings.
export const plus = (a, b, times = 1) => a.map((v, i) => v + times * b[i]);
export const scaled = (a, times) => a.map((v) => v * times);
export const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
export const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const unit = (a) => scaled(a, 1 / Math.hypot(...a));

/**
 * Space seen from a slant: x comes towards us, y goes to the right and z goes up. `turn` goes around the z-axis, `tilt` looks from above.
 * The result puts a point [x, y, z] on the stage, like `grid`.
 */
export const space = (x0, y0, size, turn = 30, tilt = 20) => {
  const [a, b] = [rad(turn), rad(tilt)];
  return ([x, y, z]) => [x0 + size * (y * Math.cos(a) - x * Math.sin(a)), y0 - size * (z * Math.cos(b) - (x * Math.cos(a) + y * Math.sin(a)) * Math.sin(b))];
};

/** Points on an arc around `p` from the direction `u` to the direction `v`. */
export const bend = (p, u, v, r, share = 1) => {
  const a = unit(u);
  const angle = Math.acos(Math.min(1, Math.max(-1, dot(a, unit(v)))));
  const b = unit(plus(v, a, -dot(v, a)));
  return trace((s) => plus(plus(p, a, r * Math.cos(s)), b, r * Math.sin(s)), 0, angle * share, 20);
};
