import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Check } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import useStartPractice from "../hooks/useStartPractice";
import { errorMessage } from "../utils/errors";
import { plural, timeAgo } from "../utils/format";
import { REASON_LIST, REASONS } from "../utils/mistakes";
import { subjectStyle } from "../utils/subjects";

const PAGE = 20;
const ALL_REASONS = [...REASON_LIST, { id: "none", label: "No reason yet" }];
const reasonOf = (item) => item.reason || "none";

const byCount = (items, keyOf) => {
  const counts = new Map();
  for (const item of items) if (keyOf(item)) counts.set(keyOf(item), (counts.get(keyOf(item)) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
};

function Reasons({ items, contests, reason, onPick }) {
  const counts = new Map(byCount(items, reasonOf));
  const rows = ALL_REASONS.map((r) => ({ ...r, count: counts.get(r.id) || 0, marks: contests?.byReason[r.id] || 0 })).filter((r) => r.count || r.marks)
    .sort((a, b) => (a.id === "none") - (b.id === "none") || b.count - a.count || b.marks - a.marks);
  const most = Math.max(1, ...rows.map((r) => r.count));
  const main = rows[0].id !== "none" && rows[0];
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-lg">Why you lose marks</h2>
      <p className="mt-1 mb-4 text-sm text-muted">{main ? `For the first one: ${REASONS[main.id].tip[0].toLowerCase()}${REASONS[main.id].tip.slice(1)}` : "Choose a reason for each mistake in the list, and the pattern shows up here."}</p>
      <ul className="space-y-0.5">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" aria-pressed={reason === r.id} onClick={() => onPick(reason === r.id ? null : r.id)} className="w-[calc(100%+20px)] -mx-2.5 px-2.5 py-2 rounded-xl text-left hover:bg-fill/60 aria-pressed:bg-fill transition-colors">
              <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className={r.id === "none" ? "text-muted" : "font-medium"}>{r.label}</span>
                <span className="text-muted whitespace-nowrap">{r.count}{r.marks > 0 && <span className="text-danger">, {plural(r.marks, "mark")} lost</span>}</span>
              </span>
              <Bar value={r.count / most} color={r.id === "none" ? "var(--text-tertiary)" : "var(--brand-orange)"} label={plural(r.count, "mistake")} />
            </button>
          </li>
        ))}
      </ul>
      {contests && contests.total > 0 && (
        <p className="mt-4 pt-4 border-t border-line-soft text-sm text-muted">
          Wrong answers cost you <b className="font-semibold text-ink">{plural(contests.total, "mark")}</b> in your last {contests.contests === 1 ? "contest" : `${contests.contests} contests`}, counting the negative marks.
        </p>
      )}
    </section>
  );
}

