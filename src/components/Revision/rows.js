import { plural } from "../../utils/format";
import { subjectName, subjectStyle } from "../../utils/subjects";

/** What the parts of the revision page know about one row of the server: { problem, stage, dueAt, variant }. */

const DAY = 864e5;
const INDIA = 5.5 * 36e5; // The days of the server begin at midnight in India.
export const ROUND_DAYS = [1, 3, 7, 15, 30]; // to wait before each round
export const HOPS = [0.1, 0.13, 0.17, 0.225, 0.285]; // widths of the five waits, as shares of the way
export const LANDINGS = HOPS.map((_, i) => HOPS.slice(0, i + 1).reduce((a, b) => a + b, 0));

const dayNumber = (date = Date.now()) => Math.floor((new Date(date).getTime() + INDIA) / DAY);
/** Days from today to the day a problem comes back. Below zero it has been waiting since then. */
export const daysLeft = (row) => dayNumber(row.dueAt) - dayNumber();
/** The day that is `days` from today as text: dateText(3, { weekday: "short" }). */
export const dateText = (days, options) => new Date((dayNumber() + days) * DAY).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });
export const onDay = (days, size = "long") => (days <= 0 ? "later today" : days === 1 ? "tomorrow" : `on ${dateText(days, { weekday: size, day: "numeric", month: size })}`);
/** "3 problems come back tomorrow." for rows of one day. */
export const comesBack = (rows) => `${plural(rows.length, "problem")} ${rows.length === 1 ? "comes" : "come"} back ${onDay(daysLeft(rows[0]))}.`;

export const idOf = ({ problem }) => problem._id;
export const topicOf = ({ problem }) => problem.topics?.[0];
export const subjectOf = ({ problem }) => problem.subject || "Unknown";
/** A problem that is due comes with other numbers if it can, so its old answer does not help. */
export const pathOf = ({ problem, variant }) => `/problems/${problem._id}${variant ? `?numbers=${variant}` : ""}`;

const ORDER = ["Physics", "Chemistry", "Maths"];
const place = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);
/** [[subject, rows]], always in the same order. */
export function bySubject(rows) {
  const groups = new Map();
  for (const row of rows) groups.set(subjectOf(row), [...(groups.get(subjectOf(row)) || []), row]);
  return [...groups].sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b));
}

const PLANETS = {
  physics: ["/space/revision-physics.webp", "/space/revision-physics-2.webp"],
  chemistry: ["/space/revision-chemistry.webp"],
  maths: ["/space/revision-maths.webp", "/space/revision-maths-2.webp"],
};
const MOON = "/space/revision-moon.webp";
const keyOf = (name) => name.toLowerCase().replace("mathematics", "maths");
export const smallPlanet = (name) => (PLANETS[keyOf(name)] ? `/planets/${keyOf(name)}.webp` : MOON);
/** Every problem keeps its own planet: one of its subject, turned a little. */
export function planetOf(row, seed = parseInt(idOf(row).slice(-5), 16) || 0) {
  const pictures = PLANETS[keyOf(subjectOf(row))] || [MOON];
  return { src: pictures[seed % pictures.length], style: { rotate: `${((seed >> 1) % 5) * 13 - 26}deg` } };
}
/** Without a subject the card stays neutral. */
export const lookOf = (row) => (row.problem.subject ? { ...subjectStyle(row.problem.subject), name: subjectName(row.problem.subject) } : { color: "var(--text-tertiary)" });

export const STRIP = 45; // height of what one sees of a card behind the first one
export const EDGE = 34; // and of all cards behind those that show their name
/** Cards that show their name behind the first one. On a phone only two, so that the first one is in sight. */
export const mostStrips = (phone) => (phone ? 2 : 5);
/** And behind the note that nothing is left, where `next` problems come on the next day. */
export const nextStrips = (next, most) => Math.min(4, most, next);
/** The height of the pile and of the days beside it, for so many cards. Few cards are larger. */
export function pileHeight(cards, most) {
  const strips = Math.min(most, Math.max(0, cards - 1));
  return Math.max(400 + strips * 25, 340 + strips * STRIP) + (cards - 1 > most ? EDGE : 0);
}
