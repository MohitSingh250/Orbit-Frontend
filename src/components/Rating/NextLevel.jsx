import { nextLevel, points, toNext, wayThrough } from "../../utils/rating";
import Bar from "../ui/Bar";
import LevelMedal from "./LevelMedal";

/** The way to the next medal: how many points are missing, and the medal that waits at the end. */
export default function NextLevel({ rating, className = "" }) {
  const next = nextLevel(rating);
  if (!next) return <p className={`text-sm text-muted ${className}`}>This is the highest medal.</p>;
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="flex-1 min-w-0">
        <p className="mb-2 flex justify-between gap-3 text-[13px]"><span className="font-medium">{toNext(rating)}</span><span className="text-faint">{points(rating)} / {points(next.from)}</span></p>
        <Bar value={wayThrough(rating)} color={next.color} label={toNext(rating)} />
      </div>
      <LevelMedal level={next} size={46} title={next.name} />
    </div>
  );
}
