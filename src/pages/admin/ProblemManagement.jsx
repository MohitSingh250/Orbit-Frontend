import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../api";
import Difficulty from "../../components/ui/Difficulty";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import useAdminSearch from "../../hooks/useAdminSearch";
import confirmAction from "../../utils/confirm";
import { TYPE_LABEL } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import AdminPager from "./AdminPager";
import AdminTable, { RowActions } from "./AdminTable";

export default function ProblemManagement() {
  const { search, setSearch, items: problems, setItems: setProblems, total, loading, error, page, pages, setPage } =
    useAdminSearch("/admin/problems", "problems");

  const handleDelete = async (problem) => {
    if (!(await confirmAction({ title: `Delete "${problem.title}"?`, text: "This cannot be undone.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/admin/problems/${problem._id}`);
      setProblems(problems.filter((p) => p._id !== problem._id));
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete problem"));
    }
  };

  return (
    <Page
      title="Problems"
      actions={(
        <>
          <SearchBox value={search} onChange={setSearch} label="Search problems" />
          <Link to="/admin/problems/create" className="btn btn-primary"><Plus size={17} /> New problem</Link>
        </>
      )}
    >
      <AdminTable minWidth="min-w-[820px]" columns={["Title", "Subject", "Answer type", "Difficulty", "Acceptance", "Actions"]} loading={loading} error={error} empty={problems.length === 0 && "No problems found"}>
        {problems.map((problem) => (
          <tr key={problem._id}>
            <td>
              <Link to={`/problems/${problem._id}`} className="font-semibold hover:text-brand-text transition-colors">{problem.title}</Link>
              {problem.isPremium && <span className="tag ml-2">Premium</span>}
            </td>
            <td className="text-muted">{problem.subject || "–"}</td>
            <td className="text-muted">{TYPE_LABEL[problem.inputType] || "–"}</td>
            <td><Difficulty level={problem.difficulty} /></td>
            <td className="text-muted">{problem.acceptance === null ? "No attempts" : `${problem.acceptance}% of ${problem.attempts}`}</td>
            <RowActions>
              <Link to={`/admin/problems/edit/${problem._id}`} title="Edit problem" aria-label="Edit problem" className="icon-btn"><Pencil size={16} /></Link>
              <button onClick={() => handleDelete(problem)} title="Delete problem" aria-label="Delete problem" className="icon-btn hover:!text-danger"><Trash2 size={17} /></button>
            </RowActions>
          </tr>
        ))}
      </AdminTable>
      <AdminPager page={page} pages={pages} total={total} onChange={setPage} />
    </Page>
  );
}
