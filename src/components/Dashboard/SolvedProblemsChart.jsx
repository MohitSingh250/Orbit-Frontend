import { useEffect, useState } from "react";
import Count from "../ui/Count";

const SIZE = 172;
const RADII = { hard: 78, medium: 61, easy: 44 };
const LABELS = { easy: "Easy", medium: "Medium", hard: "Hard" };

/** Three orbits, easy inside and hard outside. A planet shows how far round each one the student is. */
export default function SolvedProblemsChart({ easy, medium, hard, total, totalEasy, totalMedium, totalHard, active }) {
  const [hovered, setHovered] = useState(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const parts = [
    { id: "easy", solved: easy || 0, all: totalEasy || 0 },
    { id: "medium", solved: medium || 0, all: totalMedium || 0 },
    { id: "hard", solved: hard || 0, all: totalHard || 0 },
  ];
  const focus = hovered || active;
  const shown = parts.find((p) => p.id === focus) || { solved: total || 0, all: parts.reduce((sum, p) => sum + p.all, 0) };

  return (
    <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" fill="none" role="img" aria-label={parts.map((p) => `${LABELS[p.id]} ${p.solved} of ${p.all}`).join(", ")}>
        {parts.map(({ id, solved, all }) => {
          const r = RADII[id];
          const length = 2 * Math.PI * r;
          const share = drawn ? Math.min(1, solved / (all || 1)) : 0;
          return (
            <g key={id} stroke={`var(--color-${id})`} opacity={focus && focus !== id ? 0.3 : 1} className="transition-opacity" onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered(null)}>
              <circle cx={SIZE / 2} cy={SIZE / 2} r={r} strokeWidth="1.5" opacity="0.35" />
              {solved > 0 && <circle cx={SIZE / 2} cy={SIZE / 2} r={r} strokeWidth="4.5" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - share)} className="ring-fill" />}
              <circle cx={SIZE / 2 + r} cy={SIZE / 2} r="5.5" fill={`var(--color-${id})`} stroke="var(--bg-secondary)" strokeWidth="2" className="ring-fill" style={{ transform: `rotate(${share * 360}deg)`, transformOrigin: "center" }} />
              <circle cx={SIZE / 2} cy={SIZE / 2} r={r} strokeWidth="15" strokeOpacity="0" pointerEvents="stroke" />
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-[26px] font-bold leading-none tabular-nums"><Count value={shown.solved} from={0} /></span>
        <span className="mt-1 text-xs text-faint tabular-nums">{focus ? LABELS[focus] : `of ${shown.all}`}</span>
      </div>
    </div>
  );
}
