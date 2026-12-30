/**
 * The seven lanes round the planet. The picture of the track is a render, and this is the camera it was made with,
 * so that a runner or a lit lane drawn here lies exactly on the picture.
 */
export const [WIDTH, HEIGHT] = [880, 570];
export const LANES = 7;
export const CENTRE = [WIDTH / 2, 208];
export const PLANET = 191; // its width
export const UNIT = 95; // about how many pixels one unit of the track is long
const TURN = 2 * Math.PI;
const [UP, FAR, HALF] = [(36 / 360) * TURN, 12, 0.385];
const [SIN, COS, ZOOM] = [Math.sin(UP), Math.cos(UP), WIDTH / 2 / HALF];
const [FIRST, PITCH, WIDE] = [1.72, 0.36, 0.318];
export const EDGE = FIRST + (LANES - 1) * PITCH + WIDE;

/** A point of the world on the picture, and how large one unit is there. The track lies at z = 0. */
function at(x, y, z = 0) {
  const scale = ZOOM / (FAR + y * COS - z * SIN);
  return [CENTRE[0] + x * scale, CENTRE[1] - (y * SIN + z * COS) * scale, scale];
}
/** Once round is the goal: from the gate on the right along the back to the left, and home along the front. */
export const around = (radius, share, z) => at(radius * Math.cos(share * TURN), radius * Math.sin(share * TURN), z);

const inner = (lane) => FIRST + (LANES - 1 - lane) * PITCH; // lane 0 is the outermost
const middle = (lane) => inner(lane) + WIDE / 2;
/** Where a planet with this radius stands on its lane. `aside` moves it across the lane. */
export const runnerAt = (lane, share, radius, aside = 0) => around(middle(lane) + aside, share, radius);

const line = (radius, from, to) => {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) * 96));
  return Array.from({ length: steps + 1 }, (_, i) => around(radius, from + ((to - from) * i) / steps).slice(0, 2).map((v) => v.toFixed(1)).join(" ")).join("L");
};
/** The top of a lane from the gate to `share`. */
export const stripe = (lane, share) => `M${line(inner(lane) - 0.004, 0, share)}L${line(inner(lane) + WIDE + 0.004, share, 0)}Z`;
/** A line across all lanes. */
export const across = (share, out = 0) => [around(FIRST, share), around(EDGE + out, share)];

/** The line of light inside the gate, for its glow: the same curve as in the render. */
export const GATE = (() => {
  const [mid, wide, high] = [(FIRST + EDGE) / 2, (EDGE - FIRST) / 2 + 0.204, 1.154];
  const bend = (v) => Math.sign(v) * Math.abs(v) ** (2 / 3.4);
  return `M${Array.from({ length: 61 }, (_, i) => at(mid + wide * bend(Math.cos((i / 60) * Math.PI)), 0, high * bend(Math.sin((i / 60) * Math.PI)) - 0.04).slice(0, 2).map((v) => v.toFixed(1)).join(" ")).join("L")}`;
})();

/** True for a point outside the track. */
const [LEFT, BACK, FRONT] = [around(EDGE, 0.53)[0], around(EDGE, 0.25)[1], around(EDGE, 0.75)[1]];
export const beside = (x, y) => ((x - CENTRE[0]) / (CENTRE[0] - LEFT)) ** 2 + ((y - (BACK + FRONT) / 2) / ((FRONT - BACK) / 2)) ** 2 > 1;

/**
 * Who gets a lane: in a small group everybody. In a larger one the student, the ones right before and behind,
 * and the leaders; all others share the innermost lane.
 */
export function lanesOf(members) {
  if (members.length <= LANES) return { runners: members, pack: [] };
  const me = members.findIndex((m) => m.me);
  const chosen = new Set([me, me - 1, me + 1].filter((i) => members[i]));
  for (let i = 0; chosen.size < LANES - 1; i++) chosen.add(i);
  return { runners: members.filter((_, i) => chosen.has(i)), pack: members.filter((_, i) => !chosen.has(i)) };
}

/**
 * Places for the small planets on the shared lane: { id: { share, aside } }. Two rows, and whoever finds the place taken
 * moves a little along the lane. When it is too crowded there, some are only in the list.
 */
export function packPlaces(pack, shareOf, radius) {
  const row = Math.max(0.075, radius * 1.1);
  const step = (2.1 * radius) / (TURN * middle(LANES - 1));
  const places = [];
  for (const { _id } of pack) {
    const share = shareOf[_id];
    const tries = Array.from({ length: 13 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * step).flatMap((way) => [{ share: share + way, aside: row }, { share: share + way, aside: -row }]);
    const free = tries.find((t) => t.share >= 0.006 && t.share <= 1 && places.every((p) => Math.abs(p.share - t.share) >= step * 0.98 || p.aside !== t.aside));
    if (free) places.push({ _id, ...free });
  }
  return Object.fromEntries(places.map(({ _id, ...place }) => [_id, place]));
}
