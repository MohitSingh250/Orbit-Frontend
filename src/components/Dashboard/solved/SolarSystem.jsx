import { Link } from "react-router-dom";
import { planet, seen } from "../../../utils/solved";
import Globe from "./Globe";
import { Levels, Subjects, Total } from "./Parts";

const [WIDTH, HEIGHT, MIDDLE] = [696, 262, 128]; // MIDDLE is how far down the sun stands
const [FLAT, TURN] = [0.3, -5]; // how much the orbits are flattened, and how far they are turned
const SUN = 104;
// The planet stands at the angle `end` and covers `under` degrees of its orbit; what is solved lies behind it. `size` is its height;
// its name stands at `label`, from its middle.
const ORBITS = {
  easy: { rx: 150, end: 158, under: 21, size: 52, label: ["right", -30, 0] },
  medium: { rx: 238, end: 318, under: 11, size: 62, label: ["left", 42, 3] },
  hard: { rx: 306, end: 176, under: 22, size: 74, label: ["middle", 0, 56] },
};
const ALIGN = { left: "translate(0, -50%)", middle: "translate(-50%, -50%)", right: "translate(-100%, -50%)" };
const rad = (degrees) => (degrees * Math.PI) / 180;
const flat = (rx, degrees) => [rx * Math.cos(rad(degrees)), rx * FLAT * Math.sin(rad(degrees))];
const turned = ([x, y]) => [x * Math.cos(rad(TURN)) - y * Math.sin(rad(TURN)), x * Math.sin(rad(TURN)) + y * Math.cos(rad(TURN))];
const arc = (rx, from, to) => `M${Array.from({ length: 50 }, (_, i) => flat(rx, from + ((to - from) * i) / 49).map((v) => v.toFixed(1)).join(" ")).join("L")}`;
const place = (x, y) => ({ left: `${((x + WIDTH / 2) / WIDTH) * 100}%`, top: `${((y + MIDDLE) / HEIGHT) * 100}%` });

/** Sunday, the day of the sun: the levels are planets on their way around it. The bright part of an orbit is solved. */
export default function SolarSystem({ total, levels, subjects, accuracy, grown, focus, pointAt, mine }) {
  const faded = (id) => `transition-opacity ${focus && focus !== id ? "opacity-30" : ""}`;
  // An orbit is drawn in two halves, so that the sun stands between them.
  const half = (front) => (
    <svg viewBox={`${-WIDTH / 2} ${-MIDDLE} ${WIDTH} ${HEIGHT}`} fill="none" aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible">
      <g transform={`rotate(${TURN})`}>
        <clipPath id={front ? "orbit-front" : "orbit-back"}><rect x="-400" y={front ? 0 : -300} width="800" height="300" /></clipPath>
        <g clipPath={`url(#${front ? "orbit-front" : "orbit-back"})`}>
          {levels.map((l) => {
            const { rx, end, under } = ORBITS[l.id];
            const share = seen(l.share, 0.02) * grown;
            return (
              <g key={l.id} stroke={`var(--color-${l.id})`} className={faded(l.id)}>
                <ellipse rx={rx} ry={rx * FLAT} strokeWidth="1.2" opacity="0.32" />
                {share > 0 && <path d={arc(rx, end - under - share * (360 - under), end)} strokeWidth="4" strokeLinecap="round" />}
              </g>
            );
          })}
        </g>
      </g>
    </svg>
  );
  return (
    <>
      <div className="relative">
        <Total total={total} levels={levels} accuracy={accuracy} className="@lg:!flex [&>:last-child]:!mt-0 [&>:last-child]:!text-right @max-[740px]:mb-4 @max-[740px]:relative @max-[740px]:z-10 @min-[740px]:!items-start @min-[740px]:absolute @min-[740px]:inset-x-0 @min-[740px]:top-0" />
        <div className="relative @lg:-mt-9 @min-[740px]:mt-0" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
          <span aria-hidden="true" className="sun-shine" style={{ ...place(0, 0), width: `${(236 / WIDTH) * 100}%` }} />
          {half(false)}
          <img src={planet("sun")} alt="" className="absolute -translate-1/2" style={{ ...place(0, 0), width: `${(SUN / WIDTH) * 100}%` }} />
          {half(true)}
          {levels.map((l) => {
            const { rx, end, size } = ORBITS[l.id];
            const at = flat(rx, end);
            const wide = size * (l.id === "hard" ? 175 / 112 : 1);
            return <div key={l.id} className={`absolute -translate-1/2 ${faded(l.id)}`} style={{ ...place(...turned(at)), width: `${(wide / WIDTH) * 100}%` }}><Globe level={l.id} lit={0.6} sun={(Math.atan2(-at[1] / FLAT, -at[0]) * 180) / Math.PI} /></div>;
          })}
          {levels.map((l) => {
            const { rx, end, label: [side, dx, dy] } = ORBITS[l.id];
            const [x, y] = turned(flat(rx, end));
            return (
              <Link key={l.id} to={`/problems?difficulty=${l.id}`} {...pointAt(l.id)} className={`absolute @max-[740px]:hidden px-1 rounded-md bg-surface text-[13.5px] leading-snug whitespace-nowrap ${faded(l.id)}`} style={{ ...place(x + dx, y + dy), transform: ALIGN[side], textAlign: side === "middle" ? "center" : side }}>
                <span className="block font-semibold">{l.name}</span><span className="text-muted"><b className="font-semibold text-ink">{l.solved}</b> of {l.all}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <Levels levels={levels} pointAt={pointAt} className="mt-5 grid grid-cols-3 gap-3 @min-[740px]:hidden" />
      <Subjects subjects={subjects} mine={mine} />
    </>
  );
}
