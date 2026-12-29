import { useRef } from "react";
import useFrame from "../../hooks/useFrame";
import { LEVELS, levelOf } from "../../utils/rating";

// A higher level has more orbits and moons. The last one looks like the sign of Orbit.
const ORBITS = [[], [-24], [-24], [30, 150], [30, 150], [0, 60, 120]];
const MOONS = [0, 0, 1, 1, 2, 3];
const [WIDE, FLAT] = [21, 8];
const spot = (turn) => `translate(${(WIDE * Math.cos(turn)).toFixed(2)} ${(FLAT * Math.sin(turn)).toFixed(2)})`;
const START = [-0.6, 2.2, 4.4];

function Drawing({ level, size, moons, className }) {
  const place = LEVELS.indexOf(level);
  const small = size < 32; // Beside a name there is only room for the orbits
  const line = small ? 2.6 : size > 40 ? 1.6 : 2;
  return (
    <svg width={size} height={size} viewBox="-24 -24 48 48" fill="none" style={{ color: level.color }} className={`shrink-0 overflow-visible ${className}`} aria-hidden="true">
      {ORBITS[place].map((angle, i) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <ellipse rx={WIDE} ry={FLAT} stroke="currentColor" strokeWidth={line} opacity="0.55" />
          {!small && i < MOONS[place] && <circle ref={moons && ((el) => { moons.current[i] = el; })} r={size > 40 ? 3 : 3.6} fill="currentColor" stroke="var(--bg-secondary)" strokeWidth={line * 0.8} transform={spot(START[i])} />}
        </g>
      ))}
      <circle r={small ? 9 : 8} fill="currentColor" stroke="var(--bg-secondary)" strokeWidth={line} />
    </svg>
  );
}

function Alive(props) {
  const box = useRef(null);
  const moons = useRef([]);
  useFrame(box, ({ time, still }) => {
    if (!still) moons.current.forEach((moon, i) => moon?.setAttribute("transform", spot(START[i] + time * (0.7 - i * 0.12))));
  });
  return <span ref={box} className="inline-flex shrink-0"><Drawing {...props} moons={moons} /></span>;
}

/** The sign of a rating level. Large ones have moons that move. The name of the level should stand beside it, or in `title`. */
export default function LevelMark({ rating, level = levelOf(rating), size = 18, title, className = "" }) {
  const drawing = size > 40 ? <Alive level={level} size={size} className={className} /> : <Drawing level={level} size={size} className={className} />;
  return title ? <span role="img" aria-label={level.name} title={`${level.name}, ${level.from ? `from ${level.from}` : "below 1200"}`} className="inline-flex shrink-0">{drawing}</span> : drawing;
}
