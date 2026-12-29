import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import Podium from "../../components/Contest/Podium";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import LevelMark from "../../components/Rating/LevelMark";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";

function Row({ user, mine }) {
  return (
    <li>
      <Link to={`/profile/${user.userId}`} className={`flex items-center gap-3 px-5 py-2.5 transition-colors ${mine ? "bg-brand/10" : "hover:bg-fill/60"}`}>
        <span className="w-8 shrink-0 text-center"><RankMark rank={user.rank} /></span>
        <Avatar src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-1.5 text-sm font-semibold"><span className="truncate">{user.name}{mine && <span className="font-medium text-brand-text"> (you)</span>}</span><LevelMark rating={user.rating} title /></span>
          <span className="block text-[13px] text-faint">{plural(user.attended, "contest")}</span>
        </span>
        <span className="font-semibold">{user.rating.toLocaleString("en-IN")}</span>
      </Link>
    </li>
  );
}

/** The best three ratings, and the reader's own place with the student who is next to beat. */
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
  const own = users?.find((item) => item.userId === user?._id) || me;
  const place = users?.findIndex((item) => item.userId === own?.userId) ?? -1;
  const nearby = own && place < 0 ? [own] : users?.slice(...(place > 3 ? [place - 1, place + 1] : [3, 5])) || [];
  const list = podium ? nearby : users || [];

  return (
    <section className="card overflow-hidden flex flex-col">
      <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-3">
        <h2 className="text-lg">Global ranking</h2>
        <Link to="/leaderboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink transition-colors">Full ranking <ArrowRight size={14} /></Link>
      </div>
      {users === null ? <RowsSkeleton rows={4} /> : users.length === 0 ? (
        <EmptyState compact title="Nobody is ranked yet" text="Ratings start with the first rated contest." />
      ) : (
        <>
          {podium && <Podium users={users.map((item) => ({ ...item, rating: item.rating.toLocaleString("en-IN") }))} className="my-auto px-4 pt-1 pb-4" />}
          <ol className="border-t border-line-soft">{list.map((item) => <Row key={item.userId} user={item} mine={item.userId === user?._id} />)}</ol>
        </>
      )}
    </section>
  );
}
