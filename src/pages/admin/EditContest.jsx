import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import api from "../../api";
import { errorMessage } from "../../utils/errors";
import ContestForm from "./ContestForm";
import { deleteContest } from "./contests";

/** The settings of one contest: name, times and look, and the way to delete it. */
export default function EditContest() {
  const { contest, reload } = useOutletContext();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const save = async (fields) => {
    setSaving(true);
    try {
      await api.put(`/admin/contests/${contest._id}`, fields);
      toast.success("Contest saved");
      reload();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the contest"));
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => (await deleteContest(contest)) && navigate("/admin/contests", { replace: true });
  return (
    <ContestForm initialData={contest} onSubmit={save} onCancel={() => navigate("/admin/contests")} loading={saving}>
      {!contest.finalizedAt && (
        <section className="adm-card flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[180px]"><h2>Delete this contest</h2><p className="mt-1 text-sm text-muted">Its questions and all papers of students are deleted too.</p></div>
          <button type="button" onClick={remove} className="btn btn-danger"><Trash2 size={16} /> Delete</button>
        </section>
      )}
    </ContestForm>
  );
}
