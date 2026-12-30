import { CANDIDATES, MAX_MARKS, marksAtRank } from "../../utils/rank";

// Every line of a scale is [marks at which it stands, height of the line, its number].
const line = (at, high, text) => ({ at, high, text });

const marks = Array.from({ length: MAX_MARKS / 2 + 1 }, (_, i) => i * 2).map((n) => line(n, n % 20 === 0 ? 15 : n % 10 === 0 ? 11 : 6, n % 20 === 0 ? String(n) : ""));

const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Math.round((from + i * step) * 1000) / 1000);
const NAMED = [20, 40, 50, 60, 70, 80, 85, 90, 93, 95, 97, 98, 99, 99.5, 99.9, 99.99];
const percentiles = [...new Set([...range(15, 80, 5), ...range(82, 90, 2), ...range(91, 99, 1), ...range(99.1, 99.9, 0.1), ...range(99.92, 99.98, 0.02), 99.99, ...NAMED])]
  .sort((a, b) => a - b).map((n) => line(marksAtRank(((100 - n) / 100) * CANDIDATES), NAMED.includes(n) ? 15 : 8, NAMED.includes(n) ? String(n) : ""));

const RANKS = [[1000000, "10 lakh"], [500000, "5 lakh"], [300000, "3 lakh"], [200000, "2 lakh"], [100000, "1 lakh"], [50000, "50,000"], [30000, "30,000"], [20000, "20,000"], [10000, "10,000"], [5000, "5,000"], [2000, "2,000"], [1000, "1,000"], [500, "500"], [200, "200"], [100, "100"], [10, "10"]];
const names = new Map(RANKS);
const ranks = [1, 2, 3, 4, 5].flatMap((power) => range(1, 9, 1).map((n) => n * 10 ** power)).concat(1000000).reverse()
  .map((n) => line(marksAtRank(n), names.has(n) ? 15 : 8, names.get(n) || ""));

/** The three scales of the slide rule. Percentiles and ranks stand over the marks that brought them. */
export const SCALES = { marks, percentiles, ranks };
