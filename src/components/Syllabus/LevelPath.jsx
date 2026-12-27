import { LEVELS } from "../../utils/levels";

const STEP = 19;
const R = 5.25;
const AROUND = 2 * Math.PI * R;

/** The six levels of a chapter as six planets on one line. A ring closes with the share that is solved, and a cleared level is full. */
export default function LevelPath({ levels, className = "" }) {
  const cleared = levels.filter((l) => l.total && l.cleared).length;
  const width = STEP * (levels.length - 1) + 14;
  return (
    <svg width={width} height="14" viewBox={`0 0 ${width} 14`} fill="none" role="img" aria-label={`${cleared} of ${LEVELS.length} levels cleared`} className={`shrink-0 ${className}`}>
      <path d={`M7 7H${width - 7}`} stroke="var(--border-primary)" strokeWidth="1.5" />
      {levels.map(({ level, total, solved, cleared: done }, i) => {
        const x = 7 + i * STEP;
        const share = total ? solved / total : 0;
        if (done && total) return <circle key={level} cx={x} cy="7" r="6" fill="var(--color-success)" stroke="var(--bg-secondary)" strokeWidth="1.5" />;
        return (
          <g key={level}>
            <circle cx={x} cy="7" r={R} fill="var(--bg-secondary)" stroke="var(--border-primary)" strokeWidth="2" />
            {share > 0 && <circle cx={x} cy="7" r={R} stroke="var(--color-success)" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${share * AROUND} ${AROUND}`} transform={`rotate(-90 ${x} 7)`} />}
          </g>
        );
      })}
    </svg>
  );
}
