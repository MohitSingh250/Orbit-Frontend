import { ChevronLeft, ChevronRight } from "lucide-react";

/** Previous and next. `pages` is left out when the server only says whether there is more. */
export default function Pager({ page, pages, hasMore = page < pages, onChange, className = "" }) {
  if (page === 1 && !hasMore) return null;
  return (
    <nav aria-label="Pages" className={`flex items-center justify-center gap-3 text-sm ${className}`}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className="btn btn-sm btn-secondary"><ChevronLeft size={15} /> Previous</button>
      <span className="text-muted tabular-nums">Page {page}{pages ? ` of ${pages}` : ""}</span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={!hasMore} className="btn btn-sm btn-secondary">Next <ChevronRight size={15} /></button>
    </nav>
  );
}
