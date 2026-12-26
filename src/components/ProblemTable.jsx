import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Lock, Trash2 } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import Difficulty from "./ui/Difficulty";
import { RowsSkeleton } from "./ui/Skeleton";
import StatusRing from "./ui/StatusRing";
import { subjectName, subjectStyle } from "../utils/subjects";

const HighlightText = ({ text, query }) => {
  const wanted = query?.trim();
  if (!wanted) return text;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) =>
    part.toLowerCase() === wanted.toLowerCase() ? <mark key={i} className="rounded-sm bg-brand/25 text-inherit">{part}</mark> : part
  );
};

export default function ProblemTable({ problems, loading, searchQuery, onRemove }) {
  const { user } = useContext(AuthContext);
  const [solvedIds, setSolvedIds] = useState(new Set());

  // The library sends a status with every row; saved lists do not.
  const needsSolved = Boolean(user?._id) && problems.some((p) => p.status === undefined);
  useEffect(() => {
    if (!needsSolved) return;
    api.get("/users/me/solved")
      .then((res) => setSolvedIds(new Set(res.data.map(String))))
      .catch((err) => console.error("Failed to fetch solved problems", err));
  }, [needsSolved]);

  if (loading) return <div className="card overflow-hidden"><RowsSkeleton rows={10} /></div>;
  if (!problems.length) return null;
  const hasSubjects = problems.some((p) => p.subject);

  return (
    <div className="card overflow-hidden">
      <table className="table">
        <thead>
          <tr>
            <th className="w-12 !pr-0"><span className="sr-only">Status</span></th>
            <th>Title</th>
            {hasSubjects && <th className="hidden md:table-cell w-32">Subject</th>}
            <th className="hidden sm:table-cell w-28 text-right">Acceptance</th>
            <th className="w-32">Difficulty</th>
            {onRemove && <th className="w-12"><span className="sr-only">Remove</span></th>}
          </tr>
        </thead>
        <tbody>
          {problems.map((problem) => (
            <tr key={problem._id} className="group">
              <td className="!pr-0"><span className="flex"><StatusRing status={problem.status === "solved" || solvedIds.has(problem._id) ? "solved" : problem.status} /></span></td>
              <td className="!p-0">
                <Link to={`/problems/${problem._id}`} className="flex items-center gap-2 px-3.5 py-3 font-medium">
                  <span className="min-w-0">
                    <span className="group-hover:underline decoration-line underline-offset-4"><HighlightText text={problem.title} query={searchQuery} /></span>
                    {problem.subject && <span className="md:hidden block text-[13px] font-normal text-faint">{subjectName(problem.subject)}</span>}
                  </span>
                  {problem.isPremium && <Lock size={13} className="text-brand-text shrink-0" aria-label="Premium problem" />}
                  {problem.exam && <span className="tag hidden md:inline-flex">{[problem.exam, problem.examYear].filter(Boolean).join(" ")}</span>}
                </Link>
              </td>
              {hasSubjects && (
                <td className="hidden md:table-cell text-muted">
                  {problem.subject && <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />{subjectName(problem.subject)}</span>}
                </td>
              )}
              <td className="hidden sm:table-cell text-right !normal-nums text-muted">{problem.acceptance == null ? "–" : `${problem.acceptance}%`}</td>
              <td><Difficulty level={problem.difficulty} /></td>
              {onRemove && (
                <td className="!p-0 text-center">
                  <button onClick={() => onRemove(problem)} aria-label={`Remove ${problem.title} from this list`} className="icon-btn hover:!text-danger"><Trash2 size={16} /></button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
