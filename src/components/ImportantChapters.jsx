import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { subjectStyle } from "../utils/subjects";
import { weightText } from "../utils/syllabus";
import Modal from "./ui/Modal";

/** The chapters JEE Main asks most, with their problems on Orbit. Picking one filters the problem list. */
export default function ImportantChapters({ chapters, isMobileModal = false, onClose, active, onSelect }) {
  const [search, setSearch] = useState("");

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (chapters || []).filter((c) => c.questions > 0 && c.name.toLowerCase().includes(q)).sort((a, b) => (b.perPaper || 0) - (a.perPaper || 0)).slice(0, 12);
  }, [chapters, search]);

  const content = (
    <>
      <div className="relative mb-2">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search chapters" placeholder="Search chapters" className="input !pl-9" />
      </div>
      <ul className="-mx-2">
        {chapters && shown.length === 0 && <li className="px-2 py-3 hint">No chapters found</li>}
        {shown.map((chapter) => (
          <li key={chapter.id}>
            <button
              onClick={() => {
                onSelect(active === chapter.id ? "" : chapter.id);
                onClose?.();
              }}
              aria-pressed={active === chapter.id} title={weightText(chapter.perPaper)}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-left text-muted hover:bg-fill hover:text-ink aria-pressed:bg-fill aria-pressed:text-ink aria-pressed:font-semibold transition-colors"
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: subjectStyle(chapter.subject).color }} title={chapter.subject} />
              <span className="flex-1 truncate">{chapter.name}</span>
              <span className="text-xs text-faint tabular-nums">{chapter.questions}</span>
            </button>
          </li>
        ))}
      </ul>
      <Link to="/syllabus" className="mt-3 inline-block text-[13px] font-semibold text-muted hover:text-ink">Open the whole syllabus</Link>
    </>
  );

  if (isMobileModal) return <Modal open onClose={onClose} title="Important chapters" description="The ones JEE Main asks most come first.">{content}</Modal>;
  return (
    <section className="card p-4">
      <h2 className="text-[15px]">Important chapters</h2>
      <p className="mb-3 text-[13px] text-faint">The ones JEE Main asks most come first.</p>
      {content}
    </section>
  );
}
