import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import Page from "../../components/ui/Page";
import ContestForm from "./ContestForm";
import toast from "react-hot-toast";

export default function CreateContest() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await api.post("/admin/contests", formData);
      toast.success("Contest created");
      navigate("/admin/contests");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to create contest");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page width="medium" back={["Contests", "/admin/contests"]} title="New contest">
      <ContestForm onSubmit={handleSubmit} onCancel={() => navigate("/admin/contests")} loading={loading} />
    </Page>
  );
}
