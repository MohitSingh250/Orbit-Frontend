const TAU = 2 * Math.PI;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const PHI = (1 + Math.sqrt(5)) / 2;

/** A number from 0 to 1 that looks random, but is the same every time. */
export const chance = (i, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const onBall = (i, count) => {
  const y = 1 - (2 * (i + 0.5)) / count;
  const r = Math.sqrt(1 - y * y);
  return [r * Math.cos(i * GOLDEN), y, r * Math.sin(i * GOLDEN)];
};

/** The 60 corners and 90 bonds of a carbon ball (C60). */
function carbonBall() {
  const signs = [1, -1];
  const corners = [[0, 1, 3 * PHI], [1, 2 + PHI, 2 * PHI], [PHI, 2, 2 * PHI + 1]].flatMap(([a, b, c]) =>
    (a ? signs : [1]).flatMap((s) => signs.flatMap((t) => signs.flatMap((u) => {
      const [x, y, z] = [a * s, b * t, c * u];
      return [[x, y, z], [y, z, x], [z, x, y]];
    }))));
  const radius = Math.hypot(...corners[0]);
  const bonds = corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.1).map((b) => [a, b]));
  return { corners: corners.map((c) => c.map((v) => v / radius)), bonds: bonds.map((ends) => ends.map((c) => c.map((v) => v / radius))) };
}

/*
 * Every world is a cloud of `count` dots inside a ball of radius 1. `at(i, time)` is the place of a dot, `size` how big it is,
 * and `order` (0 to 1) when it lights up while the quest is being solved; below 0 it always shines. `tilt` is [towards the viewer, to the side].
 * With `bend`, light from behind goes round the middle. The first `facing` dots do not turn with the world.
 */
