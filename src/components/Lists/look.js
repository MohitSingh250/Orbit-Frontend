// Cloth and print of the books: linen, sand, stone, leather and coal. Orange belongs to the favorites, so they are found at once.
const CLOTHS = [["#a79d90", "#1f1813"], ["#8a5a3e", "#fdeedd"], ["#e2d8c6", "#2a1f17"], ["#71685f", "#fbf5ec"], ["#50372a", "#f0dfc7"], ["#3d3835", "#efe5d5"], ["#d2bf9c", "#2a1f17"]];
const PLANETS = ["storm", "ocean", "rose", "ice", "forest", "violet", "giant", "dune", "lava"];
const HEIGHTS = [304, 292, 300, 286, 296];
/** The width of an open cover in pixels, the same as in lists.css. */
export const COVER = 214;

/** The look of a book comes from the id of its list alone, so the same list is the same book for everybody and at any time. */
export function lookOf(id) {
  if (id === "favorites") return { cloth: "#b04f1d", ink: "#ffeedd", planet: "ringed", height: 304 };
  const number = [...String(id)].reduce((sum, letter) => (sum * 37 + letter.charCodeAt(0)) >>> 0, 0);
  const [cloth, ink] = CLOTHS[number % CLOTHS.length];
  return { cloth, ink, planet: PLANETS[number % PLANETS.length], height: HEIGHTS[number % HEIGHTS.length] };
}

/** The more questions, the thicker the book. */
export const thickness = (count) => Math.round(Math.max(44, Math.min(104, 36 + count * 2.6)));

/** Long names are printed smaller on the back, and from a point on in two lines. A seal takes some of the room. */
export function spinePrint(name, height, done) {
  const size = (height - (done ? 143 : 108)) / (name.length * 0.54);
  return size < 14 ? 13.5 : Math.min(17, size);
}
export const coverPrint = (name) => (name.length > 40 ? 16 : name.length > 24 ? 20 : 25);

/** What the element around a book needs to know: its size and its colours. `share` is how much of it is solved. */
export function bookStyle(id, count, share = 0) {
  const { cloth, ink, height } = lookOf(id);
  return { "--t": `${thickness(count)}px`, "--h": `${height}px`, "--cloth": cloth, "--ink": ink, "--at": 1 - share };
}
