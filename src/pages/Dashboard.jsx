import { useCallback, useEffect, useState } from "react";
import api from "../api";
import EditProfileModal from "../components/EditProfileModal";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import ProfileView from "../components/Dashboard/ProfileView";
import { errorMessage } from "../utils/errors";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [streak, setStreak] = useState(null);
  const [error, setError] = useState(null);
  const [showEdit, setShowEdit] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [dashboard, streakRes] = await Promise.all([api.get("/users/me/dashboard"), api.get("/users/me/streak")]);
      setData(dashboard.data);
      setStreak(streakRes.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load your dashboard"));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <EmptyState title="Dashboard unavailable" text={error}>
        <button onClick={load} className="text-[var(--brand-orange)] font-semibold">Try again</button>
      </EmptyState>
    );
  }
  if (!data) return <Spinner />;

  return (
    <>
      <ProfileView
        data={data}
        streak={streak}
        action={
          <button onClick={() => setShowEdit(true)} className="w-full mt-6 py-2 rounded-lg bg-[var(--color-success)]/10 text-[var(--color-success)] hover:bg-[var(--color-success)]/20 text-sm font-bold">
            Edit profile
          </button>
        }
      />
      {showEdit && (
        <EditProfileModal user={data} onClose={() => setShowEdit(false)} onUpdated={(updated) => setData((prev) => ({ ...prev, ...updated }))} />
      )}
    </>
  );
}
