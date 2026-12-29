export const utc = (key) => new Date(`${key}T00:00:00Z`);
export const monthOf = (key) => key.slice(0, 7);

/** The five steps of the activity map: the fewest answers of a day in each step. */
export const STEPS = [0, 1, 3, 6, 10];
export const stepOf = (count) => STEPS.findLastIndex((from) => count >= from);
export const stepText = (step) => (step === 0 ? "No answers" : step === STEPS.length - 1 ? `${STEPS[step]} or more answers` : `${STEPS[step]} to ${STEPS[step + 1] - 1} answers`);

/**
 * Every day of the period in a calendar of weeks, Sunday on top. Each month starts in a column of its own, so the months stand apart.
 * A day has its column `col`, its row `row` and the number `block` of its month.
 */
export function layoutYear({ from, to, days, right = {}, daily = [] }) {
  const solvedDaily = new Set(daily);
  const list = [];
  const months = [];
  let col = -1;
  for (const date = utc(from); date <= utc(to); date.setUTCDate(date.getUTCDate() + 1)) {
    const key = date.toISOString().slice(0, 10);
    const row = date.getUTCDay();
    const newMonth = months.at(-1)?.key !== monthOf(key);
    if (newMonth || row === 0) col += 1;
    if (newMonth) months.push({ key: monthOf(key), first: col, last: col, days: 0, count: 0 });
    const month = months.at(-1);
    const count = days[key] || 0;
    month.last = col;
    month.days += 1;
    month.count += count;
    list.push({ key, col, row, block: months.length - 1, count, step: stepOf(count), right: right[key] || 0, daily: solvedDaily.has(key) });
  }
  return { days: list, months, columns: col + 1 };
}

/** The first and last day of the longest run without a gap. */
export function longestRun(days) {
  let best = null;
  let start = null;
  days.forEach((day, i) => {
    if (!day.count) start = null;
    else {
      start ??= i;
      if (!best || i - start > best[1] - best[0]) best = [start, i];
    }
  });
  return best && best[1] > best[0] ? [days[best[0]].key, days[best[1]].key] : null;
}
