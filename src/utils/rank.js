/**
 * Marks out of 300 and the percentile they brought in JEE Main 2026, as coaching sites collected them from students
 * (manabadi.co.in). NTA publishes no such table, and it differs from shift to shift, so these stay estimates.
 * Each row: lowest marks, highest marks, lowest percentile, highest percentile.
 */
export const BANDS = [
  [290, 300, 99.999, 100], [280, 289, 99.99, 99.999], [270, 279, 99.98, 99.99], [260, 269, 99.97, 99.99], [250, 259, 99.95, 99.98],
  [240, 249, 99.9, 99.96], [230, 239, 99.85, 99.92], [220, 229, 99.75, 99.87], [210, 219, 99.65, 99.8], [200, 209, 99.55, 99.7],
  [190, 199, 99.4, 99.6], [180, 189, 99.15, 99.4], [170, 179, 98.85, 99.2], [160, 169, 98.5, 98.9], [150, 159, 98.1, 98.5],
  [140, 149, 97.5, 98.1], [130, 139, 96.8, 97.5], [120, 129, 96, 96.8], [110, 119, 95, 96], [100, 109, 93.8, 95],
  [90, 99, 92.2, 93.7], [80, 89, 90.3, 92.1], [70, 79, 87.5, 90], [60, 69, 83.9, 87.3], [50, 59, 78.3, 83.5],
  [40, 49, 69.6, 77.8], [30, 39, 56.1, 68.8], [20, 29, 36.6, 54], [10, 19, 18.2, 35.3], [0, 9, 5.7, 17.1],
];
export const MAX_MARKS = 300;
export const CANDIDATES = 1538468; // Paper 1, JEE Main 2026

/** The lowest percentile that qualified for JEE Advanced in 2026. */
export const CUTOFFS = [["General", 93.41], ["EWS", 82.42], ["OBC-NCL", 80.92], ["SC", 63.92], ["ST", 52.02]];

const rankAt = (percentile) => Math.max(1, Math.round(((100 - percentile) / 100) * CANDIDATES));
// 12,384 says more than anyone can know, so ranks are rounded to two figures.
const rough = (rank) => {
  const step = 10 ** Math.max(0, String(rank).length - 2);
  return Math.max(1, Math.round(rank / step) * step);
};

/** The curve through all bands, as [marks, best rank, worst rank] in the middle of each band. */
export const bandCurve = () => BANDS.map(([from, to, low, high]) => [(from + to) / 2, rankAt(high), rankAt(low)]).reverse();

/** A rank between the best and the worst one for some marks, without steps between the bands. For pictures only. */
export const rankAtMarks = (marks) => {
  const points = bandCurve().map(([value, best, worst]) => [value, Math.log10(Math.sqrt(best * worst))]);
  const next = points.findIndex(([value]) => value >= marks);
  if (next === 0) return 10 ** points[0][1];
  if (next === -1) return 10 ** points.at(-1)[1];
  const [[fromX, from], [toX, to]] = [points[next - 1], points[next]];
  return 10 ** (from + ((marks - fromX) / (toX - fromX)) * (to - from));
};

/** The other way round: the marks for a rank, for pictures only. */
export const marksAtRank = (rank) => {
  let [low, high] = [0, MAX_MARKS];
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (rankAtMarks(middle) > rank) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
};

/** What some marks out of 300 were worth in 2026: a range of percentiles and of ranks. */
export const estimate = (marks) => {
  const value = Math.min(MAX_MARKS, Math.max(0, Math.round(Number(marks) || 0)));
  const [, , low, high] = BANDS.find(([from]) => value >= from);
  return { marks: value, low, high, bestRank: rough(rankAt(high)), worstRank: rough(rankAt(low)) };
};

/** The marks that brought at least this percentile in 2026. */
export const marksFor = (percentile) => {
  const band = [...BANDS].reverse().find(([, , low]) => low >= percentile);
  return band ? band[0] : MAX_MARKS;
};
export const percentileForRank = (rank) => 100 - (rank / CANDIDATES) * 100;

export const percentileText = ({ low, high }) => (high >= 100 ? `${low} or more` : `${low} to ${high}`);
export const rankText = ({ bestRank, worstRank }) =>
  (bestRank === worstRank || bestRank === 1 ? `Top ${worstRank.toLocaleString("en-IN")}` : `${bestRank.toLocaleString("en-IN")} to ${worstRank.toLocaleString("en-IN")}`);
