import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import ContestForm from "./ContestForm";
import toast from "react-hot-toast";

export default function EditContest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/admin/contests/${id}`)
      .then((res) => setContest(res.data.contest))
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch contest");
        navigate("/admin/contests");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      await api.put(`/admin/contests/${id}`, formData);
      toast.success("Contest updated");
      navigate("/admin/contests");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to update contest");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageSkeleton />;

  return (
    <Page width="medium" back={["Contests", "/admin/contests"]} title="Edit contest">
      <ContestForm initialData={contest} onSubmit={handleSubmit} onCancel={() => navigate("/admin/contests")} loading={saving} />
    </Page>
  );
}
