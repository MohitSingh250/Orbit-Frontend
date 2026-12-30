import { plural } from "./format";

const at = (date) => new Date(`${date}T00:00:00`);
const say = (date, options) => at(date).toLocaleDateString("en-IN", options);

/** "28 Dec to 3 Jan" for a week of the report. */
export const weekDates = ({ from, to }) => `${say(from, at(from).getMonth() === at(to).getMonth() ? { day: "numeric" } : { day: "numeric", month: "short" })} to ${say(to, { day: "numeric", month: "short" })}`;
/** The same week in full: "21 to 27 December 2026" or "28 December 2026 to 3 January 2027". */
export function weekInFull({ from, to }) {
  const [start, end] = [at(from), at(to)];
  const first = { day: "numeric", ...(start.getMonth() !== end.getMonth() && { month: "long" }), ...(start.getFullYear() !== end.getFullYear() && { year: "numeric" }) };
  return `${say(from, first)} to ${say(to, { day: "numeric", month: "long", year: "numeric" })}`;
}
export const weekTitle = ({ back }) => (back === 0 ? "This week" : back === 1 ? "Last week" : `${back} weeks ago`);
export const dayName = (date, weekday = "long") => say(date, { weekday });

const ENOUGH = 3; // Fewer answers than this say nothing about a chapter
const GOOD = 70;
const WEAK = 50;
/** The word at the end of a line of the report. Undefined when there are too few answers for one. */
export const remark = ({ answered, accuracy }) => (answered < ENOUGH ? undefined : accuracy >= GOOD ? "Strong" : accuracy < WEAK ? "Needs work" : "Good");

/** Three sentences at most: how much, what went well, and what to do next. `subject` is "You" or the name of the student. */
export function summary({ answered, activeDays, chapters, current }, subject) {
  if (!answered) return current ? "Nothing answered yet this week. One short practice set starts the report." : `${subject} did not answer any questions in this week.`;
  const marked = (word) => chapters.filter((c) => remark(c) === word).sort((a, b) => a.accuracy - b.accuracy);
  const weak = marked("Needs work")[0];
  const strong = marked("Strong").at(-1);
  return [
    `${subject} practised on ${plural(activeDays, "day")} and answered ${plural(answered, "question")}.`,
    strong && `${strong.name} went well, with ${strong.accuracy}% right.`,
    weak && `${weak.name} needs more work, with ${weak.accuracy}% right.`,
  ].filter(Boolean).join(" ");
}

/** The highest line of the chart: a round number above the busiest day. */
export function chartTop(days) {
  const most = Math.max(4, ...days.map((day) => day.answered));
  const step = 10 ** Math.floor(Math.log10(most));
  return [1, 2, 4, 6, 8, 10].map((n) => n * step).find((top) => top >= most);
}

export const moreOrFewer = (now, before) => (!before ? "None the week before" : now === before ? "As many as the week before" : `${Math.abs(now - before).toLocaleString("en-IN")} ${now > before ? "more" : "fewer"} than the week before`);
