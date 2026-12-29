/** The pictures of a level medal: a small one for lists, and one with a sheet of 21 sides that can be turned. */
export const medalOf = (level) => ({ small: `/medals/${level.id}-s.webp`, still: `/medals/${level.id}.webp`, turn: `/medals/${level.id}-turn.webp` });

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const KINDS = [
  ["solved", /^(\d+)\s+problems? solved/i, [10, 50, 100, 250, 500, 1000]],
  ["streak", /^(\d+)-day streak/i, [7, 30, 100, 365]],
  ["days", /^(\d+)\s+active days/i, [50, 100, 200, 365]],
  ["contests", /^(\d+)\s+contests/i, [10, 50]],
  ["place", /^(\d)(?:st|nd|rd)\s+place/i, [1, 2, 3]],
];

/** The picture of a badge, found by its name. A badge that nobody has made a picture for gets a star. */
export const badgePicture = (name = "") => {
  if (/^first contest/i.test(name)) return "/medals/contests-1.webp";
  const month = MONTHS.indexOf(name.toLowerCase().split(" ")[0]);
  if (month >= 0) return `/medals/month-${month + 1}.webp`;
  for (const [kind, words, made] of KINDS) {
    const number = Number(name.match(words)?.[1]);
    if (made.includes(number)) return `/medals/${kind}-${number}.webp`;
  }
  return "/medals/star-1.webp";
};
