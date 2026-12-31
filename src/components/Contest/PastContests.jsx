import { Link } from "react-router-dom";
import { ChevronDown, RotateCcw } from "lucide-react";
import { FORMATS, contestColor, contestFacts, minus, percentileOf } from "../../utils/contest";
import { plural } from "../../utils/format";
import Change from "../Rating/Change";
import DayTile from "./DayTile";
import RankMark from "./RankMark";

const cell = "text-right whitespace-nowrap";
const Quiet = ({ children }) => <span className="text-faint">{children}</span>;

/** What the student can do with a finished contest: look at the result, or sit the paper alone. */
function Actions({ contest, done }) {
  const page = `/contest/${contest._id}`;
  if (!contest.questionCount) return <span className="text-[13px] text-faint">No paper</span>;
  if (!contest.resultsAt) return <Link to={page} className="btn btn-sm btn-secondary">Results soon</Link>;
  const again = done || contest.virtual;
  return (
    <span className="flex items-center justify-end gap-1.5">
      {again && <Link to={`${page}/arena?mode=virtual`} title="Take it again as a virtual contest" aria-label={`Take ${contest.title} again`} className="icon-btn !w-8 !h-8 max-sm:!hidden"><RotateCcw size={15} /></Link>}
      <Link to={done ? `${page}/result` : again ? page : `${page}/arena?mode=virtual`} className="btn btn-sm btn-secondary sm:min-w-[96px]">{done ? "Result" : again ? "My papers" : "Take it now"}</Link>
    </span>
  );
}

function Row({ contest }) {
  const { me, field, virtual } = contest;
  const done = Boolean(me?.rank && me.score !== undefined);
  const most = field?.maxScore && Math.round(field.maxScore);
  const crowd = field?.participants >= 5;
  const marks = done ? me.score : virtual?.best;
  return (
    <tr>
      <td className="w-full max-w-0">
        <span className="flex items-center gap-3.5">
          <DayTile date={contest.startTime} color={contestColor(contest)} />
          <span className="min-w-0">
            <Link to={`/contest/${contest._id}`} className="line-clamp-2 text-balance font-semibold leading-snug hover:text-brand-text transition-colors">{contest.title}</Link>
            <span className="block truncate text-[13px] text-faint">{[FORMATS[contest.format]?.label, ...contestFacts({ ...contest, participantCount: 0 })].filter(Boolean).join(", ")}</span>
            {marks !== undefined && (
              <span className="mt-0.5 block text-[13px] sm:hidden">
                <b className="font-semibold">{plural(marks, "mark").replace("-", "−")}</b>, <span className="text-muted">{done ? [Number.isFinite(me.percentile) && `${percentileOf(me.percentile, field?.participants)}%ile`, `rank ${me.rank}`].filter(Boolean)[0] : "virtual"}</span>
              </span>
            )}
          </span>
        </span>
      </td>
      <td className={`${cell} max-desk:hidden`}>{crowd ? field.participants.toLocaleString("en-IN") : <Quiet>–</Quiet>}</td>
      <td className={`${cell} max-desk:hidden`}>{crowd ? <>{minus(Math.round(field.average))}<Quiet> / {minus(field.best)}</Quiet></> : <Quiet>–</Quiet>}</td>
      <td className={`${cell} max-md:hidden`}>{done ? <RankMark rank={me.rank} /> : <Quiet>–</Quiet>}</td>
      <td className={`${cell} max-sm:hidden`}>
        {marks === undefined ? <Quiet>–</Quiet> : <><b className="font-semibold">{minus(marks)}</b>{most && <Quiet>/{most}</Quiet>}</>}
        {!done && virtual && <span className="block text-[12px] text-faint">virtual</span>}
      </td>
      <td className={`${cell} max-md:hidden`}>{done && Number.isFinite(me.percentile) ? percentileOf(me.percentile, field?.participants) : <Quiet>–</Quiet>}</td>
      <td className={`${cell} max-md:hidden font-medium`}>{done && Number.isFinite(me.ratingChange) ? <Change value={me.ratingChange} /> : <Quiet>–</Quiet>}</td>
      <td className={cell}><Actions contest={contest} done={done} /></td>
    </tr>
  );
}

function Rows({ contests, head = true }) {
  return (
    <table className="table contest-table">
      <thead className={head ? "max-sm:sr-only" : "sr-only"}>
        <tr>
          <th>Contest</th><th className={`${cell} max-desk:hidden`}>Students</th><th className={`${cell} max-desk:hidden`}>Average / best</th>
          <th className={`${cell} max-md:hidden`}>My rank</th><th className={`${cell} max-sm:hidden`}>My marks</th><th className={`${cell} max-md:hidden`}>Percentile</th><th className={`${cell} max-md:hidden`}>Rating</th><th><span className="sr-only">Open</span></th>
        </tr>
      </thead>
      <tbody>{contests.map((contest) => <Row key={contest._id} contest={contest} />)}</tbody>
    </table>
  );
}

/** The finished contests as a table: what the field did, and what this student did. Contests without a paper are folded away. */
export default function PastContests({ contests }) {
  const withPaper = contests.filter((contest) => contest.questionCount);
  const without = contests.filter((contest) => !contest.questionCount);
  if (withPaper.length === 0 || without.length === 0) return <Rows contests={contests} />;
  return (
    <>
      <Rows contests={withPaper} />
      <details className="group border-t border-line-soft">
        <summary className="flex items-center gap-2 min-h-[52px] px-4 sm:px-5 text-sm text-muted hover:text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden transition-colors">
          {plural(without.length, "contest")} without questions <ChevronDown size={16} className="ml-auto text-faint transition-transform group-open:rotate-180" />
        </summary>
        <div className="animate-fade border-t border-line-soft"><Rows contests={without} head={false} /></div>
      </details>
    </>
  );
}
