import { LEVELS, levelName } from "../../utils/levels";
import Difficulty from "./Difficulty";

const COLORS = ["text-easy", "text-easy", "text-medium", "text-medium", "text-hard", "text-hard"];

/** The step of a question as a word in its colour. Questions without a step show their difficulty. */
export default function Level({ problem, className = "" }) {
  const { level, difficulty } = problem;
  if (!level) return <Difficulty level={difficulty} className={className} />;
  return <span className={`inline-flex items-center text-[13px] font-medium whitespace-nowrap ${COLORS[level - 1]} ${className}`}>{levelName(level)}</span>;
}

/** The same step as six short lines. It belongs beside the word, so it says nothing to a screen reader. */
export function LevelLines({ level, className = "" }) {
  return (
    <span aria-hidden="true" className={`flex gap-[3px] ${level ? COLORS[level - 1] : ""} ${className}`}>
      {level > 0 && LEVELS.map(({ id }) => <i key={id} className={`w-[2.5px] h-3 rounded-full ${id <= level ? "bg-current" : "bg-line"}`} />)}
    </span>
  );
}
