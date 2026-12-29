import { partOf, seen } from "../../../utils/solved";
import { subjectName, subjectStyle } from "../../../utils/subjects";
import Bar from "../../ui/Bar";
import Lit from "./Lit";
import { Levels, Subjects, Total } from "./Parts";

const VIEW = [-104, -80, 208, 188];
const LAYERS = { easy: 44.75, medium: 65.25, hard: 85.75 }; // the middle of each layer, which is 17.5 wide
const circle = (r) => `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r} ${r} 0 0 1 0 ${-r}Z`;

/** Tuesday, the day of Mars: a planet cut in half. The easy level lies around its core, the hard one is its crust. */
export default function HalfPlanet({ total, levels, subjects, accuracy, grown, toneOf, pointAt, mine }) {
  const hole = (
    <g transform="rotate(-10) scale(1 0.719)" fill="none" strokeWidth="19.5">
      {levels.map((l) => <path key={l.id} d={circle(LAYERS[l.id])} {...partOf(seen(l.share) * grown)} stroke={toneOf(l.id)} className="transition-[stroke]" />)}
    </g>
  );
  return (
    <>
      <div className="grid grid-cols-1 items-center gap-x-9 gap-y-6 @lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="w-full max-w-[340px] mx-auto @max-lg:order-2"><Lit view={VIEW} dull="mars" layers={[{ src: "mars-lit", hole }]} /></div>
        <div className="@max-lg:contents">
          <Total total={total} levels={levels} accuracy={accuracy} className="@max-lg:order-1 @lg:!flex [&>:last-child]:!text-right" />
          <Levels levels={levels} pointAt={pointAt} className="@max-lg:order-3 @lg:mt-5 grid grid-cols-[repeat(3,auto)] justify-between gap-2" />
          {subjects.length > 0 && (
            <ul className="@max-lg:order-4 @lg:mt-5 pt-5 border-t border-line-soft space-y-3">
              {subjects.map(({ name, correct, attempts, share, percentile }) => {
                const { color, Icon } = subjectStyle(name);
                const more = `${correct} of ${attempts} right${percentile === undefined ? "" : `, ${percentile} percentile in contests`}`;
                return (
                  <li key={name} title={more} className="grid grid-cols-[104px_minmax(0,1fr)_40px] items-center gap-2 text-sm">
                    <span className="flex items-center gap-2.5 min-w-0 font-medium"><Icon size={16} style={{ color }} className="shrink-0" aria-hidden="true" /><span className="truncate">{subjectName(name)}</span></span>
                    <Bar value={share} color={color} label={more} className="!h-1" />
                    <b className="text-right font-semibold">{Math.round(share * 100)}%</b>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      {!subjects.length && <Subjects subjects={subjects} mine={mine} />}
    </>
  );
}
