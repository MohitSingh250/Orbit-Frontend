import { INK, mix, part, rad, range, soft } from "../math";

/** A place that moves softly from `p` to `q` between two times. */
export const move = (t, from, to, [px, py], [qx, qy]) => {
  const share = soft(part(t, from, to));
  return [mix(px, qx, share), mix(py, qy, share)];
};

/** A place at a distance `r` from another one. The angle is in degrees, 0 is to the right and 90 is up. */
export const round = ([x, y], r, angle) => [x + r * Math.cos(rad(angle)), y - r * Math.sin(rad(angle))];

/** A number between 0 and 1 for each `i` that looks as if it were thrown with dice. */
export const dice = (i, seed = 0.618) => ((i + 1) * seed) % 1;

/** One formula out of several. The numbers of the atoms go on from piece to piece. */
export const join = (...pieces) => ({ atoms: pieces.flatMap((p) => p.atoms), bonds: pieces.flatMap((p) => p.bonds) });

/**
 * A ring of carbon atoms. `first` is the number of its first atom in the formula and `turn` the angle where this atom is.
 * `doubles` lists the bonds that are double, `names` gives words to some atoms.
 */
export const ring = (x, y, { n = 6, r = 26, first = 0, turn = 90, doubles = [0, 2, 4], names = {}, color = INK } = {}) => ({
  atoms: range(n).map((i) => [names[i] ?? "", ...round([x, y], r, turn - (360 / n) * i), color]),
  bonds: range(n).map((i) => [first + i, first + ((i + 1) % n), doubles.includes(i) ? 2 : 1, color]),
});

/** A chain in one line, such as "CH₃ CH CH₂". `orders` gives the kind of each bond. */
export const chain = (words, x, y, { gap = 48, first = 0, orders = [], colors = [] } = {}) => {
  const names = words.split(" ");
  return {
    atoms: names.map((name, i) => [name, x + i * gap, y, colors[i] ?? INK]),
    bonds: names.slice(1).map((_, i) => [first + i, first + i + 1, orders[i] ?? 1]),
  };
};

/** The places of a solid on the ground of a glass, row by row. `r` is the radius of a round ground. */
export const heap = (n, w, r = 0, step = 6.5) => {
  const places = [];
  for (let row = 0; places.length < n; row++) {
    const up = 4 + row * step * 0.86;
    const half = (r && up < r ? Math.sqrt(r * r - (r - up) ** 2) : w / 2) - 3.4;
    const fit = Math.max(1, Math.floor((2 * half) / step) + 1);
    for (let i = 0; i < fit && places.length < n; i++) places.push([(i - (fit - 1) / 2) * step, -up]);
  }
  return places;
};
