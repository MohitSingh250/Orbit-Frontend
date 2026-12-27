import Medal from "../ui/Medal";

// Each kind of badge has its own engraving, taken from the medals of the calendar.
const KINDS = [
  [/(\d+)\s+problems? solved/i, 3, "solved"],
  [/(\d+)-day streak/i, 10, "in a row"],
  [/(\d+)\s+active days/i, 2, "days"],
  [/first contest/i, 9, "contest"],
  [/(\d+)\s+contests/i, 9, "contests"],
  [/^(\d+(?:st|nd|rd|th))\s+place/i, 12, "place"],
];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const short = (number) => (Number(number) >= 1000 ? `${Number(number) / 1000}k` : number);

/** What is engraved on a badge: [pattern, text in the middle, small text]. */
function engraving(name = "") {
  for (const [words, pattern, small] of KINDS) {
    const found = name.match(words);
    if (found) return [pattern, short(found[1] || "1"), small];
  }
  const [month, year] = name.toLowerCase().split(" ");
  const index = MONTHS.indexOf(month);
  return index < 0 ? [6, "★"] : [index + 1, name.slice(0, 3), year];
}

/** A badge as an engraved medal. One that is still to come fills up with its progress. */
export default function BadgeIcon({ badge, className = "w-20" }) {
  if (/^(https?:|\/)/.test(badge.icon || "")) {
    return <span className={`${className} aspect-square rounded-full flex items-center justify-center bg-fill border border-line`}><img src={badge.icon} alt="" className="w-2/3 h-2/3 object-contain" /></span>;
  }
  const [pattern, text, small] = engraving(badge.name);
  const share = badge.target ? badge.progress / badge.target : 1;
  return <Medal month={pattern} earned={!badge.target} share={share} text={text} small={small} className={className} />;
}