function Row({ item, onReason }) {
  const { problem, chapter, wrong, solved, lastWrongAt, reason } = item;
  return (
    <li className="flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-2.5 px-4 sm:px-5 py-3.5">
      <Link to={`/problems/${problem._id}`} className="group w-full sm:w-auto sm:flex-1 min-w-0">
        <span className="flex items-center gap-2">
          <span className="font-medium truncate group-hover:text-brand-text transition-colors">{problem.title}</span>
          {solved && <span title="Solved since" className="shrink-0 text-success"><Check size={15} strokeWidth={3} aria-label="Solved since" /></span>}
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[13px] text-faint">
          <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />
          <span className="truncate">{chapter?.name || problem.subject || "Other"}, {wrong > 1 ? `wrong ${wrong} times, last ` : ""}{timeAgo(lastWrongAt)}</span>
        </span>
      </Link>
      <label>
        <span className="sr-only">Why {problem.title} went wrong</span>
        <select value={reason || ""} onChange={(e) => onReason(item, e.target.value || null)} className={`input !w-[222px] !text-[13px] ${reason ? "" : "!text-faint"}`}>
          <option value="">What went wrong?</option>
          {REASON_LIST.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </li>
  );
}

export default function Mistakes() {
  const { data, error, setData } = useLoaded("/mistakes");
  const { start, starting } = useStartPractice();
  const [reason, setReason] = useState(null);
  const [chapter, setChapter] = useState(null);
  const [open, setOpen] = useState(false); // Only the ones not solved since
  const [limit, setLimit] = useState(PAGE);

  if (error) return <EmptyState title="Your mistake log did not load" text={error} />;
  if (!data) return <PageSkeleton />;
  const { items, contests } = data;
  if (!items.length) {
    return (
      <EmptyState title="No mistakes yet" text="When you answer a question wrongly, it is kept here with the reason. That shows you what to work on.">
        <Link to="/practice" className="btn btn-primary">Start practising</Link>
      </EmptyState>
    );
  }

  const saveReason = async (item, value) => {
    const change = (next) => setData((old) => ({ ...old, items: old.items.map((i) => (i.problem._id === item.problem._id ? { ...i, reason: next } : i)) }));
    change(value);
    try {
      await api.put(`/mistakes/${item.problem._id}`, { reason: value });
    } catch (err) {
      change(item.reason);
      toast.error(errorMessage(err, "Could not save the reason"));
    }
  };
  const filter = (change) => {
    setLimit(PAGE);
    change();
  };

  const rows = items.filter((i) => (!reason || reasonOf(i) === reason) && (!chapter || i.chapter?.id === chapter) && (!open || !i.solved));
  const chapters = byCount(items, (i) => i.chapter?.id).slice(0, 6).map(([id, count]) => ({ id, count, ...items.find((i) => i.chapter?.id === id) }));
  const unsolved = items.filter((i) => !i.solved).length;

  return (
    <Page
      title="Mistake log" description="Every question you got wrong, and why. Find the reason that comes up most, and you know what to change."
      actions={unsolved > 0 && <button type="button" disabled={starting} onClick={() => start({ source: "mistakes", chapters: chapter ? [chapter] : [] })} className="btn btn-primary">Practise unsolved ones <ArrowRight size={16} /></button>}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start">
        <div className="space-y-4 lg:sticky lg:top-[calc(var(--header-h)+16px)]">
          <Reasons items={items} contests={contests} reason={reason} onPick={(id) => filter(() => setReason(id))} />
          {chapters.length > 1 && (
            <section className="card p-5 sm:p-6">
              <h2 className="mb-3 text-lg">Chapters with the most mistakes</h2>
              <ul>
                {chapters.map(({ id, count, chapter: { name }, problem }) => (
                  <li key={id}>
                    <button type="button" aria-pressed={chapter === id} onClick={() => filter(() => setChapter(chapter === id ? null : id))} className="w-[calc(100%+20px)] -mx-2.5 px-2.5 py-2 flex items-center gap-2.5 rounded-xl text-sm text-left hover:bg-fill/60 aria-pressed:bg-fill aria-pressed:font-semibold transition-colors">
                      <span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />
                      <span className="flex-1 min-w-0 truncate">{name}</span> <span className="text-muted tabular-nums">{count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section aria-label="Mistakes">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button type="button" aria-pressed={!open} onClick={() => filter(() => setOpen(false))} className="chip">All <span className="opacity-60 tabular-nums">{items.length}</span></button>
            <button type="button" aria-pressed={open} onClick={() => filter(() => setOpen(true))} className="chip">Not solved since <span className="opacity-60 tabular-nums">{unsolved}</span></button>
            {(reason || chapter) && (
              <button
                type="button" className="btn btn-sm btn-ghost"
                onClick={() => filter(() => {
                  setReason(null);
                  setChapter(null);
                })}
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="card overflow-hidden">
            {rows.length === 0 && <EmptyState compact title="Nothing here" text="No mistake matches these filters." />}
            <ul className="divide-y divide-line-soft">{rows.slice(0, limit).map((item) => <Row key={item.problem._id} item={item} onReason={saveReason} />)}</ul>
            {rows.length > limit && (
              <button type="button" onClick={() => setLimit(limit + 2 * PAGE)} className="w-full py-3.5 border-t border-line-soft text-sm font-semibold text-muted hover:text-ink hover:bg-fill/60 transition-colors">Show more ({rows.length - limit} left)</button>
            )}
          </div>
        </section>
      </div>
    </Page>
  );
}
