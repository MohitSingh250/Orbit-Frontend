import { useContext, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api";
import EmptyState from "../components/EmptyState";
import { homeOf } from "../components/Groups/groups";
import Track from "../components/Groups/Track";
import Page from "../components/ui/Page";
import Skeleton from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import "../components/Groups/groups.css";

/** The members at the start, with a free lane for the one who was invited. Nobody is named and no numbers are given away. */
const atStart = (id, members) => [{ _id: "you", username: "You", solved: 0, me: true }, ...Array.from({ length: Math.min(6, members) }, (_, i) => ({ _id: `${id}-${i * 5}`, username: "", solved: 0 }))];

/** Where the link of a study group leads, also for someone without an account. */
export default function JoinGroup() {
  const { code } = useParams();
  const navigate = useNavigate();
  const requireLogin = useLoginGuard();
  const { user } = useContext(AuthContext);
  const { data: group, error, reload } = useLoaded(`/groups/invitation/${encodeURIComponent(code)}`);
  const [joining, setJoining] = useState(false);
  const members = useMemo(() => (group ? atStart(group._id, group.members) : []), [group]);

  if (error) {
    return (
      <EmptyState title="This link does not open a group" text={error}>
        <Link to="/groups" className="btn btn-primary">{user ? "My groups" : "About study groups"}</Link>
        <button type="button" onClick={reload} className="btn btn-secondary">Try again</button>
      </EmptyState>
    );
  }
  if (group?.joined) return <Navigate to={`/groups/${group._id}`} replace />;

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
    <Page>
      <div className="gr">
        <div className="gr-main gr-invited">
          <div className="gr-scene"><Track home={group && homeOf(group._id)} members={members} goal={1} texts="invitation" lit bare /></div>
          {group ? (
            <section className="gr-start">
              <p className="gr-from">{group.owner ? `${group.owner} invites you to` : "You are invited to"}</p>
              <h1>{group.name}</h1>
              <p>A JEE study group with {plural(group.members, "member")}. Everyone tries to solve {plural(group.weeklyGoal, "new problem")} a week, and sees how the others are doing.</p>
              <button type="button" onClick={join} disabled={joining} className="btn btn-primary btn-lg">{joining ? "Joining…" : "Join the group"}</button>
              {!user && <p className="gr-small">You need a free account for this. After signing in you come back here.</p>}
            </section>
          ) : (
            <div role="status" className="gr-start">
              <span className="sr-only">Loading</span>
              <Skeleton className="h-4 w-40 mb-4" /><Skeleton className="h-8 w-64 max-w-full mb-5" /><Skeleton className="h-4 w-full mb-2.5" /><Skeleton className="h-4 w-3/4 mb-6" /><Skeleton className="h-12 w-40 !rounded-[12px]" />
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}
