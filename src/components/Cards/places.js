/** Where the cards of a hand lie. They ride on one large circle, so a hand is an arc over the text below it. */
export const [CARD_WIDTH, CARD_HEIGHT] = [150, 212];
export const [READ_WIDTH, READ_HEIGHT] = [210, 297]; // a card that is turned, big enough for the longest formula

const HALF = (23 * Math.PI) / 180; // from the middle of the arc to its end
const [NARROW, READABLE, FULL, WIDEST] = [560, 50, 70, 104]; // a strip of this many pixels: with a text, in a full hand, at most
// The room over the middle card and under it, where a raised and a turned one go. Small cards grow more when they are turned.
const [ROOM, SMALL_ROOM] = [{ above: 44, below: 38 }, { above: 56, below: 58 }];
const SMALL_READ = 0.94; // the size of a turned card on a small page, so that it does not reach the title
const WIDE_PAGE = 940;
const MOST = 16;

const sizeAt = (width) => (width < NARROW ? 0.8 : 1);

function arcOf(width) {
  const size = sizeAt(width);
  const room = width / 2 - (CARD_WIDTH / 2) * size * Math.cos(HALF) - (CARD_HEIGHT / 2) * size * Math.sin(HALF);
  const radius = Math.max(60, room) / Math.sin(HALF);
  return { size, read: size < 1 ? SMALL_READ : 1, radius, arc: 2 * HALF * radius, ...(size < 1 ? SMALL_ROOM : ROOM) };
}

/** How many of the cards of today go into the hand. On a small page the hand turns like a wheel, and all of them go in. */
export const mostCards = (width) => (width < WIDE_PAGE ? Infinity : Math.min(MOST, Math.floor(arcOf(width).arc / FULL) + 1));

/**
 * The hand on a page of this width. When its cards do not fit side by side it is a `wheel`: the raised card is always
 * in the middle, and the ones that are out of sight come in when it turns. `rest` is raised when nobody points at a card.
 */
export function handOf(count, width) {
  const { arc, ...circle } = arcOf(width);
  const { size } = circle;
  const strip = Math.min(WIDEST * size, arc / Math.max(1, count - 1));
  const wheel = strip < READABLE * (size < 1 ? 0.8 : 1);
  if (!wheel) return { ...circle, strip, wheel, legible: strip >= READABLE, rest: count === 1 ? 0 : strip < READABLE ? count >> 1 : null };
  const right = 58 * size; // the raised card needs more room on this side, where it lies on the text of the next one
  const left = 20 * size;
  const legible = size === 1;
  const beside = Math.max(1, Math.min(legible ? Math.floor((arc / 2 - right) / 54) : 2, (count - 2) >> 1));
  return { ...circle, wheel, legible, rest: 0, beside, left, right, strip: (arc / 2 - right) / beside, leftStrip: (arc / 2 - left) / beside };
}

/** The angle of card `i` while card `up` is raised, and whether it is in sight. */
export function placeOf(hand, count, i, up) {
  const { radius, strip } = hand;
  if (hand.wheel) {
    const steps = ((i - up + (count >> 1) + count) % count) - (count >> 1);
    const near = Math.max(-hand.beside, Math.min(hand.beside, steps));
    const along = near > 0 ? hand.right + near * strip : near < 0 ? near * hand.leftStrip - hand.left : 0;
    return { angle: along / radius, hidden: near !== steps };
  }
  // The others make room for the raised card, but the one at the end stays on the page.
  const push = up === null || i === up ? 0 : i > up ? 30 : -22;
  const end = ((count - 1) / 2) * strip + 12;
  const along = (i - (count - 1) / 2) * strip + push * Math.min(1, radius / 600);
  return { angle: Math.min(end, Math.max(-end, along)) / radius, hidden: false };
}

/** The card whose strip is at this place, counted from the middle of the hand and from the centre of its circle. */
export function cardAt(hand, count, x, y) {
  const away = Math.hypot(x, y) - hand.radius;
  if (Math.abs(away) > (CARD_HEIGHT * hand.size) / 2 + 20) return null;
  const along = Math.atan2(x, y) * hand.radius + ((count - 1) / 2) * hand.strip + (CARD_WIDTH * hand.size) / 2;
  const i = Math.floor(along / hand.strip);
  if (i < 0 || along > (count - 1) * hand.strip + CARD_WIDTH * hand.size) return null;
  return Math.min(i, count - 1);
}
