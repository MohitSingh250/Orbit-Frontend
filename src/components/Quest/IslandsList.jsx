import { Link } from "react-router-dom";
import { ArrowRight, Check, Star } from "lucide-react";
import { plural } from "../../utils/format";
import Count from "../ui/Count";
import Level from "../ui/Level";
import { isFinished, pointAt } from "./questLevels";

const STATE = { done: "done", open: "you are here", locked: "locked" };
const CHEST_STARS = 10; // What the server gives for one. A mystery stays one.

/** What stands at the end of a line: a tick, or what is waiting there. */
function End({ level }) {
  if (level.state === "done") return <Check size={16} strokeWidth={3} aria-hidden="true" className="text-(--quest)" />;
  if (level.gift) return <><Star size={13} aria-hidden="true" className="fill-current text-(--gold)" />{level.gift === "chest" && <> {CHEST_STARS}<span className="sr-only"> stars</span></>}</>;
  if (level.state === "open") return <b>{level.problems.filter(({ solved }) => solved).length} of {level.problems.length}</b>;
  return plural(level.problems.length, "problem");
}

/** A chest or a mystery. `reward` is the number of stars that came out just now. */
function Gift({ quest, level, reward, busy, onFinish, onFly }) {
  const next = quest.finished ? null : quest.levels[quest.here];
  const name = level.gift;
  const open = level.state === "open";
  const island = next && quest.sections.find(({ first }) => first === next.i);
  return (
    <>
      <div role="status" className="py-1 text-sm text-muted">
        {reward > 0 && <p aria-hidden="true" className="text-[22px] leading-tight font-bold text-ink">+<Count value={reward} from={0} /> stars</p>}
        {reward > 0 && <p className="sr-only">{reward} stars from the {name}.</p>}
        {open && <p>Every level before it is done. The {name} is yours.</p>}
        {!open && !quest.finished && <p>{reward > 0 ? `You have ${quest.stars} in this quest now.` : `You have opened this ${name}.`}</p>}
        {!open && quest.finished && <p>{reward > 0 ? `You have ${quest.stars} in this quest now, and every level is done.` : `You have opened this ${name}.`} Any level can be practised again.</p>}
      </div>
      {(open || (reward > 0 && next)) && (
        // One button for both steps keeps the focus. The second half of a double click does nothing.
        <button type="button" onClick={(e) => (open ? onFinish(level) : e.detail < 2 && onFly())} aria-disabled={busy || undefined} className="btn btn-primary mt-2">
          {open ? `Open the ${name}` : <>Fly to {island ? island.title : `level ${next.i + 1}`} <ArrowRight size={16} /></>}
        </button>
      )}
    </>
  );
}

/** The problems of a level, and the way into them. */
function Problems({ quest, level, busy, linkTo, guard, onFinish }) {
  const { problems, state } = level;
  const next = problems.find(({ solved }) => !solved) || problems[0];
  const solved = problems.filter((problem) => problem.solved).length;
  const locked = state === "locked";
  if (state === "open" && solved === problems.length) {
    // The last open problem was taken out of the level.
    return (
      <>
        <p className="py-1 text-sm text-muted">{problems.length ? "You have solved every problem here." : "This level has no problems yet."}</p>
        <button type="button" onClick={() => onFinish(level)} aria-disabled={busy || undefined} className="btn btn-primary mt-2">Go on <ArrowRight size={16} /></button>
      </>
    );
  }
  if (!problems.length) return <p className="py-1 text-sm text-muted">This level has no problems yet.</p>;
  return (
    <>
      <ol>
        {problems.map((problem, i) => {
          const mark = problem.solved ? "done" : state === "open" && problem === next ? "open" : "ready";
          const row = (
            <>
              <span data-state={mark} className="qs-dot">{problem.solved ? <Check size={12} strokeWidth={3.4} aria-label="Solved" /> : i + 1}</span>
              <span className="min-w-0 flex-1 break-words text-pretty">{problem.title}</span>
              <Level problem={problem} className="!text-xs shrink-0" />
            </>
          );
          return <li key={problem._id}>{locked ? <span className="qs-problem text-muted">{row}</span> : <Link to={linkTo(level, problem)} onClick={guard} className="qs-problem qs-problem-link">{row}</Link>}</li>;
        })}
      </ol>
      {!locked && (
        <div data-long={problems.length > 6 || undefined} className="qs-go">
          <Link to={linkTo(level, next)} onClick={guard} className="btn btn-primary">{state === "done" ? "Practise again" : solved ? "Continue" : "Start"} <ArrowRight size={16} /></Link>
          {quest.done === 0 && <span className="text-[13px] leading-snug text-muted text-balance">Solve {problems.length === 1 ? "it" : `all ${problems.length}`} to open the next level.</span>}
        </div>
      )}
    </>
  );
}

/** Below a level that is not open yet. */
function Locked({ quest, level, onBack }) {
  const open = quest.levels[quest.here];
  const left = level.i - quest.here;
  return (
    <p className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] text-muted">
      <span>{left === 1 ? `Opens after ${open.gift ? `the ${open.gift}` : open.title}` : `Opens after ${left} more levels`}</span>
      <button type="button" onClick={onBack} className="link py-1">Back to level {open.i + 1}</button>
    </p>
  );
}

/**
 * The quest as a page of contents: its parts, the levels of the part that is near, and what is inside the level that is open.
 * `linkTo(level, problem)` is the address of a problem, and `guard` stops a click of somebody who is not signed in.
 */
export default function IslandsList({ quest, focus, at, near, reward, busy, linkTo, guard, onNear, onChoose, onVisit, onFinish, onFly, onBack }) {
  return (
    <div className="qs-contents">
      {quest.sections.map((section, s) => (
        <section key={section.id} data-open={s === focus || undefined}>
          <h2>
            <button type="button" onClick={() => onVisit(s)} aria-expanded={s === focus} className="qs-line qs-part">
              <span>{section.title}</span><i />
              <span className="qs-end">{isFinished(section) ? <span className="text-success">Finished</span> : `${section.done} of ${section.levels.length}`}</span>
            </button>
          </h2>
          {s === focus && (
            <ol className="qs-levels">
              {section.levels.map((level) => (
                <li key={level.id} data-state={level.state}>
                  <button type="button" id={`quest-level-${level.i}`} onClick={() => onChoose(level.i)} aria-expanded={level.i === at} data-near={near === level.i || undefined} className="qs-line" {...pointAt(level.i, onNear)}>
                    <span className="qs-number">{level.i + 1}</span>
                    <span className="min-w-0 break-words text-pretty">{level.title}</span><i />
                    <span className="sr-only">{STATE[level.state]}</span>
                    <span className="qs-end"><End level={level} /></span>
                  </button>
                  {level.i === at && (
                    <div key={level.i} className="qs-inside">
                      {!level.gift && <Problems quest={quest} level={level} busy={busy} linkTo={linkTo} guard={guard} onFinish={onFinish} />}
                      {level.gift && level.state !== "locked" && <Gift quest={quest} level={level} reward={reward} busy={busy} onFinish={onFinish} onFly={onFly} />}
                      {level.state === "locked" && <Locked quest={quest} level={level} onBack={onBack} />}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
