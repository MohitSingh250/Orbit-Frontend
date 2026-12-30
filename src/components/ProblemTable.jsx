import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import Level from "./ui/Level";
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

export default function ProblemTable({ problems, loading, searchQuery }) {
  if (loading) return <div className="card overflow-hidden"><RowsSkeleton rows={10} /></div>;
  if (!problems.length) return null;

  return (
    <div className="card overflow-hidden">
      <table className="table">
        <thead>
          <tr>
            <th className="w-12 !pr-0"><span className="sr-only">Status</span></th>
            <th>Title</th>
            <th className="hidden sm:table-cell w-28 text-right">Acceptance</th>
            <th className="w-36 max-sm:w-32">Level</th>
          </tr>
        </thead>
        <tbody>
          {problems.map((problem) => (
            <tr key={problem._id} className="group">
              <td className="!pr-0"><span className="flex"><StatusRing status={problem.status} /></span></td>
              <td className="!p-0">
                <Link to={`/problems/${problem._id}`} className="block px-3.5 py-2">
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="group-hover:text-brand-text transition-colors"><HighlightText text={problem.title} query={searchQuery} /></span>
                    {problem.isPremium && <Lock size={13} className="text-brand-text shrink-0" aria-label="Premium problem" />}
                    {problem.exam && <span className="tag hidden md:inline-flex">{[problem.exam, problem.examYear].filter(Boolean).join(" ")}</span>}
                  </span>
                  {problem.subject && (
                    <span className="mt-0.5 flex items-center gap-2 text-[13px] text-faint">
                      <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />
                      {[subjectName(problem.subject), problem.topics?.[0]].filter(Boolean).join(", ")}
                    </span>
                  )}
                </Link>
              </td>
              <td className="hidden sm:table-cell text-right !normal-nums text-muted">{problem.acceptance == null ? "–" : `${problem.acceptance}%`}</td>
              <td><Level problem={problem} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
