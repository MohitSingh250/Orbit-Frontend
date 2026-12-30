import { Fragment, useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftRight, Flag } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import EmptyState from "../../components/EmptyState";
import Compare from "../../components/Contest/Compare";
import Podium from "../../components/Contest/Podium";
import PlaceCard from "../../components/Contest/PlaceCard";
import RankMark from "../../components/Contest/RankMark";
import Change from "../../components/Rating/Change";
import LevelMark from "../../components/Rating/LevelMark";
import Page from "../../components/ui/Page";
import Pager from "../../components/ui/Pager";
import SearchBox from "../../components/ui/SearchBox";
import { PageSkeleton } from "../../components/ui/Skeleton";
import Tabs from "../../components/ui/Tabs";
import { AuthContext } from "../../context/AuthContext";
import { contestTime, minus, percentileOf } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { points } from "../../utils/rating";
import { subjectStyle } from "../../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const REFRESH_EVERY = 30000;

const clock = (ms) => {
  if (ms === null || ms === undefined) return "–";
  const total = Math.floor(ms / 1000);
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

const subjectMarks = (row, name) => (row.subjects[name] === undefined ? "–" : minus(row.subjects[name]));

function Row({ row, mine, subjects, finalized, inGroup, comparing, onCompare }) {
  const { user } = row;
  return (
    <tr className={mine ? "bg-brand/10 hover:!bg-brand/15" : ""}>
      <td className="w-[60px]"><RankMark rank={inGroup ? row.place : row.rank} /></td>
      <td className="max-w-0 w-full desk:max-w-none desk:w-auto">
        <Link to={`/profile/${user._id}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={user.avatar} alt="" className="max-sm:hidden w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-semibold desk:max-w-[240px]"><span className="truncate">{user.username}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span><LevelMark rating={user.rating} title /></span>
            {user.location && <span className="hidden desk:block text-[13px] text-faint truncate max-w-[200px]">{user.location}</span>}
            <span className="desk:hidden flex gap-2 sm:gap-2.5 text-[13px] text-muted">
              {subjects.map((name) => {
                const { Icon, color } = subjectStyle(name);
                return <span key={name} className="flex items-center gap-1"><Icon size={12} style={{ color }} aria-label={name} /> {subjectMarks(row, name)}</span>;
              })}
            </span>
          </span>
        </Link>
      </td>
      {inGroup && <td className="text-right text-muted">{row.rank}</td>}
      <td className="text-right font-semibold">{minus(row.score)}</td>
      {subjects.map((name) => <td key={name} className="hidden desk:table-cell text-right text-muted">{subjectMarks(row, name)}</td>)}
      <td className="hidden desk:table-cell text-right text-muted !normal-nums">{row.accuracy === null ? "–" : `${row.accuracy}%`}</td>
      <td className="hidden desk:table-cell text-right text-muted !normal-nums">{clock(row.timeTakenMs)}</td>
      {finalized && <td className="text-right font-semibold !normal-nums whitespace-nowrap">{row.ratingAfter !== null && <span className="max-sm:hidden mr-2 font-normal text-muted">{points(row.ratingAfter)}</span>}<Change value={row.ratingChange || 0} /></td>}
      {onCompare && <td className="w-10 !px-1 sm:!pr-3 text-right">{!mine && <button type="button" onClick={onCompare} aria-expanded={comparing} title="Compare with my paper" aria-label={`Compare my paper with ${user.username}`} className="icon-btn !w-8 !h-8"><ArrowLeftRight size={15} /></button>}</td>}
    </tr>
  );
}

/** The reader's own place, and who is next to beat. */
function MyPlace({ me, rows, participants, contestId, inGroup }) {
  const ahead = rows.filter((row) => row.score > me.score).at(-1);
  const share = !inGroup && percentileOf(me.percentile, participants);
  return (
    <PlaceCard
      rank={inGroup ? me.place : me.rank} of={participants}
      headline={<>{minus(me.score)} marks{share && `, ${share} percentile`}{me.ratingChange !== null && <>, rating <Change value={me.ratingChange} /></>}</>}
      text={ahead ? `${plural(ahead.score - me.score + 1, "more mark")} would have put you past ${ahead.user.username}.` : "Nobody has more marks."}
    >
      <Link to={`/contest/${contestId}/result`} className="btn btn-secondary btn-sm">See my result</Link>
    </PlaceCard>
  );
}

export default function ContestLeaderboard() {
  const { contestId } = useParams();
  const { user } = useContext(AuthContext);
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(""); // only the members of a study group
  const [compared, setCompared] = useState(null); // the student whose paper is shown next to the reader's

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(
    (isCurrent = () => true) =>
      api.get(`/leaderboards/${contestId}`, { params: { page, q: query || undefined, group: group || undefined } })
        .then(({ data }) => isCurrent() && (setBoard(data), setError(null)))
        .catch((err) => isCurrent() && setError(errorMessage(err, "Could not load the ranking"))),
    [contestId, page, query, group]
  );
  useEffect(() => {
    let current = true;
    load(() => current);
    return () => {
      current = false;
    };
  }, [load]);

  // Ranks can change until the ratings are final.
  const settled = board?.finalized;
  useEffect(() => {
    if (settled) return undefined;
    const timer = setInterval(load, REFRESH_EVERY);
    return () => clearInterval(timer);
  }, [settled, load]);

  if (error && !board) return <EmptyState title="No ranking to show" text={error}><Link to="/contests" className="btn btn-primary">All contests</Link></EmptyState>;
  if (!board) return <PageSkeleton />;

  const { contest, leaderboard, me, participants, finalized } = board;
  const subjects = SUBJECTS.filter((s) => leaderboard.some((r) => r.subjects[s] !== undefined));
  const pages = Math.ceil(board.total / 50);
  const mineShown = leaderboard.some((r) => r.user._id === user?._id);
  const podium = page === 1 && !query && leaderboard.length >= 3 && leaderboard.slice(0, 3).map((row) => ({ userId: row.user._id, avatar: row.user.avatar, name: row.user.username, rank: group ? row.place : row.rank, rating: plural(row.score, "mark") }));

  return (
    <Page
      back={[contest.title, `/contest/${contestId}`]} title="Ranking"
      description={!board.published ? `${participants} registered` : `${participants} ${group ? "of this group " : ""}took part. ${finalized ? "These results are final." : "Ranks can still change until ratings come out, two hours after the end."}`}
      actions={board.published && <SearchBox value={text} onChange={setText} label="Find a student" className="w-[calc(100vw-32px)] sm:w-64" />}
    >
      {!board.published ? (
        <div className="card">
          <EmptyState compact title="The ranking comes out after the contest" text={`It ends on ${contestTime(contest.endTime)}. Nobody sees scores before that, so they cannot be used to test answers.`} />
        </div>
      ) : (
        <>
          {board.groups?.length > 0 && (
            <Tabs
              tabs={[["", "Everybody"], ...board.groups.map((g) => [g._id, g.name])]} active={group} label="Who to show" className="tab-pills mb-4 w-fit max-w-full"
              onChange={(id) => { setGroup(id); setPage(1); }}
            />
          )}
          {podium && (
            <div className={`mb-4 grid grid-cols-1 gap-4 ${me ? "desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
              <section aria-label="The first three" className="card px-4 sm:px-8 pt-5 pb-4"><Podium users={podium} /></section>
              {me && <MyPlace me={me} rows={leaderboard} participants={participants} contestId={contestId} inGroup={Boolean(group)} />}
            </div>
          )}
          <div className="card overflow-hidden">
            <table className="table ranking-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  {group && <th className="text-right">Overall</th>}
                  <th className="text-right">Score</th>
                  {subjects.map((s) => {
                    const { Icon, color } = subjectStyle(s);
                    return <th key={s} className="hidden desk:table-cell"><span className="flex items-center justify-end gap-1.5"><Icon size={14} style={{ color }} /> {s}</span></th>;
                  })}
                  <th className="hidden desk:table-cell text-right">Accuracy</th>
                  <th className="hidden desk:table-cell text-right">Finish time</th>
                  {finalized && <th className="text-right">Rating</th>}
                  {me && <th className="w-10"><span className="sr-only">Compare</span></th>}
                </tr>
              </thead>
              <tbody>
                {me && !mineShown && !query && <Row row={me} mine subjects={subjects} finalized={finalized} inGroup={Boolean(group)} onCompare={() => {}} />}
                {leaderboard.map((row) => {
                  const { _id } = row.user;
                  const open = Boolean(me) && compared === _id;
                  return (
                    <Fragment key={_id}>
                      <Row row={row} mine={_id === user?._id} subjects={subjects} finalized={finalized} inGroup={Boolean(group)} comparing={open} onCompare={me ? () => setCompared(open ? null : _id) : undefined} />
                      {open && <tr className="hover:!bg-transparent"><td colSpan={12} className="bg-canvas"><Compare me={me} other={row} subjects={subjects} clock={clock} /></td></tr>}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            {leaderboard.length === 0 && <EmptyState compact title={query ? "Nobody with that name took part" : "Nobody took part in this contest"} />}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <Link to={`/contribute?type=violation&link=${encodeURIComponent(window.location.href)}`} className="btn btn-sm btn-ghost -ml-3"><Flag size={14} /> Report cheating</Link>
            <Pager page={page} pages={pages} hasMore={board.hasMore} onChange={setPage} />
          </div>
        </>
      )}
    </Page>
  );
}
