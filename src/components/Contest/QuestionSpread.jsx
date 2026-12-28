import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useWidth from "../../hooks/useWidth";
import { subjectName, subjectStyle } from "../../utils/subjects";

const SIZE = 9; // radius of a planet
const EDGE = 14;

/** The questions of a contest by how many students got them right: the hard ones on the left. Equal ones are stacked. */
export default function QuestionSpread({ questions, subject }) {
  const box = useRef(null);
  const width = useWidth(box);
  const [near, setNear] = useState(null);

  const { dots, height } = useMemo(() => {
    const placed = [];
    for (const q of [...questions].sort((a, b) => a.accuracy - b.accuracy)) {
      const x = EDGE + (q.accuracy / 100) * Math.max(0, width - 2 * EDGE);
      let level = 0;
      while (placed.some((p) => p.level === level && Math.abs(p.x - x) < 2 * SIZE + 2)) level += 1;
      placed.push({ q, x, level });
    }
    return { dots: placed, height: Math.max(3, ...placed.map((p) => p.level + 1)) * (2 * SIZE + 2) + 8 };
  }, [questions, width]);
  const at = questions.find((q) => q._id === near);

  return (
    <div>
      <div ref={box} onPointerLeave={(e) => e.pointerType === "mouse" && setNear(null)}>
        {width > 0 && (
          <svg width={width} height={height + 24} role="img" aria-label={`How many students got each question right, from ${dots[0].q.accuracy}% to ${dots.at(-1).q.accuracy}%`} className="block overflow-visible">
            <path d={`M0 ${height}H${width}`} stroke="var(--border-primary)" />
            {[0, 25, 50, 75, 100].map((n) => {
              const x = EDGE + (n / 100) * (width - 2 * EDGE);
              return <g key={n}><path d={`M${x} ${height}v4`} stroke="var(--border-primary)" /><text x={x} y={height + 18} textAnchor="middle" fontSize="12" fill="var(--text-tertiary)">{n}%</text></g>;
            })}
            {dots.map(({ q, x, level }, i) => {
              const { color } = subjectStyle(q.subject);
              const y = height - SIZE - 4 - level * (2 * SIZE + 2);
              return (
                <g key={q._id} data-dim={Boolean(subject) && q.subject !== subject} data-near={q._id === near} className="spread-dot" style={{ "--subject": color, transformOrigin: `${x}px ${y}px`, animationDelay: `${i * 12}ms` }} onPointerEnter={() => setNear(q._id)} onPointerDown={() => setNear(q._id)}>
                  <circle cx={x} cy={y} r={SIZE + 1.5} fill="transparent" />
                  <circle cx={x} cy={y} r={SIZE - 1} />
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <p aria-live="polite" className="mt-2.5 min-h-[42px] sm:min-h-[21px] text-sm text-muted sm:truncate">
        {at ? (
          <>
            {at.practiceId ? <Link to={`/problems/${at.practiceId}`} className="font-semibold text-ink hover:text-brand-text transition-colors">{at.number}. {at.title}</Link> : <b className="font-semibold text-ink">{at.number}. {at.title}</b>}
            , {subjectName(at.subject)}, {at.accuracy}% got it right
          </>
        ) : "Share of students who got it right. The hard questions are on the left."}
      </p>
    </div>
  );
}
