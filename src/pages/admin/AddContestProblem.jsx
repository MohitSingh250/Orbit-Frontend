import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Field from "../../components/ui/Field";
import Page from "../../components/ui/Page";
import useBack from "../../hooks/useBack";
import useLoaded from "../../hooks/useLoaded";
import { errorMessage } from "../../utils/errors";
import { shortDate } from "../../utils/format";
import ContestProblemForm from "./ContestProblemForm";

/** A new question for a contest that is chosen here. Only contests without results can get one. */
export default function AddContestProblem() {
  const navigate = useNavigate();
  const back = useBack("/admin/contests");
  const { data, error } = useLoaded("/admin/contests");
  const [contestId, setContestId] = useState("");
  const [loading, setLoading] = useState(false);
  const contests = data?.contests.filter(({ resultsAt }) => !resultsAt) || [];

  const save = async (fields) => {
    setLoading(true);
    try {
      await api.post(`/admin/contests/${contestId}/problems`, fields);
      toast.success("Question added to the contest");
      navigate(`/admin/contests/${contestId}/problems`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not add the question"));
      setLoading(false);
    }
  };
  return (
    <Page width="full" back={["Contests", "/admin/contests"]} title="Add contest question">
      <ContestProblemForm onSubmit={save} onCancel={back} loading={loading}>
        <section className="adm-card">
          <Field label="Contest" as="select" required value={contestId} onChange={(e) => setContestId(e.target.value)} disabled={!data} error={error}>
            <option value="">{data || error ? "Choose a contest" : "Loading contests…"}</option>
            {contests.map(({ _id, title, startTime }) => <option key={_id} value={_id}>{title}, {shortDate(startTime)}</option>)}
          </Field>
        </section>
      </ContestProblemForm>
    </Page>
  );
}
