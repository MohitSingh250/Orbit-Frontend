import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import Podium from "../../components/Contest/Podium";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";

function Row({ user, mine }) {
  return (
    <li>
      <Link to={`/profile/${user.userId}`} className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${mine ? "bg-brand/10" : "hover:bg-fill/60"}`}>
        <span className="w-8 shrink-0 text-center"><RankMark rank={user.rank} /></span>
        <Avatar src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block truncate text-sm font-semibold">{user.name}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span>
          <span className="block text-[13px] text-faint">{plural(user.attended, "contest")}</span>
        </span>
        <span className="font-semibold tabular-nums">{user.rating}</span>
      </Link>
    </li>
  );
}

/** The best ratings, next to the contests: a podium, the next seven, and the reader's own place. */
export default function GlobalRankingWidget() {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState(null);
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get("/leaderboards/global")
      .then(({ data }) => {
        setUsers(data.leaderboard || []);
        setMe(data.userRank || null);
      })
      .catch((err) => {
        console.error(err);
        setUsers([]);
      });
  }, []);

  const podium = users?.length >= 3;
  const list = (users || []).slice(podium ? 3 : 0, 10);

  return (
    <section className="card overflow-hidden">
      <h2 className="px-5 pt-5 pb-3 text-lg">Global ranking</h2>
      {users === null ? <RowsSkeleton rows={6} /> : users.length === 0 ? (
        <EmptyState compact title="Nobody is ranked yet" text="Ratings start with the first rated contest." />
      ) : (
        <>
          {podium && <Podium users={users} className="px-4 pt-2 border-b border-line" />}
          <ol className="pt-1">{list.map((item) => <Row key={item.userId} user={item} mine={item.userId === user?._id} />)}</ol>
          {me && !users.slice(0, 10).some((item) => item.userId === user?._id) && <ul className="border-t border-line"><Row user={me} mine /></ul>}
          <Link to="/leaderboard" className="flex items-center justify-center gap-1.5 mt-1 py-3.5 border-t border-line text-sm font-semibold text-muted hover:text-ink transition-colors">
            Full ranking <ArrowRight size={15} />
          </Link>
        </>
      )}
    </section>
  );
}