const WORLDS = {
  /** The field of a magnet: dots run along the lines, and one line after the other lights up. */
  field(count) {
    const core = Math.round(count * 0.09);
    const lines = count > 700 ? 26 : 14;
    return {
      tilt: [0.34, 0.3],
      size: (i) => (i < core ? 1.15 : 1),
      order: (i) => (i < core ? -1 : ((i - core) % lines) / lines),
      at(i, time) {
        if (i < core) return onBall(i, core).map((v) => v * 0.17);
        const line = (i - core) % lines;
        const wide = line % 2 ? 1 : 0.6;
        const angle = (line / lines) * TAU;
        const from = 0.36;
        const way = (Math.floor((i - core) / lines) / ((count - core) / lines) + time * 0.03 + chance(line)) % 1;
        const pole = from + way * (Math.PI - 2 * from);
        const r = wide * Math.sin(pole) ** 2;
        return [r * Math.sin(pole) * Math.cos(angle), r * Math.cos(pole) * 1.75, r * Math.sin(pole) * Math.sin(angle)];
      },
    };
  },

  /** A ball of 60 carbon atoms. */
  carbon(count) {
    const { corners, bonds } = carbonBall();
    const height = (y) => (1 - y) / 2;
    const place = (i) => {
      if (i < 60) return corners[i];
      const [a, b] = bonds[(i - 60) % 90];
      const steps = Math.ceil((count - 60) / 90);
      const share = (Math.floor((i - 60) / 90) + 1) / (steps + 1);
      return a.map((v, k) => v + (b[k] - v) * share);
    };
    const places = Array.from({ length: count }, (_, i) => place(i));
    return { tilt: [0.3, 0.2], size: (i) => (i < 60 ? 2.7 : 0.85), order: (i) => 1 - height(places[i][1]), at: (i) => places[i] };
  },

  /** The golden spiral of a sunflower, with a wave running out from its middle. */
  wave: (count) => ({
    tilt: [0.66, 0.16],
    size: (i) => 0.95 + 0.3 * (i / count),
    order: (i) => i / count,
    at(i, time) {
      const r = 1.14 * Math.sqrt((i + 0.5) / count);
      const angle = i * GOLDEN;
      return [r * Math.cos(angle), 0.4 * Math.cos(r * 8 - time * 1.5) * Math.exp(-1.5 * r) + 0.02, r * Math.sin(angle)];
    },
  }),

  /** Five weeks as five ribbons with 15 beads each: the 75 questions. Every second one turns the other way. */
  weeks(count) {
    const beads = 75;
    return {
      tilt: [0.36, 0.2],
      size: (i) => (i < beads ? 3.1 : 0.72),
      order: (i) => (i < beads ? i / beads : (i % 5) / 5 + 0.1),
      at(i, time) {
        const week = i < beads ? Math.floor(i / 15) : i % 5;
        const y = 0.76 - week * 0.38;
        const r = Math.sqrt(1 - y * y);
        const share = i < beads ? (i % 15) / 15 : (i - beads) / (count - beads);
        const edge = i < beads ? 0 : (Math.floor(i / 5) % 2) * 0.15 - 0.075;
        const angle = share * TAU + time * (week % 2 ? -0.13 : 0.13);
        return [r * Math.cos(angle), y + edge, r * Math.sin(angle)];
      },
    };
  },

  /** The double helix of life. */
  helix(count) {
    const steps = 24;
    const inSteps = Math.round(count * 0.34);
    const strand = (count - inSteps) / 2;
    const turn = (y) => y * 4.8;
    const wide = 0.42;
    const heightOf = (i) => (i < inSteps ? ((i % steps) + 0.5) / steps : Math.floor((i - inSteps) / 2) / strand);
    return {
      tilt: [0.12, 0.52],
      size: (i) => (i < inSteps ? 0.85 : 1.15),
      order: heightOf,
      at(i) {
        const y = heightOf(i) * 1.92 - 0.96;
        if (i < inSteps) {
          const along = ((Math.floor(i / steps) + 0.5) / Math.ceil(inSteps / steps)) * 2 - 1;
          return [wide * along * Math.cos(turn(y)), y, wide * along * Math.sin(turn(y))];
        }
        const angle = turn(y) + (i % 2 ? Math.PI : 0) + (chance(i) - 0.5) * 0.24;
        const r = wide + (chance(i, 1) - 0.5) * 0.07;
        return [r * Math.cos(angle), y + (chance(i, 2) - 0.5) * 0.05, r * Math.sin(angle)];
      },
    };
  },

  /** A black hole. The inner dots run fastest, the light from behind bends over it, and a ring of light always faces the viewer. */
  hole(count) {
    const ring = Math.round(count * 0.14);
    return {
      tilt: [0.15, 0.24],
      bend: 0.4,
      facing: ring,
      size: (i) => (i < ring ? 0.9 : 1.2 - 0.45 * (i / count)),
      order: (i) => (i < ring ? -1 : (i - ring) / (count - ring)),
      at(i, time) {
        if (i < ring) {
          const angle = (i / ring) * TAU - time * 0.3;
          const r = 0.4 + (i % 2) * 0.022;
          return [r * Math.cos(angle), r * Math.sin(angle), 0.4];
        }
        const r = 0.52 + 0.74 * ((i - ring) / (count - ring)) ** 0.85;
        const angle = chance(i) * TAU - time * 0.24 * r ** -1.5;
        return [r * Math.cos(angle), (chance(i, 1) - 0.5) * 0.04, r * Math.sin(angle)];
      },
    };
  },
};

/** A world as arrays that are quick to read. The places of its dots still change with time. */
export function makeWorld(kind, count) {
  const { tilt, bend = 0, facing = 0, size, order, at } = WORLDS[kind](count);
  const each = (f) => Float32Array.from({ length: count }, (_, i) => f(i));
  return { tilt, bend, facing, at, size: each(size), order: each(order) };
}

const BY_CODE = { "physics-path": "field", "chemistry-path": "carbon", "maths-path": "wave", "main-75": "weeks", "organic-climb": "helix", "physics-hard": "hole" };
const BY_SUBJECT = { physics: "field", chemistry: "carbon", maths: "wave" };
const CODES = Object.keys(BY_CODE);
/** The three subjects first, then the shorter and the harder ones. */
export const byWorld = (a, b) => (CODES.indexOf(a.code) + 1 || 99) - (CODES.indexOf(b.code) + 1 || 99);
/** The world that belongs to a quest. */
export const worldOf = ({ code, category }) => BY_CODE[code] || BY_SUBJECT[category?.toLowerCase()] || "weeks";
