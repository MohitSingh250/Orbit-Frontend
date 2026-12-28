// The laws behind the experiments, without any drawing. Units are in the names or in the comment above each part.
import { rad } from "../figures/math";

export const G = 9.8;

/** A throw from `height` metres. */
export function flight(speed, angle, height = 0) {
  const vx = speed * Math.cos(rad(angle));
  const vy = speed * Math.sin(rad(angle));
  const time = (vy + Math.sqrt(vy * vy + 2 * G * height)) / G;
  return { vx, vy, time, range: vx * time, top: height + (vy * vy) / (2 * G), at: (t) => [vx * t, height + vy * t - (G * t * t) / 2] };
}

/** A block on a slope. `still` and `sliding` are the two coefficients of friction. Forces are in newtons. */
export function onSlope(mass, angle, still) {
  const sliding = still * 0.75;
  const [pull, normal] = [mass * G * Math.sin(rad(angle)), mass * G * Math.cos(rad(angle))];
  const slips = pull > still * normal + 1e-9;
  const friction = slips ? sliding * normal : pull;
  return { pull, normal, limit: still * normal, sliding, slips, friction, acceleration: (pull - friction) / mass };
}

/** A path that starts sideways at distance 1 from the planet. `v` is in units of the speed for a circle there. */
export function orbitOf(v) {
  const e = Math.abs(v * v - 1);
  const energy = v * v / 2 - 1;
  const other = v * v < 2 ? (v * v) / (2 - v * v) : Infinity; // The distance on the opposite side
  return { e, energy, other, period: v * v < 2 ? (2 - v * v) ** -1.5 : Infinity };
}

/** One small step of a body around the planet in the origin, with GM = 1. */
export function orbitStep({ x, y, vx, vy }, dt) {
  const pull = (px, py) => { const r3 = Math.hypot(px, py) ** 3; return [-px / r3, -py / r3]; };
  const [ax, ay] = pull(x, y);
  const [nx, ny] = [x + vx * dt + (ax * dt * dt) / 2, y + vy * dt + (ay * dt * dt) / 2];
  const [bx, by] = pull(nx, ny);
  return { x: nx, y: ny, vx: vx + ((ax + bx) * dt) / 2, vy: vy + ((ay + by) * dt) / 2 };
}

/** Where a lens or a mirror makes the image, with the signs of the textbook: light travels to the right, `u` is below zero. */
export function image(kind, f, u) {
  const inverse = kind === "mirror" ? 1 / f - 1 / u : 1 / f + 1 / u;
  const v = Math.abs(inverse) < 1e-9 ? Infinity : 1 / inverse;
  return { v, m: kind === "mirror" ? -v / u : v / u };
}

/** Two slits. `nm` is the wavelength, `gap` is in mm, `far` in m, `film` is the thickness of a film (n = 1.5) over the upper slit in µm, `y` is in mm. */
export function slits(nm, gap, far, film = 0) {
  const width = (nm * far) / gap / 1000; // mm
  const shift = (0.5 * film * far) / gap; // mm
  const waves = (y) => (y - shift) / width; // The path difference in wavelengths
  return { width, shift, waves, light: (y) => Math.cos(Math.PI * waves(y)) ** 2 };
}

export const R = 8.314;
const CV = 1.5 * R;
/** One mole of a gas with single atoms. Volumes in litres, pressures in kPa, so a product is in joules. */
export const pressure = ({ v, t }) => (R * t) / v;
/** Moves the gas to a new volume, or to a new temperature when the volume is fixed. Returns the new state with the work and the heat of the step. */
export function gasStep(process, { v, t }, to) {
  if (process === "volume") return { v, t: to, work: 0, heat: CV * (to - t) };
  const next = { v: to, t: process === "pressure" ? (t * to) / v : process === "heat" ? t * (v / to) ** (2 / 3) : t };
  const work = process === "pressure" ? R * (next.t - t) : process === "heat" ? CV * (t - next.t) : R * t * Math.log(to / v);
  return { ...next, work, heat: work + CV * (next.t - t) };
}

