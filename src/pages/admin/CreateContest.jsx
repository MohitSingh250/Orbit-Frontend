import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import Page from "../../components/ui/Page";
import useBack from "../../hooks/useBack";
import { errorMessage } from "../../utils/errors";
import ContestForm from "./ContestForm";

export default function CreateContest() {
  const navigate = useNavigate();
  const back = useBack("/admin/contests");
  const [loading, setLoading] = useState(false);

  // The next step is its paper, so that page opens.
  const save = async (fields) => {
    setLoading(true);
    try {
      const { data } = await api.post("/admin/contests", fields);
      toast.success("Contest created. Now add its questions.");
      navigate(`/admin/contests/${data.contest._id}/problems`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Could not create the contest"));
      setLoading(false);
    }
  };
  return (
    <Page width="full" back={["Contests", "/admin/contests"]} title="New contest">
      <ContestForm onSubmit={save} onCancel={back} loading={loading} />
    </Page>
  );
}
