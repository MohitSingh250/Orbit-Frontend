/*
 * The floating islands of the quests. Every picture is 1000 wide and seen from 27 degrees above, so a place on its ground is
 * [cx + x * k, cy - y * k * 0.454]. `trail` is the way of the lamps over the ground, from the left rim round the front to the right rim.
 */
const FLAT = 0.454;
const ROUND = [[-1.24, -0.02], [-1.1, -0.56], [-0.66, -1.04], [0, -1.24], [0.64, -1.08], [1.08, -0.66], [1.26, -0.12]];
const SLOPE = [[-1.24, 0.02], [-1.12, -0.5], [-0.72, -1], [-0.06, -1.24], [0.6, -1.14], [1.06, -0.78], [1.27, -0.26]];
const LAKE = [[-1.22, -0.2], [-1, -0.8], [-0.44, -1.2], [0.2, -1.3], [0.82, -1.12], [1.24, -0.6]];
const PRISM = [[-1.24, -0.1], [-1.08, -0.66], [-0.6, -1.12], [0.06, -1.28], [0.66, -1.12], [1.1, -0.78], [1.3, -0.12]];
const CLIFF = [[-1.24, -0.02], [-1.1, -0.56], [-0.66, -1.04], [0, -1.24], [0.64, -1.08], [1.08, -0.7], [1.24, -0.3]];
const ISLANDS = {
  mechanics: { h: 866, cx: 494, cy: 332, k: 340.5, trail: SLOPE },
  heat: { h: 711, cx: 490, cy: 257.2, k: 314.3, trail: LAKE },
  electric: { h: 910, cx: 493.5, cy: 456.4, k: 339.4, trail: ROUND },
  light: { h: 891, cx: 499.5, cy: 406, k: 332.6, trail: PRISM },
  "mechanics-snow": { h: 876, cx: 495.5, cy: 343.3, k: 339.8, trail: SLOPE },
  "heat-snow": { h: 719, cx: 489.5, cy: 260.9, k: 317.7, trail: LAKE },
  "electric-snow": { h: 918, cx: 493.7, cy: 464, k: 339.8, trail: ROUND },
  "light-snow": { h: 891, cx: 499.6, cy: 405.9, k: 332.3, trail: PRISM },
  atoms: { h: 843, cx: 499, cy: 421.2, k: 318.1, trail: [[-1.29, -0.37], [-1.06, -0.72], [-0.74, -0.97], [-0.4, -1.15], [-0.02, -1.3], [0.39, -1.27], [0.78, -1.09], [1.02, -0.75], [1.17, -0.38]] },
  balance: { h: 924, cx: 524.7, cy: 408.3, k: 344.1, trail: [[-1.22, -0.3], [-1.07, -0.7], [-0.78, -1], [-0.42, -1.23], [0, -1.34], [0.45, -1.3], [0.81, -1.04], [1.08, -0.7], [1.22, -0.3]] },
  elements: { h: 928, cx: 466.7, cy: 402.1, k: 318.4, trail: [[-0.97, -0.85], [-0.78, -1.05], [-0.53, -1.19], [-0.26, -1.29], [0.02, -1.33], [0.31, -1.3], [0.57, -1.18], [0.8, -1], [1.01, -0.82]] },
  carbon: { h: 1016, cx: 505.9, cy: 473.6, k: 322.2, trail: [[-1.23, -0.24], [-1.11, -0.65], [-0.84, -1], [-0.46, -1.24], [-0.02, -1.35], [0.42, -1.26], [0.79, -1.01], [1.09, -0.7], [1.24, -0.29]] },
  structure: { h: 1018, cx: 496.3, cy: 485.6, k: 300.7, trail: [[-1.1, -0.66], [-0.93, -0.92], [-0.68, -1.1], [-0.4, -1.24], [-0.09, -1.32], [0.23, -1.33], [0.54, -1.24], [0.83, -1.09], [1, -0.81]] },
  groups: { h: 954, cx: 497.9, cy: 453.8, k: 341.2, trail: [[-1.13, -0.53], [-0.97, -0.86], [-0.66, -1.07], [-0.33, -1.21], [0.03, -1.26], [0.41, -1.24], [0.74, -1.07], [1.03, -0.82], [1.19, -0.48]] },
  tools: { h: 1004, cx: 503.2, cy: 452.8, k: 341.3, trail: CLIFF },
  algebra: { h: 890, cx: 506.4, cy: 347.9, k: 322.1, trail: ROUND },
  calculus: { h: 844, cx: 480, cy: 396.4, k: 335.2, trail: ROUND },
  space: { h: 917, cx: 481.4, cy: 429.4, k: 326.5, trail: CLIFF },
  "atoms-snow": { h: 843, cx: 499.1, cy: 421.2, k: 318.3 },
  "balance-snow": { h: 1007, cx: 523.5, cy: 407.5, k: 343.4 },
  "elements-snow": { h: 928, cx: 466.9, cy: 402.1, k: 318.3 },
  "carbon-snow": { h: 1016, cx: 506.2, cy: 473.2, k: 322.2 },
  "tools-snow": { h: 1001, cx: 502.3, cy: 451.6, k: 340.5 },
  "algebra-snow": { h: 891, cx: 506.2, cy: 347.9, k: 322.2 },
  "calculus-snow": { h: 843, cx: 481.2, cy: 395.6, k: 334.9 },
  "space-snow": { h: 982, cx: 481.2, cy: 429.1, k: 326.2 },
  camp1: { h: 850, cx: 489.6, cy: 391.8, k: 317.7, trail: ROUND },
  camp2: { h: 850, cx: 489.6, cy: 391.8, k: 317.7, trail: ROUND },
  camp3: { h: 850, cx: 489.6, cy: 391.8, k: 317.7, trail: ROUND },
  camp4: { h: 974, cx: 489.6, cy: 516.1, k: 317.7, trail: ROUND },
  week: { h: 1044, cx: 504.3, cy: 606.5, k: 322.3, trail: ROUND },
  plain: { h: 771, cx: 505.6, cy: 274.8, k: 320.3, trail: ROUND },
};
// In winter the way over an island stays the same.
for (const name of Object.keys(ISLANDS)) ISLANDS[name].trail ||= ISLANDS[name.replace("-snow", "")].trail;

