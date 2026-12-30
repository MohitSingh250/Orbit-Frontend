import { ChevronLeft, ChevronRight, List, Lock } from "lucide-react";
import { subjectStyle } from "../../utils/subjects";

/** What hangs out of the book: a satin ribbon for every subject, and the way to the next page. `page` is -1 while a small screen shows the contents. */
export default function Below({ subjects, subject, page, count, single, onSubject, onPage }) {
  return (
    <div className="nb-below" data-many={subjects.length > 3 || undefined}>
      <p className="nb-private"><Lock size={14} aria-hidden="true" />Only you can see your notes.</p>
      {subjects.length > 0 && (
        <nav className="nb-ribbons" aria-label="Subjects">
          {subjects.map(([name, notes], i) => (
            <button key={name} type="button" onClick={() => onSubject(name)} aria-current={name === subject ? "true" : undefined} style={{ "--subject": subjectStyle(name).color, "--i": i % 4 }}>
              <span className="nb-ribbon" aria-hidden="true"><i /></span>
              <span>{name} <b>{notes}</b></span>
            </button>
          ))}
        </nav>
      )}
      <div className="nb-pager">
        {single && page >= 0 && <button type="button" onClick={() => onPage(-1)} className="btn btn-ghost btn-sm nb-home"><List size={16} aria-hidden="true" />Contents</button>}
        <button type="button" onClick={() => onPage(page - 1)} disabled={page <= (single ? -1 : 0)} aria-label="Previous page" className="icon-btn"><ChevronLeft size={18} /></button>
        <span aria-live="polite">{page < 0 ? "Contents" : `Page ${page + 1} of ${count}`}</span>
        <button type="button" onClick={() => onPage(page + 1)} disabled={page >= count - 1} aria-label="Next page" className="icon-btn"><ChevronRight size={18} /></button>
      </div>
    </div>
  );
}
