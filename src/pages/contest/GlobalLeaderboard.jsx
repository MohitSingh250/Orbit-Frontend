import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import Podium from "../../components/Contest/Podium";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import StateEmblem from "../../components/StateEmblem";
import Count from "../../components/ui/Count";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";

function Row({ item, mine, flash, rowRef }) {
  return (
    <tr ref={rowRef} className={`${mine ? "bg-brand/10 hover:!bg-brand/15" : ""} ${flash ? "row-flash" : ""}`}>
      <td className="w-[72px]"><RankMark rank={item.rank} /></td>
      <td className="max-w-0 w-full sm:w-auto">
        <Link to={`/profile/${item.userId}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={item.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="font-semibold truncate">{item.name}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
        </Link>
      </td>
      <td className="hidden sm:table-cell w-[190px]"><StateEmblem state={item.state} /></td>
      <td className="hidden sm:table-cell w-[110px] text-right text-muted">{item.attended}</td>
      <td className="w-[90px] text-right font-semibold">{item.rating}</td>
    </tr>
  );
}

/** Who is next to beat, in rating points. Nothing for the first place. */
function nextGoal(me, rows) {
  const ahead = rows.filter((row) => row.rating > me.rating).at(-1);
  if (!ahead) return "Nobody has a higher rating.";
  return `${plural(ahead.rating - me.rating + 1, "more point")} would put you past ${ahead.name}.`;
}

/** The reader's own place, with a way to find it in the list. */
function MyPlace({ me, rows, onFind }) {
  return (
    <section aria-label="Your place" className="card p-5 sm:p-6 flex flex-col justify-center">
      <p className="text-sm text-muted">Your place</p>
      <p className="mt-1 text-[40px] leading-none font-bold tracking-[-0.02em] tabular-nums"><Count value={me.rank} from={rows.length} /></p>
      <p className="mt-3 font-semibold">Rating {me.rating}</p>
      <p className="mt-0.5 text-sm text-muted text-pretty">{nextGoal(me, rows)}</p>
      {onFind && <button type="button" onClick={onFind} className="btn btn-secondary btn-sm mt-4 self-start"><ArrowDown size={14} /> Show me in the list</button>}
    </section>
  );
}

export default function GlobalLeaderboard() {
  const { user } = useContext(AuthContext);
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);
  const [text, setText] = useState("");
  const [flash, setFlash] = useState(0);
  const myRow = useRef(null);

  useEffect(() => {
    api.get("/leaderboards/global")
      .then(({ data }) => setBoard({ rows: data.leaderboard || [], total: data.totalParticipants || 0, me: data.userRank }))
      .catch((err) => setError(errorMessage(err, "Could not load the leaderboard")));
  }, []);

  const me = board?.me;
  const rows = board?.rows || [];
  const isMine = (row) => row.userId === user?._id;
  const query = text.trim().toLowerCase();
  const podium = rows.length >= 3;
  const list = query
    ? rows.filter((row) => row.name.toLowerCase().includes(query) || row.state?.toLowerCase().includes(query))
    : rows.slice(podium ? 3 : 0);

  const findMe = () => {
    myRow.current?.scrollIntoView({ block: "center", behavior: lessMotion() ? "auto" : "smooth" });
    setFlash(flash + 1);
  };

  return (
    <Page
      width="medium" back={["Contests", "/contests"]} title="Global ranking"
      description={board ? `${plural(board.total, "student")} with a contest rating.` : "Students with a contest rating."}
    >
      {error && <p role="alert" className="notice notice-error">{error}</p>}

      {user && board && !me && (
        <p className="notice mb-4">
          You are not ranked yet. Finish a rated contest to get your rating. <Link to="/contests" className="link">See contests</Link>
        </p>
      )}

      {podium && (
        <div className={`mb-4 grid gap-4 ${me ? "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
          <section aria-label="The first three" className="card flex flex-col justify-end px-4 sm:px-8 pt-6"><Podium users={rows} /></section>
          {me && <MyPlace me={me} rows={rows} onFind={!query && list.some(isMine) ? findMe : null} />}
        </div>
      )}
      {rows.length > 5 && <SearchBox value={text} onChange={setText} label="Find a student or a state" className="block mb-4 w-full sm:w-72" />}

      {!error && (
        <div className="card overflow-hidden">
          {!board ? <RowsSkeleton rows={10} /> : rows.length === 0 ? (
            <EmptyState compact title="Nobody is ranked yet" text="Ratings start with the first rated contest." />
          ) : query && list.length === 0 ? (
            <EmptyState compact title="Nobody found" text="Try another name or state." />
          ) : list.length === 0 && !(me && !rows.some(isMine)) ? (
            <p className="px-5 py-6 text-sm text-muted">The next places are still free.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  <th className="hidden sm:table-cell">State</th>
                  <th className="hidden sm:table-cell text-right">Contests</th>
                  <th className="text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {me && !query && !rows.some(isMine) && <Row item={me} mine />}
                {list.map((item) => <Row key={isMine(item) ? `me ${flash}` : item.userId} item={item} mine={isMine(item)} flash={isMine(item) && flash > 0} rowRef={isMine(item) ? myRow : undefined} />)}
              </tbody>
            </table>
          )}
        </div>
      )}
    </Page>
  );
}
