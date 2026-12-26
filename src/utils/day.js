/** YYYY-MM-DD of a moment in India. The server counts days, streaks and daily problems this way. */
export function istDay(date = new Date()) {
  return new Date(date).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/** YYYY-MM-DD for a calendar cell; month is 0-based. */
export function dayKey(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Date -> value for <input type="datetime-local">, in the browser's time zone. */
export function toLocalInput(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function formatDuration(ms) {
  const mins = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Time spent on one problem: "42 s", "1 min 20 s" or "1 h 5 min". */
export function shortTime(ms) {
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return [`${Math.floor(seconds / 60)} min`, seconds % 60 && `${seconds % 60} s`].filter(Boolean).join(" ");
  return formatDuration(ms);
}

/** "Today", "Tomorrow" or "In 3 days", counted in Indian days. */
export function daysUntil(date) {
  const days = Math.round((new Date(istDay(date)) - new Date(istDay())) / 86400000);
  return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** The rough time left: "14 days", "1 day 3 h" or "2 h 5 min". */
export function timeLeft(ms) {
  const days = Math.floor(ms / 86400000);
  if (days >= 3) return `${days} days`;
  if (days >= 1) return `${days} ${days === 1 ? "day" : "days"} ${Math.floor((ms % 86400000) / 3600000)} h`;
  return formatDuration(ms);
}
