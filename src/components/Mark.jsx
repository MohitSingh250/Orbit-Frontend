import { useId } from "react";

const BAND = "M100 49A50 17 0 0 1 0 49 50 6.5 0 0 0 100 49Z";
const HALO = "M50 11a35 35 0 1 1 0 70 35 35 0 0 1 0-70Zm2.4 13a25 25 0 1 0 0 50 25 25 0 0 0 0-50Z";
// In front of the hole along the band, and behind it over the top: the hole bends the light of everything behind it.
const FLIGHT = "M0 49A50 12 0 0 0 100 49C94 5 6 5 0 49Z";

/**
 * The logo of Orbit: a black hole with a ring of fire and a band of light bent around it.
 * A planet flies round it once at the start, again when a parent `.group` is pointed at, and all the time with `loop`.
 */
export default function Mark({ height = 28, loop = false, className = "" }) {
  const id = useId();
  return (
    <svg viewBox="0 8 100 76" height={height} width={(height * 100) / 76} fill="none" aria-hidden="true" className={`mark shrink-0 overflow-visible ${loop ? "mark-loop" : ""} ${className}`}>
      <defs>
        <linearGradient id={`${id}halo`} x1=".05" y1=".1" x2=".95" y2=".8"><stop className="mark-hot" /><stop offset=".38" stopColor="#FF8F3F" /><stop offset="1" stopColor="#B92F08" /></linearGradient>
        <linearGradient id={`${id}band`}><stop className="mark-hot" /><stop offset=".45" stopColor="#FF8F3F" /><stop offset="1" stopColor="#E4560F" /></linearGradient>
        <mask id={`${id}gap`}><path fill="#fff" d="M-20-20h140v140H-20z" /><path d={BAND} fill="#000" stroke="#000" strokeWidth="5.5" strokeLinejoin="round" /></mask>
      </defs>
      <g transform="rotate(-22 50 50)">
        <g mask={`url(#${id}gap)`}><circle cx="52.4" cy="49" r="26.5" fill="#000" /><path fillRule="evenodd" d={HALO} fill={`url(#${id}halo)`} /></g>
        <path d={BAND} fill={`url(#${id}band)`} />
        <path d={FLIGHT} pathLength="100" className="mark-tail" />
        <path d={FLIGHT} pathLength="100" className="mark-planet" />
      </g>
    </svg>
  );
}
