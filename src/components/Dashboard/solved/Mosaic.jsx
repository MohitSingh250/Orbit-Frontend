import Lit from "./Lit";
import tiles from "./mosaic.json";
import { Beside, Subjects } from "./Parts";

const VIEW = [-106, -106, 212, 212];

/** Thursday, the day of Jupiter, the largest planet: it is covered with tiles, and each of them stands for a few problems. The solved ones shine. */
export default function Mosaic({ levels, subjects, grown, toneOf, mine, ...rest }) {
  const hole = (
    <g transform="scale(0.1)">
      {levels.map((l) => {
        const own = tiles[l.id]; // around the pole, in the order in which they light up
        const count = l.solved ? Math.max(1, Math.round(own.length * l.share)) : 0;
        return <path key={l.id} d={own.slice(0, Math.ceil(count * grown)).join("")} fill={toneOf(l.id)} className="transition-[fill]" />;
      })}
    </g>
  );
  return (
    <>
      <Beside levels={levels} {...rest}><div className="max-w-[250px] mx-auto"><Lit view={VIEW} dull="mosaic" layers={[{ src: "mosaic-lit", hole }]} /></div></Beside>
      <Subjects subjects={subjects} mine={mine} />
    </>
  );
}
