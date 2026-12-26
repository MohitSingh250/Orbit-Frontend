import React, { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { CheckCircle2, ChevronRight } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { errorMessage } from "../utils/errors";
import EmptyState from "./EmptyState";
import Spinner from "./Spinner";

const actionClass =
  "inline-flex items-center gap-1 text-[var(--brand-orange)] text-xs font-bold border border-dashed border-[var(--brand-orange)]/50 px-4 py-1.5 rounded-lg hover:bg-[var(--brand-orange)]/5 transition-all disabled:opacity-50";

export default function Missions() {
  const { user, refreshUser } = useContext(AuthContext);
  const userId = user?._id;
  const [groups, setGroups] = useState(null);
  const [error, setError] = useState(null);
  const [claiming, setClaiming] = useState(false);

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
      <EmptyState title="Sign in to earn OrbitCoins" text="Missions track your own progress, so you need an account.">
        <Link to="/login" state={{ from: "/earn" }} className="px-6 py-2.5 rounded-lg bg-[var(--brand-orange)] text-white font-semibold">Sign in</Link>
      </EmptyState>
    );
  }
  if (error) return <EmptyState title="Missions unavailable" text={error} />;
  if (!groups) return <Spinner />;

  const checkIn = async () => {
    setClaiming(true);
    try {
      const { data } = await api.post("/users/me/check-in");
      toast.success(data.message);
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err, "Could not check in"));
    } finally {
      setClaiming(false);
      load();
    }
  };

  const renderAction = (mission) => {
    if (mission.done) {
      return (
        <span className="inline-flex items-center gap-1.5 text-[var(--color-success)] text-xs font-bold">
          <CheckCircle2 size={14} /> Done
        </span>
      );
    }
    if (mission.claimable) {
      return <button onClick={checkIn} disabled={claiming} className={actionClass}>Check in</button>;
    }
    return mission.link ? <Link to={mission.link} className={actionClass}>Go to mission <ChevronRight size={12} /></Link> : null;
  };

  return (
    <div className="max-w-6xl mx-auto px-6 mt-16 mb-20 space-y-16">
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="text-xl font-medium text-center text-[var(--text-secondary)] mb-8">{group.title}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {group.missions.map((mission) => (
              <div key={mission.id} className="bg-[var(--bg-secondary)] rounded-2xl p-6 border border-[var(--border-primary)] flex items-center gap-6">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-b from-yellow-300 to-yellow-500 border border-yellow-600 flex items-center justify-center shadow-sm">
                    <div className="w-6 h-6 rounded-full bg-yellow-200/50"></div>
                  </div>
                  <span className="text-[var(--brand-orange)] font-bold text-sm">+{mission.reward.toLocaleString()}</span>
                </div>
                <div className="flex-grow">
                  <h3 className="text-[var(--text-primary)] font-medium text-sm mb-3">{mission.title}</h3>
                  {renderAction(mission)}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
