import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Page from "../../components/ui/Page";
import useBack from "../../hooks/useBack";
import { errorMessage } from "../../utils/errors";
import ProblemForm from "./ProblemForm";

export default function CreateProblem() {
  const navigate = useNavigate();
  const back = useBack("/admin/problems");
  const [loading, setLoading] = useState(false);

  const save = async (fields) => {
    setLoading(true);
    try {
      await api.post("/admin/problems", fields);
      toast.success("Problem created");
      navigate("/admin/problems");
    } catch (err) {
      toast.error(errorMessage(err, "Could not create the problem"));
      setLoading(false);
    }
  };
  return (
    <Page width="full" back={["Problems", "/admin/problems"]} title="New problem">
      <ProblemForm onSubmit={save} onCancel={back} loading={loading} />
    </Page>
  );
}
