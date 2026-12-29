import { useState } from "react";
import { plural } from "../../utils/format";
import { levelRecord, rangeOf } from "../../utils/rating";
import LevelDialog from "./LevelDialog";
import LevelMedal from "./LevelMedal";

/**
 * The medals of the six rating levels in one row, with the way between them. With a `history` the way is filled as far as this student has come;
 * without one all of them shine, and each says how many `students` hold it (by the id of the level) or which rating it needs.
 * `mine` is the level of the reader. A click shows a medal large.
 */
export default function LevelRow({ rating, history, students, mine, linkOf, size = 46, className = "" }) {
  const [shown, setShown] = useState(null);
  const own = Boolean(history?.length);
  const records = levelRecord(history, rating);
  const stateOf = ({ state, left }) => ({ now: "your level", won: "won" })[state] || `${plural(left, "point")} missing`;

  return (
    <>
      <ol className={`level-row ${own ? "" : "is-open"} ${className}`} style={{ "--size": `${size}px` }}>
        {records.map((record, i) => {
          const { level, state, share } = record;
          const now = state === "now" || level.id === mine;
          return (
            <li key={level.id} style={{ "--level": level.color }}>
              {i > 0 && <i aria-hidden="true" className="level-way"><i style={{ "--share": own ? share : 0, animationDelay: `${0.15 + i * 0.09}s` }} /></i>}
              <button type="button" onClick={() => setShown(i)} aria-current={now || undefined} aria-label={own ? `${level.name}, ${stateOf(record)}` : undefined} title={own ? `${level.name}, ${rangeOf(level)}` : undefined}>
                <LevelMedal level={level} size={size} won={!own || state === "now" || state === "won"} />
                <span className="level-name">{level.name}</span>
                {!own && <span className="mt-0.5 block text-[12.5px] leading-tight text-faint">{students ? plural(students[level.id] || 0, "student") : rangeOf(level)}</span>}
              </button>
            </li>
          );
        })}
      </ol>
      <LevelDialog records={records} shown={shown} onShow={setShown} own={own} students={students} linkOf={linkOf} />
    </>
  );
}
