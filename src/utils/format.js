import { formatDistanceToNowStrict } from "date-fns";

export const shortDate = (date) => new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const dateTime = (date) => new Date(date).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** "3 days ago" for the last month, then the date. */
export const timeAgo = (date) => (Date.now() - new Date(date) > 30 * 864e5 ? shortDate(date) : formatDistanceToNowStrict(new Date(date), { addSuffix: true }));

export const plural = (count, word, many = `${word}s`) => `${Number(count || 0).toLocaleString("en-IN")} ${count === 1 ? word : many}`;
