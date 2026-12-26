import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import api from "../api";
import { subjectStyle } from "../utils/subjects";
import Modal from "./ui/Modal";

/** The topics with the most problems. Picking one filters the problem list. */
export default function ImportantChapters({ isMobileModal = false, onClose, activeTopic, onSelect }) {
  const [topics, setTopics] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/problems/topics")
      .then((res) => setTopics(res.data))
      .catch((err) => console.error("Could not load chapters:", err));
  }, []);

  const chapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => t.label.toLowerCase().includes(q)).slice(0, 12);
  }, [topics, search]);

  const content = (
    <>
      <div className="relative mb-2">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search chapters" placeholder="Search chapters" className="input !pl-9" />
      </div>
      <ul className="-mx-2">
        {chapters.length === 0 && <li className="px-2 py-3 hint">No chapters found</li>}
        {chapters.map((chapter) => (
          <li key={chapter.id}>
            <button
              onClick={() => {
                onSelect?.(activeTopic === chapter.id ? "" : chapter.id);
                onClose?.();
              }}
              aria-pressed={activeTopic === chapter.id}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm text-left text-muted hover:bg-fill hover:text-ink aria-pressed:bg-fill aria-pressed:text-ink aria-pressed:font-semibold transition-colors"
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: subjectStyle(chapter.subject).color }} title={chapter.subject} />
              <span className="flex-1 truncate">{chapter.label}</span>
              <span className="text-xs text-faint tabular-nums">{chapter.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );

  if (isMobileModal) return <Modal open onClose={onClose} title="Important chapters">{content}</Modal>;
  return (
    <section className="card p-4">
      <h2 className="mb-3 text-[15px]">Important chapters</h2>
      {content}
    </section>
  );
}
