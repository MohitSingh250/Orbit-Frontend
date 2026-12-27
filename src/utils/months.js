/** Days are YYYY-MM-DD, so they compare as text. Months count from 1. */
export const lastOfMonth = (year, month) => new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
export const daysIn = (year, month) => Number(lastOfMonth(year, month).slice(8));
export const monthKey = (year, month) => `${year}-${String(month).padStart(2, "0")}`;
export const monthName = (month, style = "long") => new Date(2026, month - 1, 1).toLocaleDateString("en-IN", { month: style });
