import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Page from "../../components/ui/Page";
import { errorMessage } from "../../utils/errors";
import ContestProblemForm from "./ContestProblemForm";

export default function CreateContestProblem() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const paper = `/admin/contests/${contestId}/problems`;

  const save = async (fields) => {
    setLoading(true);
    try {
      await api.post(paper, fields);
      toast.success("Question added to the contest");
      navigate(paper, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not add the question"));
      setLoading(false);
    }
  };
  return (
    <Page width="full" back={["Questions of the contest", paper]} title="New contest question">
      <ContestProblemForm onSubmit={save} onCancel={() => navigate(paper)} loading={loading} />
    </Page>
  );
}
