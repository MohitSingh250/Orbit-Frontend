import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import ContestProblemForm from "./ContestProblemForm";
import toast from "react-hot-toast";

export default function CreateContestProblem() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.post(`/admin/contests/${contestId}/problems`, formData);
      toast.success("Problem added to the contest");
      navigate(`/admin/contests/${contestId}/problems`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to add problem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page width="medium" back={["Contest problems", `/admin/contests/${contestId}/problems`]} title="New contest problem">
      <ContestProblemForm onSubmit={handleSubmit} onCancel={() => navigate(`/admin/contests/${contestId}/problems`)} loading={loading} />
    </Page>
  );
}