/** The pH after `added` mL of a base with the concentration `cb` in `ml` mL of an acid. `ka` is Infinity for a strong acid. */
export function pH(added, { ml = 25, ca = 0.1, cb = 0.1, ka = Infinity }) {
  const all = ml + added;
  const [acid, base] = [(ca * ml) / all, (cb * added) / all];
  let [low, high] = [0, 14];
  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    const h = 10 ** -mid;
    const charge = base + h - 1e-14 / h - (ka === Infinity ? acid : (acid * ka) / (ka + h));
    if (charge > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/** Kc of N2O4 into 2 NO2 in mol per litre: Kp is 0.148 bar at 298 K, and the reaction takes up 57.2 kJ per mole. */
export const splitK = (kelvin) => (0.148 * Math.exp((57200 / R) * (1 / 298 - 1 / kelvin))) / (0.08314 * kelvin);
/** One small step of the reaction in both directions. `a` is N2O4 and `b` is NO2, both in moles. */
export function splitStep({ a, b, litres, kelvin }, dt) {
  const k = splitK(kelvin);
  const [ca, cb] = [a / litres, b / litres];
  const rate = 1.2 * (ca - (cb * cb) / k) / (1 + (4 * cb) / k); // The lower part only keeps the steps calm; it does not move the balance
  const change = Math.min(a, Math.max(-b / 2, rate * litres * dt));
  return { a: a - change, b: b + 2 * change, litres, kelvin };
}

/** The levels of a hydrogen atom in eV, and the light of a jump in nm. */
export const level = (n) => -13.6 / (n * n);
export const jumpLight = (from, to) => 1240 / Math.abs(level(from) - level(to));

/** The colour of light on a screen, or null when the eye cannot see it. */
export function lightColor(nm) {
  if (nm < 380 || nm > 750) return null;
  const [r, g, b] = nm < 440 ? [(440 - nm) / 60, 0, 1] : nm < 490 ? [0, (nm - 440) / 50, 1] : nm < 510 ? [0, 1, (510 - nm) / 20] : nm < 580 ? [(nm - 510) / 70, 1, 0] : nm < 645 ? [1, (645 - nm) / 65, 0] : [1, 0, 0];
  const edge = nm < 420 ? 0.45 + (0.55 * (nm - 380)) / 40 : nm > 700 ? 0.45 + (0.55 * (750 - nm)) / 50 : 1;
  return `rgb(${[r, g, b].map((x) => Math.round(255 * (x * edge) ** 0.8)).join(" ")})`;
}

/**
 * A charge that starts to the right in crossed fields. `v` is in 10^6 m/s, `b` in tesla (above zero: out of the page), `e` in kV/m (up),
 * `mass` and `charge` in units of the proton. Times are in µs and places in metres.
 */
export function inField({ v, b, e, mass, charge }) {
  const turn = (95.8 * charge * b) / mass; // How fast it goes round, in 1/µs
  const push = (95.8 * charge * e) / mass / 1000;
  const drift = b ? e / b / 1000 : 0; // The speed with which both forces cancel
  const at = (t) => (b ? [drift * t + ((v - drift) * Math.sin(turn * t)) / turn, (-(v - drift) * (1 - Math.cos(turn * t))) / turn] : [v * t, (push * t * t) / 2]);
  const speed = (t) => (b ? [drift + (v - drift) * Math.cos(turn * t), -(v - drift) * Math.sin(turn * t)] : [v, push * t]);
  return { at, speed, drift, radius: b ? Math.abs(v / turn) : Infinity, round: b ? (2 * Math.PI) / Math.abs(turn) : Infinity };
}

/** A resistor (ohm), a coil (mH) and a capacitor (µF) in a row at a source of 10 V and `f` hertz. The angle is above zero when the current is behind. */
export function circuit(r, mh, uf, f) {
  const w = 2 * Math.PI * f;
  const [xl, xc] = [(w * mh) / 1000, 1e6 / (w * uf)];
  const z = Math.hypot(r, xl - xc);
  return { xl, xc, z, current: 10 / z, angle: (Math.atan2(xl - xc, r) * 180) / Math.PI, best: 1 / (2 * Math.PI * Math.sqrt((mh / 1000) * (uf / 1e6))) };
}
