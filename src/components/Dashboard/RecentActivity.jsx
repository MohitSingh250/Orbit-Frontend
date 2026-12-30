import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, FileText, ThumbsUp } from "lucide-react";
import api from "../../api";
import { timeAgo } from "../../utils/format";
import { RowsSkeleton } from "../ui/Skeleton";
import Tabs from "../ui/Tabs";

const TABS = [["solved", "Recently solved", CheckCircle2], ["solutions", "Solutions", FileText]];

/** `short` shows only five rows on phones. */
function Rows({ rows, empty, short = false }) {
  if (rows.length === 0) return <p className="py-12 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="p-2">
      {rows.map(({ key, to, title, note, date, votes }) => (
        <li key={key} className={`rounded-[10px] odd:bg-fill/60 ${short ? "max-sm:[&:nth-child(n+6)]:hidden" : ""}`}>
          <Link to={to} className="flex items-center justify-between gap-4 px-3 py-2.5 rounded-[10px] hover:bg-fill-hover transition-colors">
            <span className="min-w-0">
              <span className="block text-sm font-medium truncate">{title}</span>
              {note && <span className="block text-[13px] text-faint truncate">{note}</span>}
            </span>
            <span className="flex items-center gap-4 text-[13px] text-faint shrink-0">
              {votes !== undefined && <span className="flex items-center gap-1.5"><ThumbsUp size={13} /> {votes}</span>}
              {timeAgo(date)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function RecentActivity({ userId, solved = [] }) {
  const [tab, setTab] = useState("solved");
  const [solutions, setSolutions] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (tab !== "solutions" || solutions) return undefined;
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
      <Tabs tabs={TABS} active={tab} onChange={setTab} label="Activity" className="px-2 border-b border-line" />
      {tab === "solved" && <Rows short empty="Nothing solved yet" rows={solved.slice(0, 8).map((p) => ({ key: p._id, to: `/problems/${p._id}`, title: p.title, date: p.solvedAt }))} />}
      {tab === "solutions" && (failed ? (
        <p className="py-12 text-center text-sm text-muted">Could not load the solutions.</p>
      ) : solutions ? (
        <Rows empty="No solutions shared yet" rows={solutions.map((s) => ({ key: s._id, to: `/problems/${s.problem._id}?tab=solutions`, title: s.title, note: s.problem.title, date: s.createdAt, votes: s.upvotes }))} />
      ) : (
        <RowsSkeleton rows={4} />
      ))}
    </>
  );
}
