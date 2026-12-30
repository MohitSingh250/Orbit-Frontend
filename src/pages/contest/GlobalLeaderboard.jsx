import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import PlaceCard from "../../components/Contest/PlaceCard";
import Podium from "../../components/Contest/Podium";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import LevelLadder from "../../components/Rating/LevelLadder";
import LevelMark from "../../components/Rating/LevelMark";
import StateEmblem from "../../components/StateEmblem";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { levelOf, points, toNext } from "../../utils/rating";

function Row({ item, mine, flash, rowRef }) {
  return (
    <tr ref={rowRef} className={`${mine ? "bg-brand/10 hover:!bg-brand/15" : ""} ${flash ? "row-flash" : ""}`}>
      <td className="w-[72px]"><RankMark rank={item.rank} /></td>
      <td className="max-w-0 w-full sm:w-auto">
        <Link to={`/profile/${item.userId}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={item.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="min-w-0">
            <span className="block font-semibold truncate">{item.name}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-muted"><LevelMark rating={item.rating} size={16} /> {levelOf(item.rating).name}</span>
          </span>
        </Link>
      </td>
      <td className="hidden sm:table-cell w-[190px]"><StateEmblem state={item.state} /></td>
      <td className="hidden sm:table-cell w-[110px] text-right text-muted">{item.attended}</td>
      <td className="w-[90px] text-right font-semibold !normal-nums">{points(item.rating)}</td>
    </tr>
  );
}

/** Who is next to beat, in rating points. Nothing for the first place. */
function nextGoal(me, rows) {
  const ahead = rows.filter((row) => row.rating > me.rating).at(-1);
  if (!ahead) return "Nobody has a higher rating.";
  return `${plural(ahead.rating - me.rating + 1, "more point")} would put you past ${ahead.name}.`;
}

/** "Pune, Maharashtra" -> "Maharashtra" */
const regionOf = (place) => place?.split(",").at(-1).trim() || "";

export default function GlobalLeaderboard() {
  const { user } = useContext(AuthContext);
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);
  const [text, setText] = useState("");
  const [flash, setFlash] = useState(0);
  const [home, setHome] = useState(false); // only the students of the reader's own state
  const myRow = useRef(null);

  useEffect(() => {
    api.get("/leaderboards/global")
      .then(({ data }) => setBoard({ rows: data.leaderboard || [], total: data.totalParticipants || 0, me: data.userRank, levels: data.levels }))
      .catch((err) => setError(errorMessage(err, "Could not load the leaderboard")));
  }, []);

  const me = board?.me;
  const rows = board?.rows || [];
  const isMine = (row) => row.userId === user?._id;
  const query = text.trim().toLowerCase();
  const podium = rows.length >= 3;
  const region = regionOf(me?.state);
  const near = region ? rows.filter((row) => regionOf(row.state) === region) : [];
  const pool = home ? near : rows;
  const list = query
    ? pool.filter((row) => row.name.toLowerCase().includes(query) || row.state?.toLowerCase().includes(query))
    : home ? near : rows.slice(podium ? 3 : 0);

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
        <div className={`mb-4 grid gap-4 ${me ? "desk:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : ""}`}>
          <section aria-label="The first three" className="card px-4 sm:px-8 pt-5 pb-4"><Podium users={rows.slice(0, 3).map((row) => ({ ...row, rating: points(row.rating) }))} /></section>
          {me && (
            <PlaceCard rank={me.rank} of={board.total} headline={`Rating ${points(me.rating)}, ${levelOf(me.rating).name}`} text={`${nextGoal(me, rows)} ${toNext(me.rating)}.`}>
              {!query && list.some(isMine) && <button type="button" onClick={findMe} className="btn btn-secondary btn-sm"><ArrowDown size={14} /> Show me in the list</button>}
            </PlaceCard>
          )}
        </div>
      )}
      {rows.length > 5 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SearchBox value={text} onChange={setText} label="Find a student or a state" className="block w-full sm:w-72" />
          {near.length > 1 && (
            <div role="group" aria-label="Region" className="flex gap-1.5">
              <button type="button" onClick={() => setHome(false)} aria-pressed={!home} className="chip">India</button>
              <button type="button" onClick={() => setHome(true)} aria-pressed={home} className="chip">{region} <span className="tabular-nums opacity-85">{near.length}</span></button>
            </div>
          )}
        </div>
      )}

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
                {me && !query && !home && !rows.some(isMine) && <Row item={me} mine />}
                {list.map((item) => <Row key={isMine(item) ? `me ${flash}` : item.userId} item={item} mine={isMine(item)} flash={isMine(item) && flash > 0} rowRef={isMine(item) ? myRow : undefined} />)}
              </tbody>
            </table>
          )}
        </div>
      )}
      {board && <div className="mt-5"><LevelLadder rating={me?.rating} counts={board.levels} /></div>}
    </Page>
  );
}
