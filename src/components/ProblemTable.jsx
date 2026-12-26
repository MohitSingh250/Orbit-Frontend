import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { CheckCircle2, Circle, CircleDot, Lock, Trash2 } from 'lucide-react';

const HighlightText = ({ text, query }) => {
  if (!query || !query.trim()) return text;
  
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <span>
      {parts.map((part, i) => 
        part.toLowerCase() === query.trim().toLowerCase() ? (
          <mark key={i} className="bg-[var(--brand-orange)]/30 text-[var(--brand-orange)] rounded-sm px-0.5">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </span>
  );
};

export default function ProblemTable({ problems, loading, searchQuery, onRemove }) {
  const { user } = useContext(AuthContext);
  const [solvedIds, setSolvedIds] = useState(new Set());
  // The library sends a status with every row; saved lists do not.
  const needsSolved = Boolean(user?._id) && problems.some((p) => p.status === undefined);

  useEffect(() => {
    const fetchSolved = async () => {
      if (!needsSolved) return;
      try {
        const res = await api.get("/users/me/solved");
        setSolvedIds(new Set(res.data.map(String)));
      } catch (err) {
        console.error("Failed to fetch solved problems", err);
      }
    };
    fetchSolved();
  }, [needsSolved]);

  const getDifficultyColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'hard': return 'text-[var(--color-hard)]';
      case 'medium': return 'text-[var(--color-medium)]';
      case 'easy': return 'text-[var(--color-easy)]';
      default: return 'text-[var(--text-secondary)]';
    }
  };

  if (loading && problems.length === 0) {
     return (
        <div className="space-y-2">
           {[...Array(10)].map((_, i) => (
              <div key={i} className="h-12 w-full bg-[var(--bg-secondary)] animate-pulse rounded-md" />
           ))}
        </div>
     );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg bg-transparent">
      <table className="w-full text-left text-sm border-separate border-spacing-y-0.5">
        <thead className="text-[var(--text-secondary)] text-xs uppercase tracking-wider">
          <tr>
            <th className="px-4 py-3 w-12 text-center font-medium border-b border-transparent">Status</th>
            <th className="px-4 py-3 font-medium border-b border-transparent">Title</th>
            <th className="hidden sm:table-cell px-4 py-3 w-24 font-medium border-b border-transparent">Acceptance</th>
            <th className="px-4 py-3 w-24 font-medium border-b border-transparent">Difficulty</th>
            {onRemove && <th className="px-4 py-3 w-12"><span className="sr-only">Remove</span></th>}
          </tr>
        </thead>
        <tbody>
          {problems.map((problem, index) => {
            const isSolved = problem.status === "solved" || solvedIds.has(problem._id);
            const rowBg = index % 2 === 0 ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-primary)]';

            return (
              <tr 
                key={problem._id} 
                className="group transition-colors"
              >
                <td className={`px-4 py-2 text-center rounded-l-lg ${rowBg} transition-colors`}>
                  {isSolved ? (
                    <CheckCircle2 size={16} aria-label="Solved" className="text-[var(--color-success)] mx-auto" />
                  ) : problem.status === "attempted" ? (
                    <CircleDot size={16} aria-label="Attempted" className="text-[var(--color-medium)] mx-auto" />
                  ) : (
                    <Circle size={16} className="text-[var(--text-tertiary)] mx-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </td>
                <td className={`px-4 py-2 font-medium ${rowBg} transition-colors`}>
                  <Link 
                    to={`/problems/${problem._id}`} 
                    className="text-[var(--text-primary)] transition-colors flex items-center gap-2"
                  >
                    <HighlightText text={problem.title} query={searchQuery} />
                    {problem.isPremium && <Lock size={13} className="text-[var(--brand-orange)] shrink-0" aria-label="Premium problem" />}
                    {problem.exam && <span className="hidden md:inline shrink-0 px-1.5 py-0.5 rounded text-[11px] font-normal bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">{[problem.exam, problem.examYear].filter(Boolean).join(" ")}</span>}
                  </Link>
                </td>
                <td className={`hidden sm:table-cell px-4 py-2 text-[var(--text-secondary)] ${rowBg} transition-colors`}>
                  {problem.acceptance == null ? "–" : `${problem.acceptance}%`}
                </td>
                <td className={`px-4 py-2 font-medium ${onRemove ? '' : 'rounded-r-lg'} ${getDifficultyColor(problem.difficulty)} ${rowBg} transition-colors`}>
                  {problem.difficulty?.toLowerCase()}
                </td>
                {onRemove && (
                  <td className={`px-4 py-2 text-center rounded-r-lg ${rowBg} transition-colors`}>
                    <button
                      onClick={() => onRemove(problem)}
                      aria-label={`Remove ${problem.title} from this list`}
                      className="p-1 text-[var(--text-tertiary)] hover:text-[var(--color-hard)]"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
