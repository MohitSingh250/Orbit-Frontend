import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle2, FileText, ThumbsUp } from "lucide-react";
import api from "../../api";

const TABS = [["solved", "Recently solved", CheckCircle2], ["solutions", "Solutions", FileText]];
const ago = (date) => formatDistanceToNow(new Date(date), { addSuffix: true });

function Rows({ rows, empty }) {
  if (rows.length === 0) return <p className="py-10 text-center text-sm text-[var(--text-tertiary)]">{empty}</p>;
  return rows.map(({ key, to, title, note, date, votes }) => (
    <Link key={key} to={to} className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-lg odd:bg-[var(--bg-tertiary)]/50 hover:bg-[var(--bg-tertiary)]">
      <span className="min-w-0">
        <span className="block text-sm font-medium truncate">{title}</span>
        {note && <span className="block text-xs text-[var(--text-tertiary)] truncate">{note}</span>}
      </span>
      <span className="flex items-center gap-4 text-xs text-[var(--text-tertiary)] shrink-0">
        {votes !== undefined && <span className="flex items-center gap-1"><ThumbsUp size={12} /> {votes}</span>}
        {ago(date)}
      </span>
    </Link>
  ));
}

export default function RecentActivity({ userId, solved = [] }) {
  const [tab, setTab] = useState("solved");
  const [solutions, setSolutions] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (tab !== "solutions" || solutions) return;
    let current = true;
    setFailed(false);
    api.get(`/users/${userId}/solutions`)
      .then((res) => current && setSolutions(res.data))
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [tab, userId, solutions]);

  return (
    <>
      <div role="tablist" className="flex gap-2 mb-3">
        {TABS.map(([id, label, Icon]) => (
          <button
            key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${tab === id ? "bg-[var(--bg-tertiary)] text-[var(--text-primary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"}`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>
      {tab === "solved" && (
        <Rows empty="Nothing solved yet" rows={solved.slice(0, 15).map((p) => ({ key: p._id, to: `/problems/${p._id}`, title: p.title, date: p.solvedAt }))} />
      )}
      {tab === "solutions" && (failed ? (
        <p className="py-10 text-center text-sm text-[var(--text-tertiary)]">Could not load the solutions.</p>
      ) : solutions ? (
        <Rows empty="No solutions shared yet" rows={solutions.map((s) => ({ key: s._id, to: `/problems/${s.problem._id}?tab=solutions`, title: s.title, note: s.problem.title, date: s.createdAt, votes: s.upvotes }))} />
      ) : (
        <p className="py-10 text-center text-sm text-[var(--text-tertiary)]">Loading…</p>
      ))}
    </>
  );
}
