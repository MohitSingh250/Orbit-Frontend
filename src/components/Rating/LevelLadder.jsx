import { LEVELS, levelOf, points } from "../../utils/rating";
import { plural } from "../../utils/format";
import LevelMark from "./LevelMark";

const WORDS = [
  ["Everybody starts at 1,500", "Orbit compares your rank in a contest with the rank that your rating and the ratings of all others would suggest. A better rank brings points, a worse one costs some."],
  ["The first contests count most", "The first one moves you more than half of the way to the rating that your rank fits. After about ten contests it is less than a third, so one bad day does little harm."],
  ["Hard papers are fair", "Only the rank counts, not the marks. Opening a paper without an answer, and virtual papers, never change the rating."],
];

/** The six rating levels with their first rating and how many students are in them, and how the rating works. */
export default function LevelLadder({ rating, counts = [] }) {
  const mine = Number.isFinite(rating) ? levelOf(rating).id : null;
  const studentsIn = new Map(counts.map((c) => [c.id, c.students]));
  return (
    <section aria-labelledby="levels" className="card p-5 sm:p-6">
      <h2 id="levels" className="text-lg">Levels</h2>
      <ol className="mt-4 grid grid-cols-2 min-[480px]:grid-cols-3 md:grid-cols-6 gap-2">
        {LEVELS.map((level, i) => (
          <li key={level.id} aria-current={mine === level.id || undefined} className={`rounded-xl px-2 py-4 text-center ${mine === level.id ? "bg-fill ring-1 ring-line" : ""}`}>
            <LevelMark level={level} size={40} className="mx-auto" />
            <p className="mt-2.5 font-semibold">{level.name}</p>
            <p className="text-[13px] text-muted">{i ? `from ${points(level.from)}` : `below ${points(LEVELS[1].from)}`}</p>
            <p className="mt-1 text-[13px] text-faint">{plural(studentsIn.get(level.id) || 0, "student")}</p>
          </li>
        ))}
      </ol>
      <dl className="mt-5 pt-5 border-t border-line-soft grid gap-x-8 gap-y-5 md:grid-cols-3 text-sm">
        {WORDS.map(([title, text]) => <div key={title}><dt className="font-semibold">{title}</dt><dd className="mt-1 text-muted text-pretty">{text}</dd></div>)}
      </dl>
    </section>
  );
}
