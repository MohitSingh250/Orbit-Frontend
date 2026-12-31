import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { User } from "lucide-react";
import useLoaded from "../../hooks/useLoaded";
import { formatDuration } from "../../utils/day";
import { plural } from "../../utils/format";
import AdminTable from "./AdminTable";
import RowMenu from "./RowMenu";
import useJudge from "./useJudge";
import Who from "./Who";

const isUnusual = (e) => e.disqualified || e.similar.length > 0 || e.awayCount >= 5 || e.awaySeconds >= 300 || e.devices >= 3;

/** What a human should look at before ratings go out. None of these signs proves cheating. */
export default function ContestIntegrity() {
  const { contest } = useOutletContext();
  const { data, error, reload } = useLoaded(`/admin/contests/${contest._id}/integrity`);
  const { item, dialog } = useJudge(contest, reload);
  const [all, setAll] = useState(false);

  // Similar papers say the most, so they come first
  const entries = data?.entries || [];
  const unusual = entries.filter(isUnusual);
  const rows = (all ? [...entries] : unusual).sort((a, b) => b.similar.length - a.similar.length);
  const columns = [
    { name: "Rank", width: 70, cell: ({ rank }) => rank ?? "–" },
    { name: "Student", main: true, cell: ({ user, disqualified, disqualifiedReason }) => <Who user={user}>{disqualified && <span title={disqualifiedReason} className="tag bg-danger/12 text-danger">Disqualified</span>}</Who> },
    { name: "Marks", from: "md", right: true, width: 76, cell: ({ score }) => score ?? "–" },
    {
      name: "Same wrong answers as", from: "sm", width: 260,
      cell: ({ similar }) => (similar.length ? similar.map((s) => <span key={s.username} title={`${s.shared} of the ${s.both} questions that both got wrong have the same wrong answer`} className="block truncate text-danger">{s.username} ({s.shared} of {s.both})</span>) : <span className="text-faint">–</span>),
    },
    { name: "Left the page", from: "lg", width: 190, cell: ({ awayCount, awaySeconds }) => (awayCount ? `${plural(awayCount, "time")}, ${formatDuration(awaySeconds * 1000)}` : "–") },
    { name: "Devices", from: "lg", right: true, width: 84, cell: ({ devices }) => devices },
    { name: "Actions", tools: true, width: 56, cell: (entry) => <RowMenu label={`Actions for ${entry.user?.username || "this paper"}`} items={[entry.user && ["Open the account", User, `/admin/users/${entry.user._id}`], item(entry)]} /> },
  ];
  return (
    <>
      <div className="adm-tools">
        <div role="group" aria-label="Papers" className="flex flex-wrap gap-2">
          {[[false, "Unusual papers", unusual], [true, "All papers", entries]].map(([value, name, list]) => <button key={name} type="button" aria-pressed={all === value} onClick={() => setAll(value)} className="chip">{name} {data && <span className="opacity-70 tabular-nums">{list.length}</span>}</button>)}
        </div>
      </div>
      <p className="mb-4 max-w-[100ch] text-sm text-muted">These are only signs. Two papers are listed as similar when most questions that both got wrong have the same wrong answer, including at least four that few others gave. Leaving the page can also be a phone call. Look at the papers and talk to the student first.</p>
      <AdminTable
        list={{ rows, loading: !data && !error, error, reload }} columns={columns} label="Papers"
        empty={entries.length ? "Nothing unusual" : "Nobody has started this contest"}
      />
      {dialog}
    </>
  );
}
