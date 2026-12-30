const TAU = Math.PI * 2;
export const JOINT = 0.085; // The piece of metal between two reasons, in radians
export const [INNER, OUTER, HIGH] = [0.835, 1.165, 0.15]; // Edges of the ring and the height of a stone, when its middle line is 1
export const FLAT = 0.8; // The ring is seen from above and a little from the front

export const spot = (r, a, z = 0) => [r * Math.cos(a), -r * Math.sin(a) * FLAT - z * 0.6];
export const path = (points) => `M${points.map((p) => p.map((v) => v.toFixed(3)).join(" ")).join("L")}Z`;
/** Always the same chance, so that the ring looks the same on every visit. */
export const chance = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Where the parts of a ring are that has the chosen one on the side of the list. */
export function around(parts, chosen, face) {
  const step = (TAU - JOINT * parts.length) / parts.reduce((sum, p) => sum + p.slots, 0);
  let angle = 0;
  const list = parts.map((p) => {
    const start = angle;
    angle += p.slots * step + JOINT;
    return { ...p, start, span: p.slots * step };
  });
  const front = list.find((p) => p.id === chosen) || list[0];
  const turn = face - front.start - front.span / 2;
  return { step, list: list.map((p) => ({ ...p, start: p.start + turn })) };
}

/** The place of every name, for a ring with the radius 1 around 0, 0. */
export const drawnNames = (parts, chosen, face) => around(parts, chosen, face).list.map((p) => {
  const a = p.start + p.span / 2;
  const [x, y] = spot(1.5, a);
  return { id: p.id, x, y, side: Math.cos(a), up: Math.sin(a) };
});
