import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, RotateCcw, XCircle } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import { istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";

const TABS = [["due", "Due now", RotateCcw], ["upcoming", "Coming up", CalendarClock], ["mistakes", "Unsolved mistakes", XCircle]];
const EMPTY = {
  due: "Nothing to revise right now. Problems you get wrong come back here the next day.",
  upcoming: "No revision is planned yet.",
  mistakes: "No unsolved mistakes. Well done!",
};

const inDays = (date) => {
  const days = Math.round((new Date(istDay(date)) - new Date(istDay())) / 86400000);
  return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
};

/** Filled dots are the rounds already passed. */
function Rounds({ stage, stages }) {
  return (
    <span className="flex items-center gap-1" title={`${stage} of ${stages} rounds done`} aria-label={`${stage} of ${stages} rounds done`}>
      {Array.from({ length: stages }, (_, i) => <i key={i} className={`w-2 h-2 rounded-full ${i < stage ? "bg-[var(--color-success)]" : "bg-[var(--bg-tertiary)] border border-[var(--border-primary)]"}`} />)}
    </span>
  );
}

export default function Revision() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("due");

  useEffect(() => {
    api.get("/users/me/reviews").then((res) => setData(res.data)).catch((err) => setError(errorMessage(err, "Could not load your revision list")));
  }, []);

  if (error) return <EmptyState title="Revision unavailable" text={error} />;
  if (!data) return <Spinner />;
  const rows = data[tab];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Revision</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-xl">A problem you get wrong comes back after 1, 3, 7, 15 and 30 days. Answer it correctly each time and it leaves the list.</p>
        </div>
        {data.due.length > 0 && <Link to={`/problems/${data.due[0].problem._id}`} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] text-[#1a1a1a]">Start revision <ArrowRight size={16} /></Link>}
      </div>

      <div role="tablist" className="flex gap-2 overflow-x-auto pb-1 mb-3">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium ${tab === id ? "bg-[var(--bg-tertiary)]" : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"}`}>
            <Icon size={16} /> {label} <span className="text-xs text-[var(--text-tertiary)]">{data[id].length}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-[var(--bg-secondary)] p-2">
        {rows.length === 0 && <p className="py-12 px-4 text-center text-sm text-[var(--text-tertiary)]">{EMPTY[tab]}</p>}
        {rows.map((row) => (
          <Link key={row.problem._id} to={`/problems/${row.problem._id}`} className="flex items-center gap-4 px-3 py-3 rounded-lg odd:bg-[var(--bg-tertiary)]/40 hover:bg-[var(--bg-tertiary)]">
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-medium truncate">{row.problem.title}</span>
              <span className="block text-xs text-[var(--text-tertiary)] truncate">{[row.problem.subject, row.problem.topics?.[0]].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="text-xs capitalize" style={{ color: `var(--color-${row.problem.difficulty})` }}>{row.problem.difficulty}</span>
            {tab === "mistakes" ? (
              <span className="w-20 text-right text-xs text-[var(--text-tertiary)]">{row.attempts} {row.attempts === 1 ? "try" : "tries"}</span>
            ) : (
              <>
                <Rounds stage={row.stage} stages={row.stages} />
                {tab === "upcoming" && <span className="w-20 text-right text-xs text-[var(--text-tertiary)]">{inDays(row.dueAt)}</span>}
              </>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
