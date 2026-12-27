import { LEVELS } from "../../utils/levels";

/** The six levels of a chapter as six steps, each filled by the share that is solved. */
export default function Ladder({ levels, className = "" }) {
  const cleared = levels.filter((l) => l.total && l.cleared).length;
  return (
    <span role="img" aria-label={`${cleared} of ${LEVELS.length} levels cleared`} className={`flex items-end gap-[3px] ${className}`}>
      {levels.map(({ level, total, solved, cleared: done }) => (
        <span key={level} className="relative w-[18px] rounded-[2px] bg-fill-hover overflow-hidden" style={{ height: 5 + level * 1.5 }}>
          <span className="absolute inset-y-0 left-0" style={{ width: `${total ? (solved / total) * 100 : 0}%`, backgroundColor: done && total ? "var(--color-success)" : "var(--color-medium)" }} />
        </span>
      ))}
    </span>
  );
}
