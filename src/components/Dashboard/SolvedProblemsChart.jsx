import { useState } from "react";

const SIZE = 160;
const RADIUS = 72;
const START = 135;
const SWEEP = 270;
const GAP = 9;

const point = (angle) => {
  const rad = (angle * Math.PI) / 180;
  return `${SIZE / 2 + RADIUS * Math.cos(rad)} ${SIZE / 2 + RADIUS * Math.sin(rad)}`;
};
const arc = (from, to) => `M ${point(from)} A ${RADIUS} ${RADIUS} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to)}`;

/** An open ring: each difficulty has a part as long as its share of all problems, filled as far as it is solved. */
export default function SolvedProblemsChart({ easy, medium, hard, total, totalEasy, totalMedium, totalHard, active }) {
  const [hovered, setHovered] = useState(null);
  const parts = [
    { id: "easy", label: "Easy", solved: easy || 0, all: totalEasy || 0 },
    { id: "medium", label: "Med.", solved: medium || 0, all: totalMedium || 0 },
    { id: "hard", label: "Hard", solved: hard || 0, all: totalHard || 0 },
  ];
  const all = parts.reduce((sum, p) => sum + p.all, 0);
  const shown = parts.find((p) => p.id === (hovered || active)) || { label: "Solved", solved: total || 0, all };

  // Every part keeps a visible minimum, and the rest is shared by size.
  const free = SWEEP - 2 * GAP - 3 * 12;
  let angle = START;
  const arcs = parts.map((p) => {
    const length = 12 + free * (all ? p.all / all : 1 / 3);
    const from = angle;
    angle += length + GAP;
    return { ...p, from, to: from + length, filled: from + length * Math.min(1, p.solved / (p.all || 1)) };
  });

  return (
    <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={parts.map((p) => `${p.label} ${p.solved} of ${p.all}`).join(", ")}>
        {arcs.map(({ id, from, to, filled, solved }) => (
          <g key={id} fill="none" strokeWidth="5" strokeLinecap="round" stroke={`var(--color-${id})`} onPointerEnter={() => setHovered(id)} onPointerLeave={() => setHovered(null)}>
            <path d={arc(from, to)} strokeOpacity="0.25" />
            {solved > 0 && <path d={arc(from, Math.max(filled, from + 0.5))} />}
            <path d={arc(from, to)} strokeWidth="20" strokeOpacity="0" pointerEvents="stroke" />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="leading-none"><span className="text-3xl font-semibold">{shown.solved}</span><span className="text-sm text-[var(--text-tertiary)]">/{shown.all}</span></div>
        <div className="mt-2 text-xs text-[var(--text-secondary)]">{shown.label}</div>
      </div>
    </div>
  );
}
