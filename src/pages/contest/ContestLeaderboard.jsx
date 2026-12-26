import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Flag, Search } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import EmptyState from "../../components/EmptyState";
import RankMark from "../../components/Contest/RankMark";
import Page from "../../components/ui/Page";
import Pager from "../../components/ui/Pager";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { contestTime, minus, signed } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const REFRESH_EVERY = 30000;

const clock = (ms) => {
  if (ms === null || ms === undefined) return "–";
  const total = Math.floor(ms / 1000);
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

function Row({ row, mine, subjects, finalized }) {
  return (
    <tr className={mine ? "bg-brand/10 hover:!bg-brand/15" : ""}>
      <td className="max-md:!pr-0"><RankMark rank={row.rank} /></td>
      <td className="max-md:w-full max-md:max-w-0">
        <Link to={`/profile/${row.user._id}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={row.user.avatar} name={row.user.username} className="w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="min-w-0">
            <span className="block font-semibold truncate md:max-w-[240px]">{row.user.username}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
            <span className="md:hidden block text-[13px] text-faint truncate">{clock(row.timeTakenMs)}</span>
            {row.user.location && <span className="hidden md:block text-[13px] text-faint truncate max-w-[160px]">{row.user.location}</span>}
          </span>
        </Link>
      </td>
      <td className="text-right font-semibold">{minus(row.score)}</td>
      <td className="hidden md:table-cell text-right text-muted !normal-nums">{clock(row.timeTakenMs)}</td>
      {subjects.map((s) => <td key={s} className="hidden md:table-cell text-right text-muted">{row.subjects[s] === undefined ? "–" : minus(row.subjects[s])}</td>)}
      <td className="hidden md:table-cell text-right text-muted !normal-nums">{row.accuracy === null ? "–" : `${row.accuracy}%`}</td>
      {finalized && <td className={`text-right font-semibold ${row.ratingChange > 0 ? "text-success" : row.ratingChange < 0 ? "text-danger" : ""}`}>{signed(row.ratingChange || 0)}</td>}
    </tr>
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

  return (
    <Page
      back={[contest.title, `/contest/${contestId}`]} title="Ranking" tabTitle={`Ranking: ${contest.title}`}
      description={!board.published ? `${participants} registered` : `${participants} took part. ${finalized ? "These results are final." : "Ranks can still change until ratings come out, two hours after the end."}`}
      actions={board.published && (
        <label className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Find a student" aria-label="Find a student" className="input !pl-9" />
        </label>
      )}
    >
      {!board.published ? (
        <div className="card">
          <EmptyState compact title="The ranking comes out after the contest" text={`It ends on ${contestTime(contest.endTime)}. Nobody sees scores before that, so they cannot be used to test answers.`} />
        </div>
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="table md:min-w-[720px]">
              <thead>
                <tr>
                  <th className="max-md:!pr-0">Rank</th>
                  <th>Name</th>
                  <th className="text-right">Score</th>
                  <th className="hidden md:table-cell text-right">Finish time</th>
                  {subjects.map((s) => <th key={s} className="hidden md:table-cell text-right">{s}</th>)}
                  <th className="hidden md:table-cell text-right">Accuracy</th>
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
