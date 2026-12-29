import { memo, useId } from "react";
import { LEVELS } from "../../utils/rating";
import "./medal.css";

const TAU = Math.PI * 2;
const at = (radius, degrees, [x, y] = [50, 50]) => [x + radius * Math.sin((degrees / 360) * TAU), y - radius * Math.cos((degrees / 360) * TAU)];
const text = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
const CORNERS = [0, 60, 120, 180, 240, 300];

/** A hexagon with a corner at the top and round corners. */
const hexagon = (radius, round) =>
  `${CORNERS.map((angle, i) => {
    const corner = at(radius, angle);
    const toward = (other) => {
      const [x, y] = at(radius, other);
      return [corner[0] + ((x - corner[0]) * round) / radius, corner[1] + ((y - corner[1]) * round) / radius];
    };
    return `${i ? "L" : "M"}${text(toward(angle - 60))}Q${text(corner)} ${text(toward(angle + 60))}`;
  }).join("")}Z`;
const [OUTER, EDGE, INNER] = [hexagon(48, 9), hexagon(42.6, 7.4), hexagon(40.4, 7)];
// The six sides of the rim. Light comes from the upper left, so every side has another brightness: [side, class].
const SIDES = CORNERS.map((angle) => `M${text(at(50, angle))}L${text(at(50, angle + 60))}L${text(at(40, angle + 60))}L${text(at(40, angle))}Z`);
const LIGHT = ["b", "c", "d", "d", "b", "a"];
const NUMERALS = ["I", "II", "III", "IV", "V", "VI"];

const Line = (props) => <path stroke="var(--rim-b)" strokeWidth="2.2" strokeLinecap="round" fill="none" {...props} />;
const STARS = [[27, 38], [70, 33], [77, 49], [22, 55], [61, 26]];
const Stars = ({ count = 5 }) => STARS.slice(0, count).map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 2 ? 0.8 : 1.2} fill="var(--rim-a)" opacity="0.75" />);
const ORBIT = { rx: 29, ry: 10.5 };
const Orbit = ({ turn, moon, slow }) => (
  <g transform={`rotate(${turn} 50 56)`}>
    <ellipse cx="50" cy="56" {...ORBIT} stroke="var(--rim-b)" strokeWidth="2" fill="none" />
    {moon !== undefined && (
      <g className="medal-moon" style={{ "--slow": `${slow}s`, "--start": moon }}><circle r="3.4" fill="var(--tint-a)" stroke="var(--enamel)" strokeWidth="1.4" /></g>
    )}
  </g>
);

