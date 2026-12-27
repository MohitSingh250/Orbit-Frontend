import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Flag } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import EmptyState from "../../components/EmptyState";
import Podium from "../../components/Contest/Podium";
import RankMark from "../../components/Contest/RankMark";
import Count from "../../components/ui/Count";
import Page from "../../components/ui/Page";
import Pager from "../../components/ui/Pager";
import SearchBox from "../../components/ui/SearchBox";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { contestTime, minus, signed } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const REFRESH_EVERY = 30000;

const clock = (ms) => {
  if (ms === null || ms === undefined) return "–";
  const total = Math.floor(ms / 1000);
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

const subjectMarks = (row, name) => (row.subjects[name] === undefined ? "–" : minus(row.subjects[name]));

function Row({ row, mine, subjects, finalized }) {
  const { user } = row;
  return (
    <tr className={mine ? "bg-brand/10 hover:!bg-brand/15" : ""}>
      <td className="w-[60px]"><RankMark rank={row.rank} /></td>
      <td className="max-w-0 w-full md:max-w-none md:w-auto">
        <Link to={`/profile/${user._id}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="min-w-0">
            <span className="block font-semibold truncate md:max-w-[240px]">{user.username}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
            {user.location && <span className="hidden md:block text-[13px] text-faint truncate max-w-[200px]">{user.location}</span>}
            <span className="md:hidden flex gap-2.5 text-[13px] text-muted tabular-nums">
              {subjects.map((name) => {
                const { Icon, color } = subjectStyle(name);
                return <span key={name} className="flex items-center gap-1"><Icon size={12} style={{ color }} aria-label={name} /> {subjectMarks(row, name)}</span>;
              })}
            </span>
          </span>
        </Link>
      </td>
      <td className="text-right font-semibold">{minus(row.score)}</td>
      {subjects.map((name) => <td key={name} className="hidden md:table-cell text-right text-muted">{subjectMarks(row, name)}</td>)}
      <td className="hidden md:table-cell text-right text-muted !normal-nums">{row.accuracy === null ? "–" : `${row.accuracy}%`}</td>
      <td className="hidden md:table-cell text-right text-muted !normal-nums">{clock(row.timeTakenMs)}</td>
      {finalized && <td className={`text-right font-semibold ${row.ratingChange > 0 ? "text-success" : row.ratingChange < 0 ? "text-danger" : ""}`}>{signed(row.ratingChange || 0)}</td>}
    </tr>
  );
}

/** The reader's own place, and who is next to beat. */
function MyPlace({ me, rows, participants, contestId }) {
  const ahead = rows.filter((row) => row.score > me.score).at(-1);
  return (
    <section aria-label="Your place" className="card p-5 sm:p-6 flex flex-col justify-center">
      <p className="text-sm text-muted">Your place</p>
      <p className="mt-1 text-[40px] leading-none font-bold tracking-[-0.02em] tabular-nums"><Count value={me.rank} from={participants} /></p>
      <p className="mt-3 font-semibold">{minus(me.score)} marks{me.ratingChange !== null && <>, rating <span className={me.ratingChange > 0 ? "text-success" : me.ratingChange < 0 ? "text-danger" : ""}>{signed(me.ratingChange)}</span></>}</p>
      <p className="mt-0.5 text-sm text-muted text-pretty">{ahead ? `${plural(ahead.score - me.score + 1, "more mark")} would have put you past ${ahead.user.username}.` : "Nobody has more marks."}</p>
      <Link to={`/contest/${contestId}/result`} className="btn btn-secondary btn-sm mt-4 self-start">See my result</Link>
    </section>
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(
    (isCurrent = () => true) =>
      api.get(`/leaderboards/${contestId}`, { params: { page, q: query || undefined } })
        .then(({ data }) => isCurrent() && (setBoard(data), setError(null)))
        .catch((err) => isCurrent() && setError(errorMessage(err, "Could not load the ranking"))),
    [contestId, page, query]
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
  const podium = page === 1 && !query && leaderboard.length >= 3 && leaderboard.slice(0, 3).map((row) => ({ userId: row.user._id, avatar: row.user.avatar, name: row.user.username, rank: row.rank, rating: plural(row.score, "mark") }));

  return (
    <Page
      back={[contest.title, `/contest/${contestId}`]} title="Ranking"
      description={!board.published ? `${participants} registered` : `${participants} took part. ${finalized ? "These results are final." : "Ranks can still change until ratings come out, two hours after the end."}`}
      actions={board.published && <SearchBox value={text} onChange={setText} label="Find a student" className="w-[calc(100vw-32px)] sm:w-64" />}
    >
      {!board.published ? (
        <div className="card">
          <EmptyState compact title="The ranking comes out after the contest" text={`It ends on ${contestTime(contest.endTime)}. Nobody sees scores before that, so they cannot be used to test answers.`} />
        </div>
      ) : (
        <>
          {podium && (
            <div className={`mb-4 grid gap-4 ${me ? "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
              <section aria-label="The first three" className="card flex flex-col justify-end px-4 sm:px-8 pt-6"><Podium users={podium} /></section>
              {me && <MyPlace me={me} rows={leaderboard} participants={participants} contestId={contestId} />}
            </div>
          )}
          <div className="card overflow-hidden">
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  <th className="text-right">Score</th>
                  {subjects.map((s) => <th key={s} className="hidden md:table-cell text-right">{s}</th>)}
                  <th className="hidden md:table-cell text-right">Accuracy</th>
                  <th className="hidden md:table-cell text-right">Finish time</th>
                  {finalized && <th className="text-right">Rating</th>}
                </tr>
              </thead>
              <tbody>
                {me && !mineShown && !query && <Row row={me} mine subjects={subjects} finalized={finalized} />}
                {leaderboard.map((row) => <Row key={row.user._id} row={row} mine={row.user._id === user?._id} subjects={subjects} finalized={finalized} />)}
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
