import { useEffect, useState } from "react";

/** Progress as an orbit: an arc with a planet at its end. `value` goes from 0 to 1; `children` sit in the middle. */
export default function OrbitRing({ value = 0, size = 64, stroke = 4, color = "var(--brand-orange)", label, className = "", children }) {
  const target = Math.min(1, Math.max(0, Number(value) || 0));
  const [shown, setShown] = useState(0);
  // Drawn from zero on the first paint, so the ring fills up once.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const planet = stroke * 1.25;
  const radius = size / 2 - planet;
  const length = 2 * Math.PI * radius;
  const move = "0.9s cubic-bezier(0.2, 0.8, 0.2, 1)";
  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${className}`} style={{ width: size, height: size }} role="img" aria-label={label || `${Math.round(target * 100)}%`}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90 overflow-visible" fill="none">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="var(--border-primary)" strokeWidth={stroke * 0.5} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={length} strokeDashoffset={length * (1 - shown)} opacity={target ? 1 : 0} style={{ transition: `stroke-dashoffset ${move}` }}
        />
        <g style={{ transform: `rotate(${shown * 360}deg)`, transformOrigin: "center", transition: `transform ${move}` }}>
          <circle cx={size - planet} cy={size / 2} r={planet} fill={target ? color : "var(--text-tertiary)"} />
        </g>
      </svg>
      <span className="relative text-center">{children}</span>
    </span>
  );
}
