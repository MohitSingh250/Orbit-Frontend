import { LEVELS } from "../../utils/levels";

const DIFFICULTY = { easy: { name: "Easy", short: "Easy", kind: "easy" }, medium: { name: "Medium", short: "Med.", kind: "medium" }, hard: { name: "Hard", short: "Hard", kind: "hard" } };

/** The level of a question as one short word in teal, yellow or red. `full` writes the whole name. Questions without a level show their difficulty. */
export default function Level({ problem, full = false, className = "" }) {
  const level = LEVELS.find(({ id }) => id === Number(problem.level));
  const { name, short, kind } = level || DIFFICULTY[problem.difficulty?.toLowerCase()] || {};
  if (!name) return null;
  return (
    <span data-kind={kind} title={level ? `${name}: ${level.about}` : undefined} className={`level ${className}`}>
      {full || name === short ? name : <><span aria-hidden="true">{short}</span><span className="sr-only">{name}</span></>}
    </span>
  );
}
