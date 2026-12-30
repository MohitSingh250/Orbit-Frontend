import { Check } from "lucide-react";
import { coverPrint, lookOf, spinePrint } from "./look";

const ORBITS = [70, 84, 100, 118];
const Seal = ({ size }) => <i className="ls-seal"><Check size={size} strokeWidth={3.4} aria-hidden="true" /></i>;

/** The book itself: back, cover and the edge of its pages. The bookmark stands between the solved questions and the rest. */
export default function Solid({ id, name = "", by = "", progress = "", begun = false, done = false }) {
  const { planet, height } = lookOf(id);
  const picture = <img src={`/space/lists-${planet}.webp`} alt="" width="116" height="116" data-wide={planet === "ringed" || undefined} />;
  return (
    <span className="ls-solid">
      <span className="ls-paper" />
      {begun && <span className="ls-mark" />}
      <span className="ls-front">
        <svg viewBox="-108 -108 216 216" aria-hidden="true">{ORBITS.map((r) => <circle key={r} r={r} />)}</svg>
        <b style={{ fontSize: coverPrint(name) }}>{name}</b>
        {picture}
        <small>{by}</small>
        {done && <Seal size={15} />}
      </span>
      <span className="ls-spine">
        {picture}
        <b style={{ fontSize: spinePrint(name, height, done) }}><span>{name}</span></b>
        {done && <Seal size={14} />}
        <small>{progress}</small>
      </span>
    </span>
  );
}

/** It closes the row, when the books leave room for it. */
export const Moon = () => <span aria-hidden="true" className="ls-end"><span className="ls-moon"><img src="/space/lists-moon.webp" alt="" width="128" height="128" /></span></span>;
