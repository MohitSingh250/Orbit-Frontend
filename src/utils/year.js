const MONTH_GAP = 2.4; // In days, so the months stand apart
export const TURN = 2 * Math.PI;
export const utc = (key) => new Date(`${key}T00:00:00Z`);
export const monthOf = (key) => key.slice(0, 7);

/** Every day of the period with its angle from the top, and where each month begins and ends. */
export function layoutYear({ from, to, days }) {
  const list = [];
  const months = [];
  let slot = MONTH_GAP / 2;
  for (const date = utc(from); date <= utc(to); date.setUTCDate(date.getUTCDate() + 1)) {
    const key = date.toISOString().slice(0, 10);
    if (months.at(-1)?.key !== monthOf(key)) {
      if (months.length) slot += MONTH_GAP;
      months.push({ key: monthOf(key), first: slot, count: 0 });
    }
    const count = days[key] || 0;
    list.push({ key, slot: slot + 0.5, count });
    slot += 1;
    months.at(-1).last = slot;
    months.at(-1).count += count;
  }
  const total = slot + MONTH_GAP / 2;
  for (const day of list) day.angle = (day.slot / total) * TURN;
  for (const month of months) month.angle = ((month.first + month.last) / 2 / total) * TURN;
  // One very busy day should not make all other days look empty.
  const busy = list.map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
  const full = Math.max(6, busy[Math.floor(busy.length * 0.95)] || 0);
  for (const day of list) day.share = Math.min(1, Math.sqrt(day.count / full));
  return { days: list, months };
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
  return best && best[1] > best[0] ? [days[best[0]], days[best[1]]] : null;
}
