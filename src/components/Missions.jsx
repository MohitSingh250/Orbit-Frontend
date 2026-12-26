import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { CheckCircle2 } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";
import EmptyState from "./EmptyState";
import Coins from "./ui/Coins";
import { RowsSkeleton } from "./ui/Skeleton";

export default function Missions() {
  const { user, refreshUser } = useContext(AuthContext);
  const userId = user?._id;
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState(null);
  const [claiming, setClaiming] = useState(false);
  const [justDone, setJustDone] = useState(null); // The mission whose coin turns

  const load = useCallback(() => {
    if (!userId) return;
    api
      .get("/users/me/missions")
      .then((res) => setGroups(res.data.groups))
      .catch((err) => setError(errorMessage(err, "Could not load missions")));
  }, [userId]);

  useEffect(load, [load]);

  if (!user) {
    return (
      <EmptyState compact title="Sign in to earn OrbitCoins" text="Missions track your own progress, so you need an account.">
        <Link to="/login" state={{ from: "/earn" }} className="btn btn-primary">Sign in</Link>
      </EmptyState>
    );
  }
  if (error) return <EmptyState compact title="Missions unavailable" text={error} />;
  if (!groups) return <div className="card"><RowsSkeleton rows={6} /></div>;

  const checkIn = async (id) => {
    setClaiming(true);
    try {
      const { data } = await api.post("/users/me/check-in");
      toast.success(data.message);
      setJustDone(id);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not check in"));
    } finally {
      setClaiming(false);
      load();
    }
  };

  const renderAction = (mission) => {
    if (mission.done) return <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-success animate-pop"><CheckCircle2 size={16} /> Done</span>;
    if (mission.claimable) return <button onClick={() => checkIn(mission.id)} disabled={claiming} className="btn btn-primary btn-sm">Check in</button>;
    return mission.link ? <Link to={mission.link} className="btn btn-secondary btn-sm">Go</Link> : null;
  };

  return (
    <div className="animate-fade space-y-8">
      {groups.map((group) => (
        <section key={group.title}>
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="text-lg">{group.title}</h2>
            <span className="text-[13px] text-faint tabular-nums">{group.missions.filter((m) => m.done).length} of {group.missions.length} done</span>
          </div>
          <ul className="stagger card divide-y divide-line-soft">
            {group.missions.map((mission) => (
              <li key={mission.id} className="flex items-center gap-4 px-4 sm:px-5 py-3.5 min-h-[60px]">
                <span className={`flex-1 min-w-0 font-medium ${mission.done ? "text-muted" : ""}`}>{mission.title}</span>
                <Coins amount={mission.reward} sign="+" spin={justDone === mission.id} className="text-sm" />
                <span className="w-[88px] flex justify-end">{renderAction(mission)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
