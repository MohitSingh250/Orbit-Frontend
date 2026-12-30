import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import GroupForm from "../components/Groups/GroupForm";
import GroupSkeleton, { SwitchSkeleton } from "../components/Groups/GroupSkeleton";
import GroupSwitch from "../components/Groups/GroupSwitch";
import GroupTools from "../components/Groups/GroupTools";
import { homeOf, homesOf } from "../components/Groups/groups";
import JoinForm from "../components/Groups/JoinForm";
import NoGroup from "../components/Groups/NoGroup";
import Race from "../components/Groups/Race";
import Standings from "../components/Groups/Standings";
import useGroups from "../components/Groups/useGroups";
import Page from "../components/ui/Page";
import confirmAction from "../utils/confirm";
import { errorMessage } from "../utils/errors";
import "../components/Groups/groups.css";
import useTitle from "../hooks/useTitle";

/** The study groups of a student: a switch between them and the race of the open one. /groups shows the first group. */
export default function Groups() {
  useTitle("Study groups"); // Also while one of them is open
  const { id } = useParams();
  const navigate = useNavigate();
  const { groups, open, group, listError, error, reload, keepBoard, forget } = useGroups(id);
  const [form, setForm] = useState(null); // "new", or "edit" for the open group
  const [near, setNear] = useState(null); // the member someone points at, on the track or in the list
  const homes = useMemo(() => homesOf(groups || []), [groups]);
  const home = homes[open] || (open && homeOf(open));
  const empty = groups?.length === 0 && (!id || error?.gone); // with an id, the first group was joined or made just now
  const listed = groups?.find((g) => g._id === open);
  const known = groups?.length > 0 || (groups && error);

  const act = async (question, request, after) => {
    if (!(await confirmAction({ danger: true, ...question }))) return;
    try {
      after(await request());
    } catch (err) {
      toast.error(errorMessage(err, "That did not work"));
    }
  };
  const left = () => {
    forget(group._id);
    navigate("/groups", { replace: true });
  };
  const leave = () => act(
    {
      title: `Leave ${group.name}?`, action: "Leave",
      text: group.members.length === 1 ? "You are the last member, so the group is deleted." : group.mine ? "The student who has been here longest takes over the group." : "You can come back with the link.",
    },
    () => api.delete(`/groups/${group._id}/members/me`), left
  );
  const remove = () => act({ title: `Delete ${group.name}?`, text: "It is gone for every member. Nobody loses solved problems.", action: "Delete" }, () => api.delete(`/groups/${group._id}`), left);
  const removeMember = (member) => act(
    { title: `Remove ${member.username}?`, text: "The group gets a new link, because the old one would let them back in.", action: "Remove" },
    () => api.delete(`/groups/${group._id}/members/${member._id}`), reload
  );
  const newCode = () => act(
    { title: "Make a new link and code?", text: "The old ones stop working. Everyone who is in the group stays.", action: "Make new ones", danger: false },
    () => api.put(`/groups/${group._id}`, { newCode: true }),
    ({ data }) => {
      keepBoard(data);
      toast.success("The group has a new link");
    }
  );
  const save = async (fields) => {
    if (form === "edit") keepBoard((await api.put(`/groups/${group._id}`, fields)).data);
    else {
      const { data } = await api.post("/groups", fields);
      reload();
      navigate(`/groups/${data._id}`);
    }
    setForm(null);
  };

  return (
    <Page width="wide" className="md:!pt-7">
      <div className="gr" onClick={(e) => !e.target.closest(".gr-row, .gr-runner") && setNear(null)}>
        <header className="gr-head">
          <h1>Study groups</h1>
          {!empty && <JoinForm />}
          {!empty && <button type="button" onClick={() => setForm("new")} className="btn btn-primary"><Plus size={17} /> New group</button>}
        </header>
        {!empty && !listError && (
          <div className="gr-bar">
            {known ? <GroupSwitch groups={groups} homes={homes} open={open} /> : <SwitchSkeleton />}
            {(group || (listed && !error)) && <GroupTools mine={(group || listed).mine} disabled={!group} onEdit={() => setForm("edit")} onDelete={remove} onLeave={leave} />}
          </div>
        )}
        {listError && !group ? (
          <EmptyState compact title="Your groups did not load" text={listError}><button type="button" onClick={reload} className="btn btn-primary">Try again</button></EmptyState>
        ) : error && !empty ? (
          <EmptyState compact title={error.gone ? "You are not in this group" : "This group did not load"} text={error.gone ? "It was deleted, or you are not a member any more. A link from a friend brings you back." : error.text}>
            {error.gone ? groups?.length > 0 && <Link to="/groups" className="btn btn-secondary">Open {groups[0].name}</Link> : <button type="button" onClick={reload} className="btn btn-primary">Try again</button>}
          </EmptyState>
        ) : group ? (
          <div className="gr-main">
            <Race group={group} home={home} near={near} onNear={setNear} onOver={reload} />
            <Standings key={group._id} group={group} near={near} onNear={setNear} onRemove={removeMember} onNewCode={newCode} />
          </div>
        ) : !empty && <GroupSkeleton home={home} rows={listed?.members} />}
        {empty && error?.gone && <p role="status" className="notice mt-5">This group was deleted, or you are not a member any more.</p>}
        {empty && <NoGroup onNew={() => setForm("new")} />}
        {group && <p className="gr-note">Each problem counts once, when you solve it for the first time. On time is where you would be with the same number every day and {group.weeklyGoal} on Sunday night.</p>}
      </div>
      {form && <GroupForm group={form === "edit" ? group : undefined} onSave={save} onClose={() => setForm(null)} />}
    </Page>
  );
}
