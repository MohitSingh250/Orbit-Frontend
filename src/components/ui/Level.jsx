import { Compass, Crown, Leaf, Mountain, Sprout, Target } from "lucide-react";
import { levelName } from "../../utils/levels";
import Difficulty from "./Difficulty";

const LOOKS = [[Sprout, "text-easy"], [Leaf, "text-easy"], [Compass, "text-medium"], [Target, "text-medium"], [Mountain, "text-hard"], [Crown, "text-hard"]];

/** The step of a question as an icon and its name. Questions without a step show their difficulty. */
export default function Level({ problem, className = "" }) {
  const { level, difficulty } = problem;
  if (!level) return <Difficulty level={difficulty} className={className} />;
  const [Icon, color] = LOOKS[level - 1];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap ${color} ${className}`}>
      <Icon size={15} strokeWidth={2.1} aria-hidden="true" className="shrink-0" /> {levelName(level)}
    </span>
  );
}
