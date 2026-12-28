import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import GroupRace from "../components/Groups/GroupRace";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";

/** The race with an empty place for the one who was invited. It is only a picture: nobody is named and no numbers are given away. */
const START = [0.72, 0.46, 0.88, 0.24];
const runners = (members) => [{ _id: "you", solved: 0, me: true }, ...START.slice(0, members).map((solved, i) => ({ _id: i, solved }))];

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
      <div className="card px-6 py-9 text-center">
        <div aria-hidden="true"><GroupRace members={runners(group.members)} goal={1} className="mx-auto max-w-[230px] mb-5" /></div>
        <p className="text-muted">{group.owner ? `${group.owner} invites you to` : "You are invited to"}</p>
        <h1 className="mt-1 text-[28px] leading-tight break-words">{group.name}</h1>
        <p className="mt-3 mx-auto max-w-[44ch] text-muted">A JEE study group with {plural(group.members, "member")}. Everyone tries to solve {plural(group.weeklyGoal, "new problem")} a week, and sees how the others are doing.</p>
        <button type="button" onClick={join} disabled={joining} className="btn btn-primary btn-lg mt-6">{joining ? "Joining…" : "Join the group"}</button>
      </div>
    </Page>
  );
}
