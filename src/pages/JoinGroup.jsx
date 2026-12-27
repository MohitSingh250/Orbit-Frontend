import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import OrbitScene from "../components/ui/OrbitScene";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";

/** Where the link of a study group leads, also for someone without an account. */
export default function JoinGroup() {
  const { code } = useParams();
  const navigate = useNavigate();
  const requireLogin = useLoginGuard();
  const { data: group, error } = useLoaded(`/groups/invitation/${encodeURIComponent(code)}`);
  const [joining, setJoining] = useState(false);

  if (error) return <EmptyState title="This link does not open a group" text={error}><Link to="/groups" className="btn btn-primary">My groups</Link></EmptyState>;
  if (!group) return <PageSkeleton />;
  if (group.joined) return <Navigate to={`/groups/${group._id}`} replace />;

  const join = async () => {
    if (!requireLogin("Sign in or make a free account, then you can join")) return;
    setJoining(true);
    try {
      await api.post("/groups/join", { code });
      navigate(`/groups/${group._id}`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not join this group"));
      setJoining(false);
    }
  };

  return (
    <Page width="narrow">
      <div className="card px-6 py-12 text-center">
        <OrbitScene className="mx-auto w-[180px] mb-7" />
        <p className="text-muted">{group.owner ? `${group.owner} invites you to` : "You are invited to"}</p>
        <h1 className="mt-1 text-[28px] leading-tight break-words">{group.name}</h1>
        <p className="mt-3 mx-auto max-w-[44ch] text-muted">A JEE study group with {plural(group.members, "member")}. Everyone tries to solve {plural(group.weeklyGoal, "new problem")} a week, and sees how the others are doing.</p>
        <button type="button" onClick={join} disabled={joining} className="btn btn-primary btn-lg mt-8">{joining ? "Joining…" : "Join the group"}</button>
      </div>
    </Page>
  );
}