const WEEKS = ["week1", "week2", "week3", "week4", "week5"];
const BY_CODE = {
  "physics-path": ["mechanics", "heat", "electric", "light"],
  "chemistry-path": ["atoms", "balance", "elements", "carbon"],
  "organic-climb": ["structure", "groups"],
  "maths-path": ["tools", "algebra", "calculus", "space"],
  "main-75": WEEKS,
  "advanced-60": ["camp1", "camp2", "camp3", "camp4"],
  "calculus-climb": ["tools", "calculus", "space"],
  "physics-hard": ["mechanics-snow", "heat-snow", "electric-snow", "light-snow"],
  "chemistry-hard": ["atoms-snow", "balance-snow", "elements-snow", "carbon-snow"],
  "maths-hard": ["tools-snow", "algebra-snow", "calculus-snow", "space-snow"],
};
// For a part of a quest that has no island of its own
const BY_WORD = [
  ["mechanics", /mechanic|motion/i], ["heat", /heat|wave|thermo/i], ["electric", /electr|magnet|field/i], ["light", /light|optic/i], ["elements", /element|block/i], ["atoms", /atom|bond/i],
  ["balance", /balance|equilibri/i], ["groups", /group/i], ["carbon", /carbon|organic/i], ["structure", /structure/i], ["algebra", /algebra/i], ["calculus", /calculus|integral/i],
  ["space", /space|geometry|chance|probability/i], ["tools", /tool/i],
];

/** The island for part number `place` of a quest. */
export function islandOf(code, place, title) {
  const name = BY_CODE[code]?.[place] || BY_WORD.find(([, words]) => words.test(title))?.[0] || "plain";
  return { src: `/space/island-${name}.webp`, ...ISLANDS[name.startsWith("week") ? "week" : name] };
}

