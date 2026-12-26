import { useCallback, useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../../api";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import confirmAction from "../../utils/confirm";
import { TYPE_LABEL } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import AdminTable, { RowActions } from "./AdminTable";

export default function ContestProblemManagement() {
  const { contestId } = useParams();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchContestAndProblems = useCallback(async () => {
    try {
      const res = await api.get(`/admin/contests/${contestId}`);
      setContest(res.data.contest);
      setProblems(res.data.contest.problems || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch contest problems");
      navigate("/admin/contests");
    } finally {
      setLoading(false);
    }
  }, [contestId, navigate]);

  useEffect(() => {
    fetchContestAndProblems();
  }, [fetchContestAndProblems]);

  const handleDelete = async (problem) => {
    if (!(await confirmAction({ title: `Remove "${problem.title}"?`, text: "The question is deleted from this contest.", action: "Remove", danger: true }))) return;
    try {
      await api.delete(`/admin/contests/${contestId}/problems/${problem._id}`);
      fetchContestAndProblems();
      toast.success("Problem removed from contest");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete problem");
    }
  };

  const run = async (action) => {
    setBusy(true);
    try {
      const { data } = await api.post(`/admin/contests/${contestId}/${action}`);
      toast.success(data.message);
      await fetchContestAndProblems();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading || !contest) return <PageSkeleton />;

  const missing = contest.missing.reduce((sum, m) => sum + m.need, 0);
  return (
    <Page
      back={["Contests", "/admin/contests"]} title={contest.title} description={`${plural(problems.length, "problem")} in this contest.`}
      actions={(
        <>
          {contest.resultsAt && !contest.finalizedAt && <button onClick={() => run("regrade")} disabled={busy} title="After you corrected an answer" className="btn btn-secondary">Grade again</button>}
          {!contest.resultsAt && <Link to={`/admin/contests/${contestId}/problems/create`} className="btn btn-primary"><Plus size={17} /> Add problem</Link>}
        </>
      )}
    >
      {missing > 0 && new Date(contest.startTime) > Date.now() && (
        <section className="card mb-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base">{plural(missing, "question")} missing</h2>
            <button onClick={() => run("fill")} disabled={busy} className="btn btn-sm btn-secondary">Fill from the question bank</button>
          </div>
          <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm text-muted">
            {contest.missing.map((m) => <li key={m.subject + m.section}>{m.subject}, {m.section}: {m.need} × {TYPE_LABEL[m.inputType].toLowerCase()}</li>)}
          </ul>
        </section>
      )}

      <AdminTable columns={["Problem", "Answer type", "Marks", "Actions"]} empty={problems.length === 0 && "No problems in this contest yet"}>
        {problems.map((problem) => (
          <tr key={problem._id}>
            <td>
              <span className="font-semibold">{problem.title}</span>
              {problem.ai && <span title="Written by AI. Check the answer before the contest starts." className="tag ml-2 bg-violet/15 text-violet">AI</span>}
              <span className="block text-[13px] text-faint">{[problem.subject, problem.section].filter(Boolean).join(", ")}</span>
            </td>
            <td className="text-muted">{TYPE_LABEL[problem.inputType]}</td>
            <td className="text-muted whitespace-nowrap">+{problem.points}{problem.negativePoints > 0 && ` / −${problem.negativePoints}`}</td>
            <RowActions>
              <Link to={`/admin/contests/${contestId}/problems/edit/${problem._id}`} title="Edit problem" aria-label="Edit problem" className="icon-btn"><Pencil size={16} /></Link>
              {!contest.resultsAt && <button onClick={() => handleDelete(problem)} title="Remove problem" aria-label="Remove problem" className="icon-btn hover:!text-danger"><Trash2 size={17} /></button>}
            </RowActions>
          </tr>
        ))}
      </AdminTable>
    </Page>
  );
}
