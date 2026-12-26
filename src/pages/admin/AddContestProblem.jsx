import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import Field from "../../components/ui/Field";
import Page from "../../components/ui/Page";
import ContestProblemForm from "./ContestProblemForm";
import toast from "react-hot-toast";

export default function AddContestProblem() {
  const navigate = useNavigate();
  const [contests, setContests] = useState([]);
  const [selectedContestId, setSelectedContestId] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingContests, setFetchingContests] = useState(true);

  useEffect(() => {
    api.get("/admin/contests")
      .then((res) => {
        setContests(res.data.contests || []);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to fetch contests");
      })
      .finally(() => setFetchingContests(false));
  }, []);

  const handleSubmit = async (formData) => {
    if (!selectedContestId) {
      toast.error("Please select a contest first");
      return;
    }

    setLoading(true);
    try {
      await api.post(`/admin/contests/${selectedContestId}/problems`, formData);
      toast.success("Problem added to contest");
      navigate(`/admin/contests/${selectedContestId}/problems`);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to add problem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page width="medium" back={["Contests", "/admin/contests"]} title="Add contest problem">
      <Field label="Contest" as="select" value={selectedContestId} onChange={(e) => setSelectedContestId(e.target.value)} disabled={fetchingContests} className="mb-5">
        <option value="">{fetchingContests ? "Loading contests…" : "Choose a contest"}</option>
        {contests.map((c) => <option key={c._id} value={c._id}>{c.title} (#{c.contestNumber})</option>)}
      </Field>
      <ContestProblemForm onSubmit={handleSubmit} onCancel={() => navigate("/admin/contests")} loading={loading} />
    </Page>
  );
}
