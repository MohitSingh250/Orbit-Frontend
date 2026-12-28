import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Plus } from "lucide-react";
import api from "../api";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import GroupForm from "../components/Groups/GroupForm";
import GroupRace from "../components/Groups/GroupRace";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import { CardsSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import { plural } from "../utils/format";

// The picture for someone without a group: five runners without names
const RUNNERS = [26, 30, 11, 19, 7].map((solved, i) => ({ _id: i, solved, me: i === 0 }));

function GroupCard({ group: { _id, name, members, top, solved, weeklyGoal, rank } }) {
  return (
    <Link to={`/groups/${_id}`} className="card card-link group flex items-center gap-5 p-5">
      <OrbitRing value={solved / weeklyGoal} size={76} stroke={4.5} color={solved >= weeklyGoal ? "var(--color-success)" : undefined} label={`${solved} of ${weeklyGoal} this week`}>
        <b className="block text-xl leading-none font-bold tabular-nums">{solved}</b><span className="text-xs text-faint tabular-nums">of {weeklyGoal}</span>
      </OrbitRing>
      <span className="flex-1 min-w-0">
        <span className="block text-lg font-semibold leading-snug break-words line-clamp-2">{name}</span>
        <span className="block text-sm text-muted">{solved > 0 ? `You are number ${rank} this week` : "Solve one to join the race"}</span>
        <span className="mt-2 flex items-center gap-2 text-[13px] text-faint">
          <span className="flex -space-x-1.5">{top.map((m) => <Avatar key={m.username} src={m.avatar} alt="" title={m.username} className="w-6 h-6 rounded-full object-cover border-2 border-surface" />)}</span>
          {plural(members, "member")}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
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
  const joinForm = (
    <form onSubmit={join} className="flex flex-wrap items-end gap-2">
      <label className="flex-1 min-w-[180px] max-w-[320px]"><span className="label">Got a link or a code from a friend?</span><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Paste it here" autoComplete="off" className="input" /></label>
      <button disabled={!code.trim()} className="btn btn-secondary min-h-[40px]">Join</button>
    </form>
  );
  const newButton = <button type="button" onClick={() => setCreating(true)} className="btn btn-primary"><Plus size={17} /> New group</button>;

  if (error) return <EmptyState title="Your groups did not load" text={error} />;
  return (
    <Page title="Study groups" description="Practise with friends. Everyone sees who solved how many new problems this week, and it starts again on Monday." actions={groups?.length > 0 && newButton}>
      {!groups && <CardsSkeleton cards={2} className="grid grid-cols-1 gap-4 sm:grid-cols-2" />}
      {groups?.length === 0 && (
        <section className="card grid grid-cols-1 gap-x-10 gap-y-6 p-6 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] items-center">
          <GroupRace members={RUNNERS} goal={30} className="max-w-[260px]" />
          <div>
            <h2 className="text-xl">You are not in a group yet</h2>
            <p className="mt-1.5 mb-5 max-w-[46ch] text-muted">Make one, then send the link to your friends from school, coaching or the hostel. Everyone gets an orbit, and once around is the goal of the week.</p>
            {newButton}
            <div className="mt-6 pt-5 border-t border-line-soft">{joinForm}</div>
          </div>
        </section>
      )}
      {groups?.length > 0 && (
        <>
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">{groups.map((group) => <GroupCard key={group._id} group={group} />)}</div>
          <div className="mt-6">{joinForm}</div>
        </>
      )}
      {creating && <GroupForm onSave={create} onClose={() => setCreating(false)} />}
    </Page>
  );
}
