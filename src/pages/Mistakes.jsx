import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Check, CircleDashed } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import MistakeDeck from "../components/Mistakes/MistakeDeck";
import Bar from "../components/ui/Bar";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import useStartPractice from "../hooks/useStartPractice";
import { errorMessage } from "../utils/errors";
import { plural, timeAgo } from "../utils/format";
import { REASON_LIST } from "../utils/mistakes";
import { subjectStyle } from "../utils/subjects";
import { shortName } from "../utils/syllabus";

const PAGE = 10;
const ALL_REASONS = [...REASON_LIST, { id: "none", label: "No reason yet" }];
const reasonOf = (item) => item.reason || "none";

const byCount = (items, keyOf) => {
  const counts = new Map();
  for (const item of items) if (keyOf(item)) counts.set(keyOf(item), (counts.get(keyOf(item)) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
};

/** How often every reason comes up, in a fixed order so that the student sees them grow. A click shows only its mistakes in the list. */
function Reasons({ items, contests, reason, onPick }) {
  const counts = new Map(byCount(items, reasonOf));
  const rows = ALL_REASONS.map((r) => ({ ...r, count: counts.get(r.id) || 0, marks: contests?.byReason[r.id] || 0 }));
  const sorted = rows.filter((r) => r.id !== "none");
  const most = Math.max(1, ...sorted.map((r) => r.count));
  const main = most > 1 && sorted.find((r) => r.count === most);
  return (
    <section aria-label="Why you lose marks" className="card flex flex-col p-4 sm:p-5">
      <h2 className="min-h-[36px] flex items-center text-lg">Why you lose marks</h2>
      <ul className="mt-1">
        {rows.map((r) => {
          const quiet = r.id === "none";
          const Icon = r.Icon || CircleDashed;
          return (
            <li key={r.id}>
              <button type="button" aria-pressed={reason === r.id} disabled={!r.count} onClick={() => onPick(reason === r.id ? null : r.id)} className="w-[calc(100%+20px)] -mx-2.5 px-2.5 py-2 flex items-center gap-3 rounded-xl text-left enabled:hover:bg-fill/60 aria-pressed:!bg-fill disabled:cursor-default transition-colors">
                <Icon size={17} aria-hidden="true" className={`shrink-0 ${main?.id === r.id ? "text-brand-text" : "text-faint"}`} />
                <span className="flex-1 min-w-0">
                  <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                    <span className={quiet || !r.count ? "text-muted" : "font-medium"}>{r.label}</span>
                    <span className="text-muted whitespace-nowrap"><b key={r.count} className="animate-pop inline-block font-semibold text-ink tabular-nums">{r.count}</b>{r.marks > 0 && <span className="text-danger">, {plural(r.marks, "mark")} lost</span>}</span>
                  </span>
                  {!quiet && <Bar value={r.count / most} color={main?.id === r.id ? undefined : "var(--text-tertiary)"} label={plural(r.count, "mistake")} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {contests && contests.total > 0 && (
        <p className="mt-auto pt-3 border-t border-line-soft text-[13px] text-muted">
          Wrong answers cost you <b className="font-semibold text-ink">{plural(contests.total, "mark")}</b> in your last {contests.contests === 1 ? "contest" : `${contests.contests} contests`}, counting the negative marks.
        </p>
      )}
    </section>
  );
}

function Row({ item, onReason }) {
  const { problem, chapter, wrong, solved, lastWrongAt, reason } = item;
  return (
    <li className="flex items-center gap-x-4 px-4 sm:px-5 py-2.5">
      <Link to={`/problems/${problem._id}`} className="group flex-1 min-w-0">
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
        <select value={reason || ""} onChange={(e) => onReason(item, e.target.value || null)} className={`input !w-[124px] !min-h-[36px] !py-1 !text-[13px] ${reason ? "font-medium" : "!text-faint"}`}>
          <option value="">No reason</option>
          {REASON_LIST.map(({ id, short }) => <option key={id} value={id}>{short}</option>)}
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
  const chapters = byCount(items, (i) => i.chapter?.id).slice(0, 8).map(([id, count]) => ({ id, count, ...items.find((i) => i.chapter?.id === id) }));
  const unsolved = items.filter((i) => !i.solved).length;

  return (
    <Page
      title="Mistake log" description="Every question you got wrong, and why. Find the reason that comes up most, and you know what to change."
      actions={unsolved > 0 && <button type="button" disabled={starting} onClick={() => start({ source: "mistakes", chapters: chapter ? [chapter] : [] })} className="btn btn-primary">Practise unsolved ones <ArrowRight size={16} /></button>}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <MistakeDeck items={items} onReason={saveReason} />
        <Reasons items={items} contests={contests} reason={reason} onPick={(id) => filter(() => setReason(id))} />
      </div>

      <section aria-label="Mistakes" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="mr-auto text-lg">{reason ? ALL_REASONS.find((r) => r.id === reason).label : "All mistakes"} <span className="text-[15px] font-normal text-faint tabular-nums">{rows.length}</span></h2>
          {(reason || chapter || open) && (
            <button
              type="button" className="btn btn-sm btn-ghost"
              onClick={() => filter(() => {
                setReason(null);
                setChapter(null);
                setOpen(false);
              })}
            >
              Clear filters
            </button>
          )}
          <button type="button" aria-pressed={open} onClick={() => filter(() => setOpen(!open))} className="chip">Not solved since <span className="opacity-80 tabular-nums">{unsolved}</span></button>
        </div>
        {chapters.length > 1 && (
          <div role="group" aria-label="Chapters with the most mistakes" className="mb-3 flex gap-2 overflow-x-auto no-scrollbar chip-row">
            {chapters.map(({ id, count, chapter: { name }, problem }) => (
              <button key={id} type="button" aria-pressed={chapter === id} onClick={() => filter(() => setChapter(chapter === id ? null : id))} className="chip shrink-0">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />{shortName({ id, name })} <span className="opacity-80 tabular-nums">{count}</span>
              </button>
            ))}
          </div>
        )}
        <div className="card overflow-hidden">
          {rows.length === 0 && <EmptyState compact title="Nothing here" text="No mistake matches these filters." />}
          <ul className="divide-y divide-line-soft">{rows.slice(0, limit).map((item) => <Row key={item.problem._id} item={item} onReason={saveReason} />)}</ul>
          {rows.length > limit && (
            <button type="button" onClick={() => setLimit(limit + 2 * PAGE)} className="w-full py-3.5 border-t border-line-soft text-sm font-semibold text-muted hover:text-ink hover:bg-fill/60 transition-colors">Show more ({rows.length - limit} left)</button>
          )}
        </div>
      </section>
    </Page>
  );
}
