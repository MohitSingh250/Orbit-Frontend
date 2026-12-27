import { memo, useId } from "react";

/** The engraving of each month, as [petals, layers], so no two medals of a year look the same. */
const MONTHS = [[6, 4], [5, 6], [8, 3], [7, 5], [9, 4], [12, 3], [4, 8], [10, 4], [3, 9], [11, 3], [5, 9], [16, 2]];
/** A closed curve around the middle whose radius goes up and down `lobes` times. */
const wave = (radius, depth, lobes, turn = 0) => {
  const steps = 180;
  return `M${Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * 2 * Math.PI;
    const r = radius + depth * Math.cos(lobes * angle + turn);
    return `${(50 + r * Math.cos(angle)).toFixed(2)} ${(50 + r * Math.sin(angle)).toFixed(2)}`;
  }).join("L")}Z`;
};
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const [x, y] = [Math.cos((i * Math.PI) / 30), Math.sin((i * Math.PI) / 30)];
  const from = i % 5 ? 41.5 : 40;
  return `M${(50 + from * x).toFixed(2)} ${(50 + from * y).toFixed(2)}L${(50 + 44 * x).toFixed(2)} ${(50 + 44 * y).toFixed(2)}`;
}).join("");

/**
 * The engraved medal of a `month` (1 to 12). An earned one is solid metal; before that only the `share` that is done
 * has turned to gold. `text` and `small` stand in the middle.
 */
function Medal({ month, earned = false, share = 0, text, small, className = "" }) {
  const id = useId().replace(/\W/g, "");
  const [petals, layers] = MONTHS[month - 1];
  const engraving = Array.from({ length: layers }, (_, i) => wave(29.5, 8.5, petals, (i * 2 * Math.PI) / layers)).join("");

  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={`medal ${className}`}>
      <defs>
        <linearGradient id={`${id}m`} x1="15" y1="8" x2="85" y2="94" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--gold-light)" /><stop offset="0.45" stopColor="var(--gold)" /><stop offset="1" stopColor="var(--gold-dark)" />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="35" y1="30" x2="66" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--gold)" /><stop offset="1" stopColor="var(--gold-light)" />
        </linearGradient>
        <clipPath id={`${id}e`}><circle cx="50" cy="50" r="48" /></clipPath>
        <mask id={`${id}s`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <circle cx="50" cy="50" r="25" stroke="#fff" strokeWidth="50" pathLength="1" strokeDasharray={`${share} 1`} transform="rotate(-90 50 50)" className="medal-share" />
        </mask>
      </defs>
      {earned ? (
        <>
          <circle cx="50" cy="50" r="48" fill={`url(#${id}m)`} />
          <g stroke="var(--gold-ink)" strokeWidth="0.6" opacity="0.55">
            <path d={TICKS} /><circle cx="50" cy="50" r="39" /><path d={engraving} className="medal-engraving" />
          </g>
          <circle cx="50" cy="50" r="20.5" fill={`url(#${id}c)`} stroke="var(--gold-ink)" strokeOpacity="0.5" strokeWidth="0.8" />
          <g clipPath={`url(#${id}e)`}><path d="M-46 -10h16l30 120h-16z" fill="#fff" opacity="0.38" className="medal-shine" /></g>
        </>
      ) : (
        <>
          <g stroke="var(--border-primary)" strokeWidth="0.8"><circle cx="50" cy="50" r="48" /><path d={TICKS} /><path d={engraving} className="medal-engraving" /></g>
          {share > 0 && <g stroke="var(--gold)" strokeWidth="0.95" mask={`url(#${id}s)`}><circle cx="50" cy="50" r="48" /><path d={TICKS} /><path d={engraving} className="medal-engraving" /></g>}
          <circle cx="50" cy="50" r="20.5" fill="var(--bg-primary)" stroke="var(--border-primary)" strokeWidth="0.8" />
        </>
      )}
      <g textAnchor="middle" fontWeight="700" fill={earned ? "var(--gold-ink)" : "var(--text-primary)"}>
        <text x="50" y={small ? 53 : 56} fontSize="17">{text}</text>
        {small && <text x="50" y="62.5" fontSize="7.4" fontWeight="600" fill={earned ? undefined : "var(--text-secondary)"}>{small}</text>}
      </g>
    </svg>
  );
}

export default memo(Medal); // The curves have hundreds of points, and the dial draws again with every day
