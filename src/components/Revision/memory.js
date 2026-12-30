import { istDay } from "../../utils/day";
import { idOf } from "./rows";

// What was due the last time, in this tab. So the page can show where the answered problems went.
const KEY = "orbit-revision";

export function lastVisit(userId) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    return saved?.user === userId && saved.day === istDay() ? saved : null;
  } catch {
    return null;
  }
}

export function rememberVisit(userId, due, order) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ user: userId, day: istDay(), due, order }));
  } catch {
    // Then the cards simply start in their usual order.
  }
}

/** The pile as it was left: { order, answered: [{ row, next }] }. `next` is the row on its new day, or null after the last round. */
export function comeBack({ due, upcoming }, saved) {
  const now = due.map(idOf);
  const order = [...new Set([...(saved?.order || []).filter((id) => now.includes(id)), ...now])];
  const answered = (saved?.due || [])
    .filter((row) => !now.includes(idOf(row)))
    .map((row) => ({ row, next: upcoming.find((later) => idOf(later) === idOf(row)) || null }))
    .filter(({ row, next }) => next || row.stage === row.stages - 1); // Anything else was taken out of the question bank.
  return { order, answered };
}
