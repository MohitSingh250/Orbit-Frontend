import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import ProblemForm from "./ProblemForm";
import toast from "react-hot-toast";

export default function EditProblem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/admin/problems/${id}`)
      .then((res) => setProblem(res.data.problem))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch problem");
        navigate("/admin/problems");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      await api.put(`/admin/problems/${id}`, formData);
      toast.success("Problem updated");
      navigate("/admin/problems");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update problem");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <Page width="medium" back={["Problems", "/admin/problems"]} title="Edit problem">
      <ProblemForm initialData={problem} onSubmit={handleSubmit} onCancel={() => navigate("/admin/problems")} loading={saving} />
    </Page>
  );
}
