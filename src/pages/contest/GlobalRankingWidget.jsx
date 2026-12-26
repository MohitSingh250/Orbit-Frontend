import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";

const PLACES = {
  1: { order: "order-2", size: "w-[68px] h-[68px]", ring: "border-gold", step: "h-14" },
  2: { order: "order-1", size: "w-[54px] h-[54px]", ring: "border-silver", step: "h-9" },
  3: { order: "order-3", size: "w-[54px] h-[54px]", ring: "border-bronze", step: "h-6" },
};

function Winner({ user, place }) {
  const { order, size, ring, step } = PLACES[place];
  return (
    <li className={`${order} min-w-0`}>
      <Link to={`/profile/${user.userId}`} className="group flex flex-col items-center text-center">
        <span className="relative mb-3.5">
          <Avatar src={user.avatar} name={user.name} className={`${size} rounded-full object-cover border-2 ${ring}`} />
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border-2 border-surface"><RankMark rank={user.rank} /></span>
        </span>
        <span className="block w-full truncate text-sm font-semibold group-hover:text-brand-text transition-colors">{user.name}</span>
        <span className="text-[13px] text-muted">{user.rating}</span>
        <span aria-hidden="true" className={`mt-2.5 w-full rounded-t-lg bg-fill ${step}`} />
      </Link>
    </li>
  );
}

function Row({ user, mine }) {
  return (
    <li>
      <Link to={`/profile/${user.userId}`} className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${mine ? "bg-brand/10" : "hover:bg-fill/60"}`}>
        <span className="w-8 shrink-0 text-center"><RankMark rank={user.rank} /></span>
        <Avatar src={user.avatar} name={user.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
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
          {podium && <ol className="grid grid-cols-3 items-end gap-2 px-4 pt-2 border-b border-line">{users.slice(0, 3).map((item, i) => <Winner key={item.userId} user={item} place={i + 1} />)}</ol>}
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
