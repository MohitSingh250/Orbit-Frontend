import { useMemo } from "react";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { borders, distanceOf, EDGE, layoutTarget } from "../../utils/target";

const RINGS = [0, 25, 50, 75];

/**
 * All topics of a student as shots on a target: the closer to the middle, the more answers were right. The size is the number of tries,
 * and a topic under the usual accuracy is only a ring. `groups` holds [subject, topics]; `near` is the name that is pointed at anywhere on the page.
 */
export default function TopicTarget({ groups, usual, near, onNear, onChoose }) {
  const dots = useMemo(() => layoutTarget(groups), [groups]);
  const lines = useMemo(() => borders(groups), [groups]);
  const marked = dots.find((dot) => dot.name === near);
  return (
    <svg viewBox="-200 -186 400 372" fill="none" role="img" aria-label={usual === null ? "No topics yet" : `${plural(dots.length, "topic")}. Your usual accuracy is ${Math.round(usual)}%.`} className="target">
      {RINGS.map((share) => (
        <g key={share}>
          <circle r={distanceOf(share)} stroke="var(--border-primary)" strokeWidth={share ? 1 : 1.5} />
          <text y={-distanceOf(share) - 4} textAnchor="middle" className="target-words">{share}%</text>
        </g>
      ))}
      {lines.map(({ subject, x, y }) => <path key={subject} d={`M${x * 27} ${y * 27}L${x * EDGE} ${y * EDGE}`} stroke="var(--border-primary)" strokeDasharray="2 5" />)}
      {dots.length > 0 && <circle r={distanceOf(usual)} stroke="var(--brand-orange)" strokeWidth="1.75" strokeDasharray="5 5" className="target-usual" />}
      <circle r="27" fill="var(--bg-tertiary)" />
      <text y="4" textAnchor="middle" className="target-words">100%</text>
      {marked && <path d={`M${marked.x} ${marked.y}L${(marked.x / marked.far) * 27} ${(marked.y / marked.far) * 27}`} stroke="var(--text-tertiary)" strokeDasharray="2 4" />}
      {dots.map(({ name, subject, stats, size, x, y }, i) => (
        <g
          key={name} className="target-dot" data-on={name === near || undefined} data-quiet={(marked && name !== near) || undefined} style={{ transform: `translate(${x}px, ${y}px)`, color: subjectStyle(subject).color }}
          onPointerEnter={() => onNear(name)} onPointerLeave={(e) => e.pointerType === "mouse" && onNear(null)} onClick={() => onChoose(name)}
        >
          <circle r={Math.max(12, size + 3)} fill="transparent" />
          <circle r={size} stroke="currentColor" strokeWidth="2" fill={stats.accuracy >= usual ? "currentColor" : "var(--bg-secondary)"} style={{ animationDelay: `${i * 16}ms` }} />
        </g>
      ))}
    </svg>
  );
}
