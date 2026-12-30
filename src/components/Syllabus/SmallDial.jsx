import { arcOf, pointAt } from "../../utils/dial";
import Needle from "./Needle";

const [LOW, HIGH] = [-120, 120];
const MARKS = Array.from({ length: 11 }, (_, i) => {
  const angle = LOW + i * 24;
  return `M${pointAt(40, angle)}L${pointAt(i % 5 ? 37 : 34, angle)}`;
}).join("");

/** A small speedometer for a share from 0 to 1. */
export default function SmallDial({ value, color, className = "" }) {
  const angle = LOW + Math.min(1, Math.max(0, value)) * (HIGH - LOW);
  return (
    <svg viewBox="-58 -58 116 92" aria-hidden="true" fill="none" className={`dial shrink-0 ${className}`}>
      <path d={arcOf(48, LOW, HIGH)} stroke="var(--bg-hover)" strokeWidth="6" strokeLinecap="round" />
      <path d={arcOf(48, LOW, HIGH)} pathLength="1" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${value} 2`} className="dial-share" opacity={value > 0 ? 1 : 0} />
      <path d={MARKS} stroke="var(--text-tertiary)" strokeWidth="1.3" />
      <Needle angle={angle} angles={[LOW, HIGH]} long={35} wide={3.4} color="var(--text-primary)" />
      <circle r="5.5" fill="var(--bg-hover)" stroke={color} strokeWidth="2" />
    </svg>
  );
}
