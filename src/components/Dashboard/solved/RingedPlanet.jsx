import { useContext } from "react";
import { ThemeContext } from "../../../context/ThemeContext";
import { along, partOf, seen } from "../../../utils/solved";
import Lit from "./Lit";
import { Beside, Subjects } from "./Parts";

const VIEW = [-212, -108, 424, 216];
// The middle of each ring, which is 20 wide, and the pieces of it that the planet does not hide
const RINGS = { easy: [140, [[0, 0.64], [0.86, 1]]], medium: [167, [[0, 0.67], [0.83, 1]]], hard: [194, [[0, 0.69], [0.81, 1]]] };
const circle = (r) => `M${-r} 0A${r} ${r} 0 0 0 ${r} 0A${r} ${r} 0 0 0 ${-r} 0Z`;

/** Saturday, the day of Saturn: a planet with three rings, one for each level. They light up from the left, in front of the planet first. */
export default function RingedPlanet({ levels, subjects, grown, toneOf, mine, ...rest }) {
  const { theme } = useContext(ThemeContext);
  const hole = (
    <g transform="rotate(-14) scale(1 0.342)" fill="none" strokeWidth="25">
      {levels.map((l) => {
        const [r, parts] = RINGS[l.id];
        return <path key={l.id} d={circle(r)} {...partOf(along(parts, seen(l.share) * grown))} stroke={toneOf(l.id)} className="transition-[stroke]" />;
      })}
    </g>
  );
  return (
    <>
      <Beside levels={levels} {...rest}><Lit view={VIEW} dull={theme === "light" ? "saturn-pale" : "saturn"} layers={[{ src: "saturn-lit", hole }]} /></Beside>
      <Subjects subjects={subjects} mine={mine} />
    </>
  );
}
