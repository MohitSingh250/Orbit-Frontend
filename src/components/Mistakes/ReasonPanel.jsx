import { useState } from "react";
import { ArrowRight, Check, CircleDashed } from "lucide-react";
import usePlans from "../../hooks/usePlans";
import usePremium from "../../hooks/usePremium";
import useStartPractice from "../../hooks/useStartPractice";
import { countBy, idOf, LINES } from "./log";
import MistakeRow from "./MistakeRow";

const PAGE = 5;
const MOST = 30; // Questions in a set with Premium, as on the practice page

/** What unfolds below a line of the list: what helps, a set of the unsolved questions, and the questions themselves. */
export default function ReasonPanel({ id, items, chapter, left, onFilter, onReason, onSort, onMend }) {
  const { start, starting } = useStartPractice();
  const { premium } = usePremium();
  const { data: plans } = usePlans();
  const [limit, setLimit] = useState(PAGE);
  const mixed = id === "all" || id === "none";

  const inChapter = items.filter((i) => !chapter || i.chapter?.id === chapter);
  const unsolved = inChapter.filter((i) => !i.solved);
  const rows = left ? unsolved : inChapter;
  const chapters = countBy(items, (i) => i.chapter?.id).map(([key, count]) => ({ id: key, count, name: items.find((i) => i.chapter?.id === key).chapter.name }));

  // A set only holds what this student may open, and not more than the server allows.
  const ready = unsolved.filter((i) => premium || !i.problem.isPremium);
  const size = Math.min(ready.length, premium ? MOST : plans?.free.setSize || 15);
  const practise = () => {
    // A server that does not know `reason` takes the mistakes of these chapters.
    const own = ready.every((i) => i.chapter) ? [...new Set(ready.map((i) => i.chapter.id))] : [];
    start({ source: "mistakes", size, chapters: chapter ? [chapter] : id === "all" ? [] : own, ...(id !== "all" && { reason: id }) });
  };
  const filter = (change) => {
    setLimit(PAGE);
    onFilter({ chapter, left, ...change });
  };

  return (
    <div className="mk-panel">
      <p className="mk-tip">{LINES[id].tip}</p>
      <div className="mk-actions">
        {id === "none" && <button type="button" className="btn btn-primary" onClick={onSort}><CircleDashed size={16} aria-hidden="true" /> Sort {items.length > 1 ? `${items.length} one by one` : "this one"}</button>}
        {size > 0 && (
          <button
            type="button" className={`btn ${id === "none" ? "btn-secondary" : "btn-primary"}`} disabled={starting} onClick={practise}
            onPointerEnter={() => onMend(true)} onPointerLeave={() => onMend(false)} onFocus={() => onMend(true)} onBlur={() => onMend(false)}
          >
            Practise {size < ready.length ? `${size} of ${ready.length}` : size} unsolved <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        {!unsolved.length && <p className="mk-solved"><Check size={16} strokeWidth={3} aria-hidden="true" /> All of them are solved since</p>}
      </div>
      {items.length > 1 && (
        <div className="mk-filter">
          {chapters.length > 1 && (
            <label>
              <span className="sr-only">Chapter</span>
              <select className="input" value={chapter} onChange={(e) => filter({ chapter: e.target.value })}>
                <option value="">All chapters</option>
                {chapters.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.count})</option>)}
              </select>
            </label>
          )}
          <button type="button" className="chip" aria-pressed={left} onClick={() => filter({ left: !left })}>Not solved since <span className="tabular-nums">{unsolved.length} of {inChapter.length}</span></button>
          {(chapter || left) && <button type="button" className="btn btn-sm btn-ghost" onClick={() => filter({ chapter: "", left: false })}>Clear</button>}
        </div>
      )}
      <ul className="mk-rows">{rows.slice(0, limit).map((item) => <MistakeRow key={idOf(item)} item={item} mixed={mixed} onReason={onReason} />)}</ul>
      {!rows.length && <p className="mk-none">No mistake matches these filters.</p>}
      {rows.length > limit && <button type="button" className="mk-more" onClick={() => setLimit(limit + 4 * PAGE)}>Show {Math.min(rows.length - limit, 4 * PAGE)} more</button>}
    </div>
  );
}
