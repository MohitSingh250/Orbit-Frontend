/** The smallest and the largest practice set. The server has the same limits. */
export const LEAST = 5;
export const MOST = 30;
const MINUTES = 180 / 75; // For one question in JEE Main

/** The times to choose from, in minutes. */
export const TIMES = [15, 30, 45, 60, 75];

export const withinSet = (size) => Math.min(MOST, Math.max(LEAST, Math.round(size) || LEAST));
/** How many questions fit into some minutes at the pace of JEE Main, and how long some questions take. */
export const questionsIn = (minutes) => withinSet(minutes / MINUTES);
export const minutesFor = (size) => Math.round(size * MINUTES);
