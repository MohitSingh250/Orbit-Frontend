const ORBITS = [
  { r: 62, color: "var(--brand-orange)", planet: 8, seconds: 38, start: 30 },
  { r: 104, color: "var(--accent-blue)", planet: 10, seconds: 64, start: 200 },
  { r: 146, color: "var(--accent-purple)", planet: 7, seconds: 92, start: 310 },
  { r: 188, color: "var(--color-easy)", planet: 5, seconds: 130, start: 95 },
];

/** Decoration: planets going slowly round an answer bubble that is filled in. */
export default function OrbitScene({ className = "" }) {
  return (
    <svg viewBox="-200 -200 400 400" fill="none" aria-hidden="true" className={className}>
      <circle r="26" stroke="var(--text-primary)" strokeWidth="2" />
      <circle r="17" fill="var(--text-primary)" />
      {ORBITS.map(({ r, color, planet, seconds, start }) => (
        <g key={r}>
          <circle r={r} stroke="var(--border-primary)" strokeWidth="1.25" />
          <g transform={`rotate(${start})`}>
            <g className="animate-orbit" style={{ animationDuration: `${seconds}s` }}><circle cx={r} r={planet} fill={color} /></g>
          </g>
        </g>
      ))}
    </svg>
  );
}
