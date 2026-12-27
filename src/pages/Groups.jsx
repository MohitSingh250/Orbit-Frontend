import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Plus } from "lucide-react";
import api from "../api";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import GroupForm from "../components/Groups/GroupForm";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { plural } from "../utils/format";

function GroupCard({ group }) {
  return (
    <Link to={`/groups/${group._id}`} className="card card-link p-5 sm:p-6">
      <span className="flex items-start justify-between gap-4">
        <span className="min-w-0"><span className="block text-lg font-semibold leading-snug break-words">{group.name}</span><span className="block text-sm text-muted">{plural(group.members, "member")}</span></span>
        <span className="flex -space-x-2 shrink-0">{group.top.map((m) => <Avatar key={m.username} src={m.avatar} alt="" title={m.username} className="w-8 h-8 rounded-full object-cover border-2 border-surface" />)}</span>
      </span>
      <span className="mt-6 mb-2 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted"><b className="font-semibold text-ink tabular-nums">{group.solved}</b> of {group.weeklyGoal} this week</span>
        <span className="flex items-center gap-1 font-medium">{group.solved > 0 ? `You are number ${group.rank}` : "Open"} <ChevronRight size={16} className="text-faint" /></span>
      </span>
      <Bar value={group.solved / group.weeklyGoal} color={group.solved >= group.weeklyGoal ? "var(--color-success)" : undefined} />
    </Link>
  );
}

export default function Groups() {
  const navigate = useNavigate();
  const { data: groups, error } = useLoaded("/groups");
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState("");

  const create = async (fields) => {
    const { data } = await api.post("/groups", fields);
    navigate(`/groups/${data._id}`);
  };
  const join = (e) => {
    e.preventDefault();
    // People paste the whole link as often as the code.
    const typed = code.trim().split("/").filter(Boolean).pop();
    if (typed) navigate(`/join/${encodeURIComponent(typed)}`);
  };
  const newButton = <button type="button" onClick={() => setCreating(true)} className="btn btn-primary"><Plus size={17} /> New group</button>;

  if (error) return <EmptyState title="Your groups did not load" text={error} />;
  return (
    <Page title="Study groups" description="Practise with friends. Everyone sees who solved how many new problems this week, and it starts again on Monday." actions={groups?.length > 0 && newButton}>
      {!groups && <CardsSkeleton cards={2} className="grid grid-cols-1 gap-4 sm:grid-cols-2" />}
      {groups?.length === 0 && <div className="card"><EmptyState compact title="You are not in a group yet" text="Make one, then send the link to your friends from school, coaching or the hostel.">{newButton}</EmptyState></div>}
      {groups?.length > 0 && <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2">{groups.map((group) => <GroupCard key={group._id} group={group} />)}</div>}

      <form onSubmit={join} className="mt-8 flex flex-wrap items-end gap-2">
        <label className="w-full sm:w-72"><span className="label">Got a link or a code from a friend?</span><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste it here" autoComplete="off" className="input" /></label>
        <button disabled={!code.trim()} className="btn btn-secondary min-h-[40px]">Join</button>
      </form>
      {creating && <GroupForm onSave={create} onClose={() => setCreating(false)} />}
    </Page>
  );
}