const spline = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** The way over an island in picture pixels: `line` with many points, and `stops`, one place for each of `count` lamps, evenly spaced. */
export function trailOf({ cx, cy, k, trail }, count) {
  const line = [];
  for (let i = 0; i < trail.length - 1; i++) {
    const [a, b, c, d] = [trail[Math.max(0, i - 1)], trail[i], trail[i + 1], trail[Math.min(trail.length - 1, i + 2)]];
    for (let j = 0; j < 24; j++) line.push([0, 1].map((n) => spline(a[n], b[n], c[n], d[n], j / 24)));
  }
  line.push(trail[trail.length - 1]);
  const seen = line.map(([x, y]) => [cx + x * k, cy - y * k * FLAT]);
  const far = [0];
  for (let i = 1; i < seen.length; i++) far.push(far[i - 1] + Math.hypot(seen[i][0] - seen[i - 1][0], (seen[i][1] - seen[i - 1][1]) * 1.25));
  const total = far[far.length - 1];
  const stops = Array.from({ length: count }, (_, n) => {
    const goal = count > 1 ? (n / (count - 1)) * total : total / 2;
    const at = far.findIndex((value) => value >= goal - 0.01);
    return { at, x: seen[at][0], y: seen[at][1] };
  });
  return { line: seen, stops };
}
export const pathOf = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** The scene is drawn 944 x 840 and then scaled. An island hangs in it with the middle of its ground at `x`, `y`, and is `w` wide. */
export const SCENE = { w: 944, h: 840 };
export const BESIDE = 860; // From this width of the page on, it stands beside the list (the same number is in islands.css)
export const UNIT = 0.748; // From picture pixels to the scene, for the near island
export const NEAR = { x: 486, y: 474, w: 748 };
const NEAR_TALL = { x: 486, y: 520, w: 684 }; // Its tower or flag would hide the names of the others
// `d` parts away from the near island: the coming ones go back to the right, the finished ones to the left.
const SLOTS = {
  1: { x: 776, y: 262, w: 296 }, 2: { x: 500, y: 216, w: 218 }, 3: { x: 250, y: 186, w: 176 }, 4: { x: 78, y: 150, w: 124 },
  "-1": { x: 172, y: 282, w: 296 }, "-2": { x: 428, y: 206, w: 218 }, "-3": { x: 684, y: 180, w: 176 }, "-4": { x: 872, y: 150, w: 124 },
};
// With two or more islands on both sides the second ones share the middle of the horizon.
const SHARED = { ...SLOTS, 2: { x: 574, y: 186, w: 166 }, 3: { x: 700, y: 140, w: 104 }, "-2": { x: 384, y: 196, w: 166 }, "-3": { x: 262, y: 146, w: 104 } };

// With one island on this side and three on the other, those three share the rest of the horizon.
const WIDE = { ...SLOTS, 2: { x: 566, y: 208, w: 200 }, 3: { x: 392, y: 174, w: 138 }, "-2": { x: 382, y: 208, w: 200 }, "-3": { x: 556, y: 174, w: 138 } };

/** The places of these islands when number `focus` is the near one. */
export function slotsOf(islands, focus) {
  const [left, right] = [focus, islands.length - 1 - focus];
  const slots = left > 1 && right > 1 ? SHARED : left && right && left + right > 3 ? WIDE : SLOTS;
  return islands.map(({ cy }, i) => (i !== focus ? slots[Math.max(-4, Math.min(4, i - focus))] : cy > 500 ? NEAR_TALL : NEAR));
}

/** The way through space from island `a` to the next one `b`. `d` is the place of `a` beside the near island. */
export function linkOf(a, b, d) {
  let way = [[a.x - a.w * 0.44, a.y], [a.x - a.w * 0.52, a.y + 26], [b.x + b.w * 0.56, b.y + 22], [b.x + b.w * 0.44, b.y]];
  if (d === 0) way = [[a.x + a.w * 0.44, a.y + a.w * 0.03], [a.x + a.w * 0.62, a.y - 20], [b.x + b.w * 0.62, b.y + 120], [b.x + b.w * 0.42, b.y + 14]];
  if (d === -1) way = [[a.x - a.w * 0.42, a.y + 14], [a.x - a.w * 0.66, a.y + 90], [b.x - b.w * 0.62, b.y - 70], [b.x - b.w * 0.42, b.y]];
  const [from, c1, c2, to] = way.map((point) => point.map(Math.round).join(" "));
  return `M${from}C${c1} ${c2} ${to}`;
}
