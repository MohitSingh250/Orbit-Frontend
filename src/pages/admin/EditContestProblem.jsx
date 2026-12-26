import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import ContestProblemForm from "./ContestProblemForm";
import toast from "react-hot-toast";

export default function EditContestProblem() {
  const { contestId, problemId } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/admin/contests/problems/${problemId}`)
      .then((res) => setProblem(res.data.problem))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch problem");
        navigate(`/admin/contests/${contestId}/problems`);
      })
      .finally(() => setLoading(false));
  }, [problemId, contestId, navigate]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      await api.put(`/admin/contests/problems/${problemId}`, formData);
      toast.success("Problem updated");
      navigate(`/admin/contests/${contestId}/problems`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update problem");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <Page width="medium" back={["Contest problems", `/admin/contests/${contestId}/problems`]} title="Edit contest problem">
      <ContestProblemForm initialData={problem} onSubmit={handleSubmit} onCancel={() => navigate(`/admin/contests/${contestId}/problems`)} loading={saving} />
    </Page>
  );
}