/** What is engraved: from a first planet over the horizon to a whole system. `u` is the start of the ids of the colours. */
const ART = [
  (u) => <><Stars /><circle cx="50" cy="102" r="42" fill={`url(#${u}t)`} /><circle cx="50" cy="102" r="42" stroke="var(--rim-b)" strokeWidth="2.2" fill="none" /><Line d="M26 77Q50 63 74 77" opacity="0.35" strokeWidth="1.4" /></>,
  (u) => <><Stars count={3} /><circle cx="60" cy="68" r="23" fill={`url(#${u}t)`} /><circle cx="60" cy="68" r="23" stroke="var(--rim-b)" strokeWidth="2.2" fill="none" /><circle cx="33" cy="57" r="13" fill="var(--tint-a)" fillOpacity="0.35" stroke="var(--rim-b)" strokeWidth="2.2" /></>,
  (u) => <><Stars /><path d="M20 65A31 9 -18 0 1 79 46" stroke="var(--rim-b)" strokeWidth="2.6" fill="none" /><circle cx="50" cy="56" r="18.5" fill={`url(#${u}t)`} stroke="var(--rim-b)" strokeWidth="2.2" /><path d="M36 51.5Q50 47 64.5 45.5M33.5 61Q50 58 67 53" stroke="var(--tint-c)" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" /><path d="M20 65A31 9 -18 0 0 79 46" stroke="var(--rim-a)" strokeWidth="3.2" fill="none" strokeLinecap="round" /></>,
  (u) => <><Orbit turn={-32} moon={0.12} slow={9} /><Orbit turn={32} moon={0.62} slow={12} /><circle cx="50" cy="56" r="12" fill={`url(#${u}t)`} stroke="var(--rim-b)" strokeWidth="2" /></>,
  (u) => <><g className="medal-rays">{Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 2 ? "M47.6 32.5L50 26.5L52.4 32.5Z" : "M46.4 33.5L50 21.5L53.6 33.5Z"} fill={i % 2 ? "var(--rim-b)" : `url(#${u}t)`} transform={`rotate(${i * 30} 50 55)`} />)}</g><circle cx="50" cy="55" r="19.5" fill="var(--enamel)" stroke="var(--rim-b)" strokeWidth="1.6" /><circle cx="50" cy="55" r="14.5" fill={`url(#${u}t)`} stroke="var(--rim-a)" strokeWidth="1.6" /><path d="M41 52a10 10 0 0 1 9 -7" stroke="var(--tint-a)" strokeWidth="2" strokeLinecap="round" fill="none" /></>,
  (u) => <><circle cx="50" cy="56" r="30" fill={`url(#${u}g)`} /><Orbit turn={90} moon={0.1} slow={7} /><Orbit turn={30} moon={0.45} slow={9} /><Orbit turn={-30} moon={0.8} slow={11} /><circle cx="50" cy="56" r="10.5" fill={`url(#${u}t)`} stroke="var(--rim-a)" strokeWidth="2" /></>,
];

/** The medal of a rating level: metal, dark enamel and a piece of the sky. One that is not `won` has lost its light. It needs a name beside it, or in `title`. */
function LevelMedal({ level, size = 80, won = true, title, className = "" }) {
  const id = useId().replace(/\W/g, "");
  const place = LEVELS.indexOf(level);
  return (
    <svg
      width={size} height={size} viewBox="0 0 100 100" fill="none" data-level={level.id} data-won={won || undefined}
      className={`level-medal shrink-0 ${className}`} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <defs>
        <clipPath id={`${id}o`}><path d={OUTER} /></clipPath>
        <clipPath id={`${id}i`}><path d={INNER} /></clipPath>
        <radialGradient id={`${id}e`} cx="0.5" cy="0.28" r="0.85"><stop stopColor="var(--enamel-light)" /><stop offset="1" stopColor="var(--enamel)" /></radialGradient>
        <linearGradient id={`${id}t`} x1="0.15" y1="0.05" x2="0.8" y2="1"><stop stopColor="var(--tint-a)" /><stop offset="0.5" stopColor="var(--tint-b)" /><stop offset="1" stopColor="var(--tint-c)" /></linearGradient>
        <radialGradient id={`${id}g`}><stop stopColor="var(--tint-b)" stopOpacity="0.75" /><stop offset="1" stopColor="var(--tint-b)" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}s`} x1="0" x2="1"><stop stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}o)`}>
        {SIDES.map((side, i) => <path key={side} d={side} fill={`var(--rim-${LIGHT[i]})`} stroke={`var(--rim-${LIGHT[i]})`} strokeWidth="0.4" />)}
        <path d={OUTER} stroke="var(--rim-a)" strokeWidth="1.4" opacity="0.7" />
      </g>
      <path d={EDGE} fill="var(--rim-d)" />
      <path d={INNER} fill={`url(#${id}e)`} />
      <g clipPath={`url(#${id}i)`}>
        {ART[place](id)}
        {size >= 56 && <text x="50" y={place === 5 ? 21 : 20.5} textAnchor="middle" fontSize="7.6" fontWeight="700" letterSpacing="0.8" fill="var(--rim-a)">{NUMERALS[place]}</text>}
        {won && <rect x="-45" y="-20" width="30" height="140" fill={`url(#${id}s)`} className="level-medal-shine" />}
      </g>
    </svg>
  );
}
export default memo(LevelMedal);
