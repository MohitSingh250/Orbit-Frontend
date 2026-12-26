import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import ProblemForm from "./ProblemForm";
import toast from "react-hot-toast";

export default function CreateProblem() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.post("/admin/problems", formData);
      toast.success("Problem created");
      navigate("/admin/problems");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create problem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page width="medium" back={["Problems", "/admin/problems"]} title="New problem">
      <ProblemForm onSubmit={handleSubmit} onCancel={() => navigate("/admin/problems")} loading={loading} />
    </Page>
  );
}
