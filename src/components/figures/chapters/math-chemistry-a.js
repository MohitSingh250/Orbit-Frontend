import { mix, part, range, soft } from "../math";

/** Like `part`, but it starts and stops softly. */
export const ease = (t, from, to) => soft(part(t, from, to));
/** A small steady shaking. Particles look alive and never touch each other. */
export const sway = (i, t, by = 2.5) => [by * Math.sin(t * 2.1 + i * 2.4), by * Math.cos(t * 1.7 + i * 1.9)];
/** `n` places in rows of `wide`. */
export const rows = (n, wide, x, y, dx, dy = dx) => range(n).map((i) => [x + (i % wide) * dx, y + Math.floor(i / wide) * dy]);
/** The place between two points. `lift` bends the way upwards. */
export const fly = ([x1, y1], [x2, y2], share, lift = 0) => [mix(x1, x2, share), mix(y1, y2, share) - lift * 4 * share * (1 - share)];
/** Puts `n` electrons into `boxes` orbitals of the same energy: first one into each, then the partners. */
export const hund = (n, boxes) => range(boxes).map((i) => (n > boxes + i ? "ud" : n > i ? "u" : ""));
/** The pH at which the charges in a solution add up to zero. `charge` gets the concentration of H⁺ and is larger the more acid it is. */
export const pHWhere = (charge) => {
  let [low, high] = [-1, 15];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (charge(10 ** -middle) > 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};
