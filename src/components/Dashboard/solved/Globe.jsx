import { useId } from "react";
import { planet } from "../../../utils/solved";

const [ROUND, RINGED] = [112, 175]; // half the width of the drawing without and with a ring

/** The planet of one level with its day and its night. `lit` is the part of it in the sunlight, from 0 to 1, and `sun` the angle it comes from. */
export default function Globe({ level, lit, sun = -28 }) {
  const id = useId().replace(/\W/g, "");
  const ringed = level === "hard";
  const half = ringed ? RINGED : ROUND;
  const color = { stopColor: `var(--color-${level})` };
  return (
    <svg viewBox={`${-half} ${-ROUND} ${half * 2} ${ROUND * 2}`} aria-hidden="true" className="block w-full overflow-visible">
      <defs>
        <clipPath id={`${id}ball`}><circle r="99.5" /></clipPath>
        <filter id={`${id}soft`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
        <radialGradient id={`${id}air`}><stop offset="0.8" style={color} stopOpacity="0.34" /><stop offset="1" style={color} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}side`}><stop offset="0.45" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
        <mask id={`${id}day`} maskUnits="userSpaceOnUse" x="-130" y="-130" width="260" height="260"><rect x="-130" y="-130" width="260" height="260" fill={`url(#${id}side)`} transform={`rotate(${sun})`} /></mask>
      </defs>
      {lit > 0 && <circle r="122" fill={`url(#${id}air)`} mask={`url(#${id}day)`} />}
      <image href={planet(`day-${level}`)} x="-103" y="-103" width="206" height="206" />
      <g clipPath={`url(#${id}ball)`}>
        <path d={`M0-130A130 130 0 0 0 0 130V100A${Math.abs(1 - 2 * lit) * 100} 100 0 0 ${lit < 0.5 ? 0 : 1} 0-100Z`} transform={`rotate(${sun})`} filter={`url(#${id}soft)`} fill="#0d0c0c" opacity="0.88" />
      </g>
      {ringed && <image href={planet("ring")} x="-175" y="-175" width="350" height="350" />}
    </svg>
  );
}
