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
 * With `bend`, light from behind goes round the middle. The first `facing` dots do not turn with the world. `ring` is the radius of the ring
 * of levels, and `at` also gets the share that is lit, for a world that changes with it.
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
  /** A knot: one long cable that goes round itself three times and ends where it began. */
  knot(count) {
    const strands = count > 700 ? 8 : 5;
    const steps = Math.ceil(count / strands);
    return {
      tilt: [0.9, 0.2],
      size: (i) => (i % strands ? 0.85 : 1.5),
      order: (i) => Math.floor(i / strands) / steps,
      at(i, time) {
        const t = ((Math.floor(i / strands) + 0.5) / steps) * TAU;
        const round = ((i % strands) / strands) * TAU + t * 5 + time * 0.5;
        const thick = count > 700 ? 0.13 : 0.11;
        const out = 0.6 + 0.25 * Math.cos(3 * t) + thick * Math.cos(round);
        return [out * Math.cos(2 * t), 0.36 * Math.sin(3 * t) + thick * Math.sin(round), out * Math.sin(2 * t)];
      },
    };
  },

  /** A saddle, drawn with the lines of its slope in both directions. */
  saddle(count) {
    const lines = count > 700 ? 34 : 20;
    const steps = Math.ceil(count / lines);
    return {
      tilt: [0.52, 0.12],
      size: (i) => (Math.floor(i / steps) % (lines / 2) === Math.floor(lines / 4) ? 1.35 : 0.95),
      order: (i) => Math.floor(i / steps) / lines,
      at(i, time) {
        const line = Math.floor(i / steps);
        const half = lines / 2;
        const across = (((line % half) + 0.5) / half) * 2 - 1;
        const reach = Math.sqrt(1.04 - across * across);
        const along = (((i % steps) + 0.5) / steps * 2 - 1) * reach;
        const [x, z] = line < half ? [along, across] : [across, along];
        return [x * 0.98, (x * x - z * z) * 0.62 * (1 + 0.12 * Math.sin(time * 0.9)), z * 0.98];
      },
    };
  },

  /** The place of an electron in an atom: two drops, and a ring between them. */
  orbital(count) {
    const ring = Math.round(count * 0.28);
    const lines = count > 700 ? 7 : 4;
    return {
      tilt: [0.34, 0.4],
      size: (i) => (i < ring ? 0.95 : (i - ring) % 5 ? 1 : 1.3),
      order: (i) => (i < ring ? (i / ring) * 0.4 : 0.4 + 0.6 * ((i - ring) / (count - ring))),
      at(i, time) {
        if (i < ring) {
          const angle = (Math.floor(i / lines) / Math.floor(ring / lines)) * TAU + time * 0.14;
          const tube = ((i % lines) / lines) * TAU + time * 0.4;
          const r = 0.56 + 0.1 * Math.cos(tube);
          return [r * Math.cos(angle), 0.075 * Math.sin(tube), r * Math.sin(angle)];
        }
        // Every fifth dot is deep inside a drop
        const own = Math.floor((i - ring) / 2);
        const [x, y, z] = onBall(own, Math.ceil((count - ring) / 2));
        const deep = (i - ring) % 5 ? 1 : 0.5;
        const high = 0.54 + y * 0.44 * deep;
        const wide = 0.4 * deep * Math.min(1, 0.36 + high * 0.8) * (1 + 0.03 * Math.sin(time * 1.2 + y * 3));
        return [x * wide, (i % 2 ? 1 : -1) * high, z * wide];
      },
    };
  },

  /** A band with one half turn: it has a single side. */
  band(count) {
    const across = 9;
    const steps = Math.ceil(count / across);
    return {
      tilt: [0.62, 0.2],
      size: (i) => (i % across === 0 || i % across === across - 1 ? 1.5 : 0.85),
      order: (i) => Math.floor(i / across) / steps,
      at(i, time) {
        const t = ((Math.floor(i / across) + 0.5) / steps) * TAU;
        const wide = ((i % across) / (across - 1) - 0.5) * 0.66;
        const turn = t / 2 + time * 0.16;
        const r = 0.78 + wide * Math.cos(turn);
        return [r * Math.cos(t), wide * Math.sin(turn), r * Math.sin(t)];
      },
    };
  },
  /** An hourglass. The share is the sand in its upper half: with more of it grains rise through the neck, with less they fall. */
  hourglass(count) {
    const END = 0.82;
    const LINES = 12;
    const wall = (h) => 0.045 + 0.47 * Math.sin((Math.min(1, h * 1.12) * Math.PI) / 2) ** 1.5 * (h > 0.92 ? 1 - (h - 0.92) * 3.4 : 1); // How wide the glass is, from the neck (0) to its end (1)
    const [posts, plates, glass] = [0.08, 0.24, 0.52].map((part) => Math.round(count * part)); // Where each part ends, and the sand is the rest
    const sand = count - glass;
    const round = (r, y, angle) => [r * Math.cos(angle), y, r * Math.sin(angle)];
    const grain = (i, time, share) => {
      const k = i - glass;
      const angle = k * GOLDEN;
      if (k % 20 === 0) return round(0.012, 0.1 - 0.7 * ((chance(i) + time * 0.45) % 1), angle); // Always on its way down
      const q = (k + 0.5) / sand;
      const way = Math.min(1, Math.max(0, (share * 1.1 - q) / 0.1)); // From the lower half (0) through the neck to the upper one (1)
      if (way > 0.5) {
        const top = 0.86 * share ** 0.42;
        const h = k % 3 ? 0.86 * q ** 0.42 : top; // Every third grain lies on the sand, the others at the glass
        const deep = k % 3 ? 1 : Math.sqrt(chance(i, 1));
        const t = way * 2 - 1;
        return round((wall(h) - 0.03) * deep * t * t, (h * END - (k % 3 ? 0 : 0.13 * (1 - deep))) * t, angle);
      }
      const pile = Math.cbrt(1 - share * 0.98); // It keeps its shape while it grows
      const v = 1 - Math.sqrt(Math.min(1, (1 - q) / (1 - share + 0.001)));
      const t = 1 - way * 2;
      return round(0.47 * pile * (1 - v) * t * t, (0.56 * pile * v - 0.79) * t, angle);
    };
    return {
      tilt: [0.18, 0.07],
      ring: 1.12,
      size: (i) => (i < posts ? 1.1 : i < plates ? 0.85 : i < glass ? 0.8 : 1.08),
      order: (i) => (i < glass ? 2 : -1),
      at(i, time, share) {
        if (i < posts) return round(0.62, 1.8 * ((i / posts) * 3 - Math.floor((i / posts) * 3)) - 0.9, (Math.floor((i / posts) * 3) / 3) * TAU);
        if (i < plates) {
          const k = i - posts;
          const RINGS = 4; // On each plate, and all dots have the same distance
          const u = ((Math.floor(k / 2) + 0.5) / Math.ceil((plates - posts) / 2)) * RINGS * (RINGS + 1) * 0.5;
          const ring = Math.ceil((Math.sqrt(1 + 8 * u) - 1) / 2);
          return round((0.68 * ring) / RINGS, k % 2 ? 0.9 : -0.9, ((u - (ring * (ring - 1)) / 2) / ring) * TAU);
        }
        if (i < glass) {
          const k = i - plates;
          const y = 1 - (2 * (Math.floor(k / LINES) + 0.5)) / Math.ceil((glass - plates) / LINES);
          return round(wall(Math.abs(y)), y * END, ((k % LINES) / LINES) * TAU);
        }
        return grain(i, time, share);
      },
    };
  },
};

/** A world as arrays that are quick to read. The places of its dots still change with time. */
export function makeWorld(kind, count) {
  const { tilt, bend = 0, facing = 0, ring = 1.4, size, order, at } = WORLDS[kind](count);
  const each = (f) => Float32Array.from({ length: count }, (_, i) => f(i));
  return { tilt, bend, facing, ring, at, size: each(size), order: each(order) };
}

const BY_CODE = {
  "physics-path": "field", "chemistry-path": "carbon", "maths-path": "wave", "main-75": "weeks", "advanced-60": "knot",
  "organic-climb": "helix", "calculus-climb": "saddle", "physics-hard": "hole", "chemistry-hard": "orbital", "maths-hard": "band",
};
const BY_SUBJECT = { physics: "field", chemistry: "carbon", maths: "wave" };
const CODES = Object.keys(BY_CODE);
/** The three subjects first, then the shorter and the harder ones. */
export const byWorld = (a, b) => (CODES.indexOf(a.code) + 1 || 99) - (CODES.indexOf(b.code) + 1 || 99);
/** The world that belongs to a quest. */
export const worldOf = ({ code, category }) => BY_CODE[code] || BY_SUBJECT[category?.toLowerCase()] || "weeks";
