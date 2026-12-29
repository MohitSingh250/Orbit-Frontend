import { useId } from "react";
import { planet, seen } from "../../../utils/solved";
import { Beside, Subjects } from "./Parts";

const [WIDTH, HEIGHT, GAP] = [440, 226, 62];
const [HEAD, TAIL] = [48, 356]; // the size of a rock, and how long a tail is when everything is solved
const START = { easy: 44, medium: 26, hard: 52 };

/** Wednesday, the day of Mercury, the fastest planet: three comets. The more is solved, the longer is the tail. */
export default function Comets({ levels, subjects, grown, focus, mine, ...rest }) {
  const id = useId().replace(/\W/g, "");
  return (
    <>
      <Beside levels={levels} {...rest}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" aria-hidden="true" className="block w-full overflow-visible">
          <defs><linearGradient id={`${id}fade`}><stop offset="0.5" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
          <g transform={`rotate(-7 ${WIDTH / 2} ${HEIGHT / 2})`}>
            {levels.map((l, i) => {
              const [x, y] = [START[l.id], HEIGHT / 2 + (i - 1) * GAP];
              const share = seen(l.share, 0.03) * grown;
              const reach = HEAD / 2 + share * TAIL * (1.25 - 0.2 * share); // it fades from the middle on, so it is a little longer than its share
              return (
                <g key={l.id} className={`transition-opacity ${focus && focus !== l.id ? "opacity-30" : ""}`}>
                  <path d={`M${x} ${y}h${TAIL}`} stroke={`var(--color-${l.id})`} strokeWidth="1.2" strokeDasharray="1 6" strokeLinecap="round" opacity="0.6" />
                  <mask id={`${id}${l.id}`} maskUnits="userSpaceOnUse" x={x} y={y - 40} width={reach} height="80"><rect x={x} y={y - 40} width={reach} height="80" fill={`url(#${id}fade)`} /></mask>
                  {share > 0 && <image href={planet(`tail-${l.id}`)} x={x} y={y - 28} width={TAIL * 1.17} height="56" preserveAspectRatio="none" mask={`url(#${id}${l.id})`} />}
                  <image href={planet(`rock-${l.id}`)} x={x - HEAD / 2} y={y - HEAD / 2} width={HEAD} height={HEAD} />
                </g>
              );
            })}
          </g>
        </svg>
      </Beside>
      <Subjects subjects={subjects} mine={mine} />
    </>
  );
}
