import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Archive, ArchiveRestore, ArrowUpRight, Trash2 } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useBack from "../../hooks/useBack";
import useLoaded from "../../hooks/useLoaded";
import { errorMessage } from "../../utils/errors";
import { bulkChange, removeProblem } from "./bulk";
import ProblemForm from "./ProblemForm";
import RowMenu from "./RowMenu";

const USAGE = { contest: "Kept for contests. Students cannot see it yet.", quest: "Part of a quest.", archived: "Retired. New students do not see it any more." };

export default function EditProblem() {
  const { id } = useParams();
  const { data, error, setData } = useLoaded(`/admin/problems/${id}`);
  const back = useBack("/admin/problems");
  const [saving, setSaving] = useState(false);
  if (error) return <EmptyState title="This problem did not open" text={error}><Link to="/admin/problems" className="btn btn-secondary">All problems</Link></EmptyState>;
  if (!data) return <PageSkeleton />;
  const { problem } = data;
  const retired = problem.usage === "archived";

  const save = async (fields) => {
    setSaving(true);
    try {
      await api.put(`/admin/problems/${id}`, fields);
      toast.success("Problem saved");
      back();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the problem"));
      setSaving(false);
    }
  };
  const retire = async () => (await bulkChange([id], retired ? "restore" : "archive")) && api.get(`/admin/problems/${id}`).then((res) => setData(res.data)).catch(back);
  const remove = async () => (await removeProblem(problem)) && back();
  return (
    <Page
      width="full" back={["Problems", "/admin/problems"]} title="Edit problem" description={USAGE[problem.usage]}
      actions={(
        <>
          <Link to={`/problems/${id}`} className="btn btn-ghost">Open on the site <ArrowUpRight size={16} /></Link>
          <RowMenu label="More actions" button="More" items={[retired ? ["Bring back", ArchiveRestore, retire] : ["Retire", Archive, retire], ["Delete", Trash2, remove, true]]} />
        </>
      )}
    >
      <ProblemForm key={problem.usage} initialData={problem} onSubmit={save} onCancel={back} loading={saving} />
    </Page>
  );
}
