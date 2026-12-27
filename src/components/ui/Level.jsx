import { levelName } from "../../utils/levels";
import Difficulty from "./Difficulty";

const COLORS = ["text-easy", "text-easy", "text-medium", "text-medium", "text-hard", "text-hard"];

/** The step of a question as six rising bars and its name. Questions without a step show their difficulty. */
export default function Level({ problem, className = "" }) {
  const { level, difficulty } = problem;
  if (!level) return <Difficulty level={difficulty} className={className} />;
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap ${COLORS[level - 1]} ${className}`}>
      <svg width="17" height="12" viewBox="0 0 17 12" aria-hidden="true" className="shrink-0">
        {COLORS.map((_, i) => <rect key={i} x={i * 3} y={9 - i * 1.8} width="2" height={3 + i * 1.8} rx="0.75" fill="currentColor" opacity={i < level ? 1 : 0.25} />)}
      </svg>
      {levelName(level)}
    </span>
  );
}
