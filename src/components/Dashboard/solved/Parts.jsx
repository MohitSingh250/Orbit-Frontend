import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { planet } from "../../../utils/solved";
import { subjectName, subjectStyle } from "../../../utils/subjects";
import Bar from "../../ui/Bar";
import Count from "../../ui/Count";
import Difficulty from "../../ui/Difficulty";

/** How many problems are solved in all: beside the picture on wide cards, above it on narrow ones. */
export function Total({ total, levels, accuracy, className = "" }) {
  const all = levels.reduce((sum, l) => sum + l.all, 0);
  return (
    <div className={`flex items-end justify-between gap-4 @md:block ${className}`}>
      <div>
        <h2 className="text-[15px]">Solved</h2>
        <p className="mt-2 text-[44px] @2xl:text-[52px] leading-none font-bold tracking-[-0.04em]"><Count value={total} from={0} /></p>
      </div>
      <div className="text-sm text-muted text-right @md:mt-2 @md:text-left">
        <p>of {all.toLocaleString("en-IN")} problems</p>
        {accuracy > 0 && <p className="mt-1"><b className="font-semibold text-ink">{Math.round(accuracy)}%</b> right</p>}
      </div>
    </div>
  );
}

/** The three levels in numbers. Each opens its problems, and pointing at one shows it alone in the picture. */
export function Levels({ levels, pointAt, className = "" }) {
  return (
    <ul className={className}>
      {levels.map((l) => (
        <li key={l.id}>
          <Link to={`/problems?difficulty=${l.id}`} {...pointAt(l.id)} className="block rounded-lg transition-opacity hover:opacity-80">
            <Difficulty level={l.id} />
            <span className="mt-0.5 block whitespace-nowrap text-[20px] leading-tight font-semibold tracking-[-0.02em]">{l.solved} <span className="text-[13px] font-normal tracking-normal text-faint">of {l.all}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The usual order of a card: the total, the picture, the levels. */
export function Beside({ total, levels, accuracy, pointAt, children }) {
  return (
    <div className="grid grid-cols-1 items-center gap-x-3 gap-y-5 @md:grid-cols-[106px_minmax(0,1fr)_92px] @xl:grid-cols-[118px_minmax(0,1fr)_112px] @2xl:grid-cols-[124px_minmax(0,1fr)_126px]">
      <Total total={total} levels={levels} accuracy={accuracy} />
      <div className="w-full max-w-[440px] mx-auto">{children}</div>
      <Levels levels={levels} pointAt={pointAt} className="grid grid-cols-3 gap-3 @md:grid-cols-1 @md:gap-3.5" />
    </div>
  );
}

const PLANETS = { physics: "physics", chemistry: "chemistry", maths: "maths", mathematics: "maths" };
const picture = (subject) => planet(PLANETS[subject.toLowerCase()] || "other");
const ROW = "mt-5 pt-5 border-t border-line-soft grid grid-cols-2 gap-x-4 gap-y-4 @md:grid-cols-[repeat(var(--few),minmax(0,1fr))] @2xl:grid-cols-[repeat(var(--count),minmax(0,1fr))] @2xl:gap-x-6";

/** Before the first answer: where to begin. */
function Begin() {
  return (
    <ul className="mt-5 pt-5 border-t border-line-soft grid grid-cols-1 gap-x-6 gap-y-3 @md:grid-cols-3">
      {["Physics", "Chemistry", "Maths"].map((name) => (
        <li key={name}>
          <Link to={`/problems?subject=${name}`} className="group flex items-center gap-3">
            <img src={picture(name)} alt="" width="44" height="44" />
            <span><span className="block text-sm font-medium">{name}</span><span className="flex items-center gap-1.5 text-[13px] text-muted transition-colors group-hover:text-ink">Start <ArrowRight size={14} aria-hidden="true" /></span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** How the student does in each subject, as small planets or with `bars`. */
export function Subjects({ subjects, mine, bars }) {
  if (!subjects.length) return mine ? <Begin /> : null;
  const count = Math.min(4, subjects.length);
  return (
    <ul className={ROW} style={{ "--count": count, "--few": count === 4 ? 2 : count }}>
      {subjects.map(({ name, correct, attempts, share, percentile }) => {
        const { color, Icon } = subjectStyle(name);
        const answers = `${correct} of ${attempts} right`;
        const percent = `${Math.round(share * 100)}%`;
        const compared = percentile === undefined ? undefined : "Compared with everybody in the last contests";
        if (bars) {
          return (
            <li key={name} className="min-w-0 text-[13px]">
              <p className="flex items-center gap-2 text-sm"><Icon size={16} style={{ color }} aria-hidden="true" className="@max-[270px]:hidden" /><span className="flex-1 truncate font-medium">{subjectName(name)}</span><b className="font-semibold" title={answers}>{percent}</b></p>
              <Bar value={share} color={color} label={answers} className="!h-1 my-2.5" />
              <p className="text-faint" title={compared}>{percentile === undefined ? answers : `${percentile} percentile`}</p>
            </li>
          );
        }
        return (
          <li key={name} className="min-w-0 flex items-center gap-2.5 @2xl:gap-3">
            <img src={picture(name)} alt="" width="46" height="46" className="shrink-0 w-9 h-9 @2xl:w-[46px] @2xl:h-[46px]" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{subjectName(name)}</p>
              <p className="text-[19px] leading-tight font-semibold tracking-[-0.02em]" title={answers}>{percent} <span className="text-[12.5px] font-normal tracking-normal text-faint">right</span></p>
              <p className="text-[12.5px] text-faint whitespace-nowrap" title={compared}>{percentile === undefined ? `${correct} of ${attempts}` : `${percentile} percentile`}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
