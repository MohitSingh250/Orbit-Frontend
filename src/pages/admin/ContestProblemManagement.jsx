import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "../../api";
import confirmAction from "../../utils/confirm";
import { TYPE_LABEL } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import AdminTable from "./AdminTable";
import RowMenu from "./RowMenu";

/** The questions of one contest in the order of the paper. */
export default function ContestProblemManagement() {
  const { contest, reload } = useOutletContext();
  const [part, setPart] = useState("");
  const [busy, setBusy] = useState(false);
  const { _id: contestId, resultsAt, finalizedAt } = contest;

  const work = async (send, failed) => {
    setBusy(true);
    try {
      const { data } = await send();
      toast.success(data.message);
      reload();
    } catch (err) {
      toast.error(errorMessage(err, failed));
    } finally {
      setBusy(false);
    }
  };
  const run = (action) => work(() => api.post(`/admin/contests/${contestId}/${action}`, null, { timeout: 60000 }), "That did not work");
  const remove = async ({ _id, title }) => {
    if (!(await confirmAction({ title: `Remove "${title}"?`, text: "The question is deleted from this contest, and its place is empty again.", action: "Remove", danger: true }))) return;
    work(() => api.delete(`/admin/contests/${contestId}/problems/${_id}`), "Could not remove the question");
  };

  const problems = contest.problems.map((problem, index) => ({ ...problem, number: index + 1 }));
  const missing = contest.missing.reduce((sum, { need }) => sum + need, 0);
  const planned = new Date(contest.startTime) > Date.now();
  const subjects = [...new Set(problems.map(({ subject }) => subject).filter(Boolean))];
  const inPart = (id) => problems.filter((p) => !id || (id === "ai" ? p.ai : p.subject === id));
  const parts = [["", "All"], ...subjects.map((name) => [name, name]), ...(problems.some((p) => p.ai) ? [["ai", "Written by AI"]] : [])];
  const rows = inPart(part);

  const columns = [
    { name: "No.", width: 58, cell: ({ number }) => <span className="text-faint">{number}</span> },
    {
      name: "Question", main: true,
      cell: ({ _id, title, subject, ai }) => (
        <span className="flex items-center gap-2.5 min-w-0">
          <span title={subject} className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(subject).color }} />
          <Link to={`/admin/contests/${contestId}/problems/edit/${_id}`} className="adm-name adm-title min-w-0 truncate">{title}</Link>
          {ai && <span title="Written by AI. Check the answer before the contest starts." className="tag bg-violet/15 text-violet">AI</span>}
        </span>
      ),
    },
    { name: "Section", from: "lg", width: 130, cell: ({ section }) => section || "–" },
    { name: "Answer", from: "md", width: 190, cell: ({ inputType }) => TYPE_LABEL[inputType] },
    { name: "Marks", from: "sm", right: true, width: 90, cell: ({ points, negativePoints }) => `+${points}${negativePoints > 0 ? ` / −${negativePoints}` : ""}` },
    {
      name: "Actions", tools: true, width: 56,
      cell: (problem) => <RowMenu label={`Actions for question ${problem.number}`} items={[["Edit", Pencil, `/admin/contests/${contestId}/problems/edit/${problem._id}`], !resultsAt && ["Remove", Trash2, () => remove(problem), true]]} />,
    },
  ];
  return (
    <>
      {missing > 0 && planned && (
        <section className="adm-card mb-5">
          <header className="!mb-3 !items-center">
            <h2>{plural(missing, "question")} {missing === 1 ? "is" : "are"} missing</h2>
            <button type="button" onClick={() => run("fill")} disabled={busy} className="btn btn-sm btn-secondary">{busy ? "One moment…" : "Fill from the question bank"}</button>
          </header>
          <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-3 text-sm text-muted">
            {contest.missing.map((m) => <li key={m.subject + m.section}>{m.subject}, {m.section}: {m.need} × {TYPE_LABEL[m.inputType].toLowerCase()}</li>)}
          </ul>
        </section>
      )}
      <div className="adm-tools justify-between">
        <div role="group" aria-label="Part of the paper" className="flex flex-wrap gap-2">
          {problems.length > 0 && parts.map(([id, name]) => <button key={id} type="button" aria-pressed={part === id} onClick={() => setPart(id)} className="chip">{name} <span className="opacity-70 tabular-nums">{inPart(id).length}</span></button>)}
        </div>
        {resultsAt && !finalizedAt && <button type="button" onClick={() => run("regrade")} disabled={busy} title="After you corrected an answer" className="btn btn-secondary">{busy ? "Grading…" : "Grade all papers again"}</button>}
        {!resultsAt && <Link to={`/admin/contests/${contestId}/problems/create`} className="btn btn-primary"><Plus size={17} /> Add question</Link>}
      </div>
      <AdminTable list={{ rows }} columns={columns} open={({ _id }) => `/admin/contests/${contestId}/problems/edit/${_id}`} empty="No questions in this contest yet" label="Questions of the contest" />
    </>
  );
}
