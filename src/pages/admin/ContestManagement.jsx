import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Award, ListChecks, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import confirmAction from "../../utils/confirm";
import { FORMATS } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { dateTime, plural } from "../../utils/format";
import AdminTable, { RowActions } from "./AdminTable";

const canFinalize = (contest) => !contest.finalizedAt && new Date(contest.endTime).getTime() + 60000 < Date.now();

function progress(contest) {
  if (contest.finalizedAt) return ["Finalized", "text-success"];
  if (contest.resultsAt) return ["Results are out", "text-muted"];
  const { questionCount: count, format } = contest;
  const size = FORMATS[format]?.size;
  if (!size || count === size) return [plural(count, "question"), "text-muted"];
  return [count < size ? `${count} of ${size} questions` : `${count} questions instead of ${size}`, "text-medium"];
}

export default function ContestManagement() {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    api.get("/admin/contests")
      .then((res) => setContests(res.data?.contests ?? []))
      .catch((err) => toast.error(errorMessage(err, "Could not load contests")))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const handleDelete = async ({ _id, title }) => {
    if (!(await confirmAction({ title: `Delete "${title}"?`, text: "All its papers and results are deleted too. This cannot be undone.", action: "Delete contest", danger: true }))) return;
    try {
      await api.delete(`/admin/contests/${_id}`);
      setContests(contests.filter((c) => c._id !== _id));
      toast.success("Contest deleted");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete contest"));
    }
  };

  const handleFinalize = async ({ _id, title }) => {
    if (!(await confirmAction({ title: `Finalize "${title}"?`, text: "This gives out ratings and coins. It cannot be undone.", action: "Finalize" }))) return;
    try {
      const { data } = await api.post(`/admin/contests/${_id}/finalize`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not finalize the contest"));
    }
  };

  const shown = contests.filter((c) => c.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <Page
      title="Contests"
      actions={(
        <>
          <SearchBox value={search} onChange={setSearch} label="Search contests" />
          <Link to="/admin/contests/create" className="btn btn-primary"><Plus size={17} /> New contest</Link>
        </>
      )}
    >
      <AdminTable columns={["Contest", "Paper", "Start", "Registered", "Progress", "Actions"]} loading={loading} empty={shown.length === 0 && "No contests found"} minWidth="min-w-[860px]">
        {shown.map((contest) => {
          const [text, color] = progress(contest);
          return (
            <tr key={contest._id}>
              <td><Link to={`/contest/${contest._id}`} className="font-semibold hover:text-brand-text transition-colors">{contest.title}</Link></td>
              <td className="text-muted capitalize">{FORMATS[contest.format]?.label || contest.type}</td>
              <td className="text-muted whitespace-nowrap">{dateTime(contest.startTime)}</td>
              <td className="text-muted">{contest.participantCount}</td>
              <td className={`font-medium whitespace-nowrap ${color}`}>{text}</td>
              <RowActions>
                {canFinalize(contest) && <button onClick={() => handleFinalize(contest)} title="Give out ratings and coins" aria-label="Give out ratings and coins" className="icon-btn !text-success"><Award size={17} /></button>}
                {new Date(contest.startTime) < Date.now() && <Link to={`/admin/contests/${contest._id}/integrity`} title="Fair play" aria-label="Fair play" className="icon-btn"><ShieldCheck size={17} /></Link>}
                <Link to={`/admin/contests/${contest._id}/problems`} title="Problems" aria-label="Problems" className="icon-btn"><ListChecks size={17} /></Link>
                <Link to={`/admin/contests/edit/${contest._id}`} title="Edit contest" aria-label="Edit contest" className="icon-btn"><Pencil size={16} /></Link>
                <button onClick={() => handleDelete(contest)} title="Delete contest" aria-label="Delete contest" className="icon-btn hover:!text-danger"><Trash2 size={17} /></button>
              </RowActions>
            </tr>
          );
        })}
      </AdminTable>
    </Page>
  );
}
