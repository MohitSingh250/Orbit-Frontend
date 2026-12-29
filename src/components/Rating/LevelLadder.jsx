import { levelOf } from "../../utils/rating";
import LevelRow from "./LevelRow";

const WORDS = [
  ["Everybody starts at 1,500", "Orbit compares your rank in a contest with the rank that your rating and the ratings of all others would suggest. A better rank brings points, a worse one costs some."],
  ["The first contests count most", "The first one moves you more than half of the way to the rating that your rank fits. After about ten contests it is less than a third, so one bad day does little harm."],
  ["Hard papers are fair", "Only the rank counts, not the marks. Opening a paper without an answer, and virtual papers, never change the rating."],
];

/** The medals of the six rating levels with how many students hold them, and how the rating works. */
export default function LevelLadder({ rating, counts = [] }) {
  const mine = Number.isFinite(rating) ? levelOf(rating).id : null;
  return (
    <section aria-labelledby="levels" className="card p-5 sm:p-6">
      <h2 id="levels" className="text-lg">Levels</h2>
      <LevelRow size={64} students={Object.fromEntries(counts.map((c) => [c.id, c.students]))} rating={rating} className="mt-5" mine={mine} />
      <dl className="mt-5 pt-5 border-t border-line-soft grid gap-x-8 gap-y-5 md:grid-cols-3 text-sm">
        {WORDS.map(([title, text]) => <div key={title}><dt className="font-semibold">{title}</dt><dd className="mt-1 text-muted text-pretty">{text}</dd></div>)}
      </dl>
    </section>
  );
}
