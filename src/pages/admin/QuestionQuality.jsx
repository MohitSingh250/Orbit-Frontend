import { useState } from "react";
import { Link } from "react-router-dom";
import { Archive, ArrowUpRight, Pencil } from "lucide-react";
import Page from "../../components/ui/Page";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import AdminTable from "./AdminTable";
import { bulkChange } from "./bulk";
import RowMenu from "./RowMenu";

const REASONS = { reported: ["Reported", "bg-danger/12 text-danger"], "few-right": ["Few get it right", "text-medium"], disliked: ["Disliked", "text-medium"], "no-solution": ["No solution", ""], "no-chapter": ["No chapter", ""] };
const PART = 50; // Rows until "Show more"

/** Questions that may have a mistake or miss something, the most urgent first. */
export default function QuestionQuality() {
  const { data, error, reload } = useLoaded("/admin/problems/quality");
  const [reason, setReason] = useState("");
  const [shown, setShown] = useState(PART);
  const all = data?.problems || [];
  const having = (id) => all.filter(({ reasons }) => !id || reasons.includes(id));
  const rows = having(reason);
  const choose = (id) => {
    setReason(id);
    setShown(PART);
  };
  const retire = async ({ _id }) => (await bulkChange([_id], "archive")) && reload();
  const columns = [
    { name: "Question", main: true, cell: ({ _id, title, subject }) => <span className="flex items-center gap-2.5 min-w-0"><span title={subject} className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(subject).color }} /><Link to={`/admin/problems/edit/${_id}`} className="adm-name adm-title min-w-0 truncate">{title}</Link></span> },
    {
      name: "Why it is here", from: "sm", width: 270,
      cell: ({ reasons, reports }) => <span className="flex gap-1.5 overflow-hidden">{reasons.map((id) => <span key={id} className={`tag ${REASONS[id]?.[1] || ""}`}>{REASONS[id]?.[0] || id}{id === "reported" && reports > 1 && ` ${reports} times`}</span>)}</span>,
    },
    { name: "Right", right: true, width: 72, cell: ({ acceptance }) => (acceptance === null ? "–" : `${acceptance}%`) },
    { name: "Answers", from: "md", right: true, width: 90, cell: ({ attempts }) => amount(attempts) },
    { name: "Dislikes", from: "lg", right: true, width: 90, cell: ({ dislikes }) => amount(dislikes) },
    { name: "Actions", tools: true, width: 56, cell: (problem) => <RowMenu label={`Actions for ${problem.title}`} items={[["Edit", Pencil, `/admin/problems/edit/${problem._id}`], ["Open on the site", ArrowUpRight, `/problems/${problem._id}`], ["Retire", Archive, () => retire(problem)]]} /> },
  ];
  return (
    <Page
      width="full" title="Question quality"
      description={`Questions that may have a mistake or miss something.${data ? ` When only ${data.limits.acceptance}% or fewer of at least ${data.limits.attempts} answers are right, the saved answer is often wrong.` : ""}`}
    >
      {all.length > 0 && (
        <div role="group" aria-label="Reason" className="mb-3 flex flex-wrap gap-2">
          {["", ...Object.keys(REASONS)].filter((id) => having(id).length).map((id) => <button key={id} type="button" aria-pressed={reason === id} onClick={() => choose(id)} className="chip">{REASONS[id]?.[0] || "All"} <span className="opacity-70 tabular-nums">{id ? having(id).length : amount(data.total)}</span></button>)}
        </div>
      )}
      <AdminTable
        list={{ rows: rows.slice(0, shown), loading: !data && !error, error, reload }} columns={columns} open={({ _id }) => `/admin/problems/edit/${_id}`} label="Questions that need work"
        empty="No question needs work" emptyText="Reported questions and those without a solution or chapter come here."
      />
      {rows.length > shown && <button type="button" onClick={() => setShown(shown + PART)} className="btn btn-secondary mt-4">Show more</button>}
      {data?.total > all.length && rows.length <= shown && <p className="mt-4 px-1 text-sm text-muted">These are the {plural(all.length, "most urgent question")} of {amount(data.total)}. The others follow when some of them are done.</p>}
    </Page>
  );
}
