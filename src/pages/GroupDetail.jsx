import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Flame, LogOut, Pencil, Trash2, UserMinus } from "lucide-react";
import api from "../api";
import Avatar from "../components/Avatar";
import EmptyState from "../components/EmptyState";
import GroupForm from "../components/Groups/GroupForm";
import ShareLink from "../components/ShareLink";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import confirmAction from "../utils/confirm";
import { timeLeft } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import { siteUrl } from "../utils/share";

function Member({ member, goal, canRemove, onRemove }) {
  const { _id, username, avatar, solved, streak, rank, me, owner } = member;
  const done = solved >= goal;
  return (
    <li className={`flex items-center gap-3.5 sm:gap-5 px-4 sm:px-5 py-3.5 ${me ? "bg-brand/[0.07]" : ""}`}>
      <span className={`w-5 text-center font-semibold tabular-nums ${rank === 1 && solved > 0 ? "text-brand-text" : "text-faint"}`}>{solved > 0 ? rank : "–"}</span>
      <Avatar src={avatar} alt="" className="w-9 h-9 rounded-full object-cover border border-line" />
      <span className="flex-1 min-w-0">
        <span className="flex items-center gap-2">
          <Link to={`/profile/${_id}`} className="font-medium truncate hover:text-brand-text transition-colors">{username}</Link>
          {me && <span className="tag">You</span>}
          {owner && !me && <span className="tag">Owner</span>}
        </span>
        <Bar value={solved / goal} color={done ? "var(--color-success)" : undefined} label={`${solved} of ${goal}`} className="mt-2 max-w-[360px]" />
      </span>
      {streak > 0 && <span title={`${plural(streak, "day")} in a row`} className="max-sm:hidden flex items-center gap-1 text-sm text-muted tabular-nums"><Flame size={15} className="text-brand-text" /> {streak}</span>}
      <span className="w-14 text-right leading-tight"><b className={`block text-lg font-semibold tabular-nums ${done ? "text-success" : ""}`}>{solved}</b><span className="text-[13px] text-faint">of {goal}</span></span>
      {canRemove && <button type="button" onClick={() => onRemove(member)} title={`Remove ${username}`} aria-label={`Remove ${username}`} className="icon-btn -mr-2 hover:!text-danger"><UserMinus size={16} /></button>}
    </li>
  );
}

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: group, error, reload } = useLoaded(`/groups/${id}`);
  const [editing, setEditing] = useState(false);

  if (error) return <EmptyState title="This group did not open" text={error}><Link to="/groups" className="btn btn-primary">My groups</Link></EmptyState>;
  if (!group) return <PageSkeleton />;
  const { members, weeklyGoal, mine, lastWinners, lastBest } = group;

  const act = async (question, request, after) => {
    if (!(await confirmAction({ danger: true, ...question }))) return;
    try {
      await request();
      after();
    } catch (err) {
      toast.error(errorMessage(err, "That did not work"));
    }
  };
  const leave = () => act(
    { title: `Leave ${group.name}?`, text: mine && members.length > 1 ? "The student who has been here longest takes over the group." : members.length === 1 ? "You are the last member, so the group is deleted." : "You can come back with the link.", action: "Leave" },
    () => api.delete(`/groups/${id}/members/me`), () => navigate("/groups")
  );
  const removeMember = (member) => act(
    { title: `Remove ${member.username}?`, text: "The group gets a new link, because the old one would let them back in.", action: "Remove" },
    () => api.delete(`/groups/${id}/members/${member._id}`), reload
  );
  const removeGroup = () => act({ title: `Delete ${group.name}?`, text: "It is gone for every member. Nobody loses solved problems.", action: "Delete" }, () => api.delete(`/groups/${id}`), () => navigate("/groups"));
  const save = async (fields) => {
    await api.put(`/groups/${id}`, fields);
    setEditing(false);
    reload();
  };

  return (
    <Page
      back={["Study groups", "/groups"]} title={group.name} width="medium"
      description={`${plural(weeklyGoal, "new problem")} each, from Monday to Sunday. This week ends in ${timeLeft(new Date(group.endsAt) - Date.now())}.`}
      actions={(
        <>
          {mine && <button type="button" onClick={() => setEditing(true)} className="btn btn-secondary"><Pencil size={15} /> Edit</button>}
          {mine && <button type="button" onClick={removeGroup} aria-label="Delete group" title="Delete group" className="icon-btn icon-btn-outline hover:!text-danger"><Trash2 size={16} /></button>}
          <button type="button" onClick={leave} className="btn btn-ghost"><LogOut size={15} /> Leave</button>
        </>
      )}
    >
      {lastWinners.length > 0 && <p className="mb-4 text-sm text-muted">Last week: <b className="font-semibold text-ink">{lastWinners.slice(0, 3).join(", ")}</b> solved the most, with {plural(lastBest, "new problem")}.</p>}
      <ol className="card stagger divide-y divide-line-soft overflow-hidden">
        {members.map((member) => <Member key={member._id} member={member} goal={weeklyGoal} canRemove={mine && !member.me} onRemove={removeMember} />)}
      </ol>
      <p className="mt-3 text-[13px] text-faint">Each problem counts once, in the week you solve it for the first time.</p>

      <section className="card mt-8 p-5 sm:p-6">
        <h2 className="mb-4 text-lg">{members.length === 1 ? "Invite your friends" : "Invite someone else"}</h2>
        <ShareLink label="Anyone with this link can join" url={siteUrl(`/join/${group.code}`)} message={`Join my JEE study group "${group.name}" on Orbit. We each solve ${weeklyGoal} problems a week.`} />
      </section>
      {editing && <GroupForm group={group} onSave={save} onClose={() => setEditing(false)} />}
    </Page>
  );
}
