import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import Avatar from "../../components/Avatar";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import StateEmblem from "../../components/StateEmblem";
import Page from "../../components/ui/Page";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

function Row({ item, mine, hasStates }) {
  return (
    <tr className={mine ? "bg-brand/10 hover:!bg-brand/15" : ""}>
      <td className="w-[72px]"><RankMark rank={item.rank} /></td>
      <td className="max-w-0 w-full sm:w-auto">
        <Link to={`/profile/${item.userId}`} className="flex items-center gap-3 min-w-0 hover:text-brand-text transition-colors">
          <Avatar src={item.avatar} name={item.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
          <span className="font-semibold truncate">{item.name}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
        </Link>
      </td>
      {hasStates && <td className="hidden sm:table-cell w-[190px]"><StateEmblem state={item.state} /></td>}
      <td className="hidden sm:table-cell w-[110px] text-right text-muted">{item.attended}</td>
      <td className="w-[90px] text-right font-semibold">{item.rating}</td>
    </tr>
  );
}

export default function GlobalLeaderboard() {
  const { user } = useContext(AuthContext);
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/leaderboards/global")
      .then(({ data }) => setBoard({ rows: data.leaderboard || [], total: data.totalParticipants || 0, me: data.userRank }))
      .catch((err) => setError(errorMessage(err, "Could not load the leaderboard")));
  }, []);

  const me = board?.me;
  const meInList = board?.rows.some((row) => row.userId === user?._id);
  const hasStates = board?.rows.some((row) => row.state);
  const behindMe = me && board.total > 1 ? Math.floor(((board.total - me.rank) / board.total) * 100) : 0;
  const mine = me && [["Your rank", `${me.rank.toLocaleString("en-IN")} of ${board.total.toLocaleString("en-IN")}`], ["Rating", me.rating], ["Contests", me.attended], behindMe > 0 && ["Ahead of", `${behindMe}% of students`]].filter(Boolean);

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

      {mine && (
        <dl className="card mb-4 px-5 py-4 flex flex-wrap gap-x-10 gap-y-3">
          {mine.map(([label, value]) => <div key={label}><dt className="text-[13px] text-faint">{label}</dt><dd className="text-lg font-semibold">{value}</dd></div>)}
        </dl>
      )}

      {!error && (
        <div className="card overflow-hidden">
          {!board ? <RowsSkeleton rows={10} /> : board.rows.length === 0 ? (
            <EmptyState compact title="Nobody is ranked yet" text="Ratings start with the first rated contest." />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  {hasStates && <th className="hidden sm:table-cell">State</th>}
                  <th className="hidden sm:table-cell text-right">Contests</th>
                  <th className="text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {me && !meInList && <Row item={me} mine hasStates={hasStates} />}
                {board.rows.map((item) => <Row key={item.userId} item={item} mine={item.userId === user?._id} hasStates={hasStates} />)}
              </tbody>
            </table>
          )}
        </div>
      )}
    </Page>
  );
}
