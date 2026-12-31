import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { errorMessage } from "../../utils/errors";
import ContestProblemForm from "./ContestProblemForm";

export default function EditContestProblem() {
  const { contestId, problemId } = useParams();
  const navigate = useNavigate();
  const { data, error } = useLoaded(`/admin/contests/problems/${problemId}`);
  const [saving, setSaving] = useState(false);
  const paper = `/admin/contests/${contestId}/problems`;
  if (error) return <EmptyState title="This question did not open" text={error}><Link to={paper} className="btn btn-secondary">Back to the contest</Link></EmptyState>;
  if (!data) return <PageSkeleton />;

  const save = async (fields) => {
    setSaving(true);
    try {
      await api.put(`/admin/contests/problems/${problemId}`, fields);
      toast.success("Question saved");
      navigate(paper, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not save the question"));
      setSaving(false);
    }
  };
  return (
    <Page width="full" back={["Questions of the contest", paper]} title="Edit contest question">
      <ContestProblemForm initialData={data.problem} onSubmit={save} onCancel={() => navigate(paper)} loading={saving} />
    </Page>
  );
}
