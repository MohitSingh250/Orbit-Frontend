import { useState, useEffect } from "react";
import { Check, Search } from "lucide-react";
import api from "../../api";
import EmptyState from "../EmptyState";
import Spinner from "../Spinner";
import Difficulty from "../ui/Difficulty";
import Modal from "../ui/Modal";
import { plural } from "../../utils/format";

export default function AddQuestionsModal({ onClose, onAdd, existingProblemIds = [] }) {
  const [search, setSearch] = useState("");
  const [problems, setProblems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [moreData, setMoreData] = useState(true);
  const pageSize = 20;

  useEffect(() => {
    let current = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get("/problems", { params: { q: search.trim() || undefined, page, limit: pageSize } });
        const found = Array.isArray(res.data) ? res.data : res.data.problems || [];
        if (!current) return;
        setProblems((prev) => (page === 1 ? found : [...prev, ...found]));
        setMoreData(found.length === pageSize);
      } catch (err) {
        console.error("Error fetching problems:", err);
        if (current) setMoreData(false);
      } finally {
        if (current) setLoading(false);
      }
    }, page === 1 && search ? 300 : 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [search, page]);

  const handleScroll = ({ currentTarget: { scrollTop, scrollHeight, clientHeight } }) => {
    if (!loading && moreData && scrollTop + clientHeight >= scrollHeight - 20) setPage(page + 1);
  };

  const handleAdd = async () => {
    setSaving(true);
    try {
      await onAdd(selectedIds);
    } finally {
      setSaving(false);
    }
  };

  const toggleSelect = (id) => {
    if (existingProblemIds.includes(id)) return;
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <Modal
      open onClose={onClose} title="Add questions" bodyClassName="flex flex-col"
      footer={(
        <>
          <span className="mr-auto text-sm text-muted">{selectedIds.length ? `${plural(selectedIds.length, "question")} chosen` : "Choose one or more"}</span>
          <button onClick={onClose} className="btn btn-ghost">Cancel</button>
          <button onClick={handleAdd} disabled={selectedIds.length === 0 || saving} className="btn btn-primary">{saving ? "Adding…" : "Add to list"}</button>
        </>
      )}
    >
      <div className="relative m-4 mb-2 shrink-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={16} />
        <input
          type="search" aria-label="Search questions" value={search} placeholder="Search questions" className="input !pl-9"
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <div onScroll={handleScroll} className="h-[46dvh] overflow-y-auto px-2 pb-2">
        {problems.map((problem) => {
          const isAdded = existingProblemIds.includes(problem._id);
          const isSelected = selectedIds.includes(problem._id);
          return (
            <button key={problem._id} type="button" disabled={isAdded} aria-pressed={isSelected} onClick={() => toggleSelect(problem._id)} className="menu-item disabled:opacity-50 aria-pressed:bg-fill aria-pressed:text-ink">
              <span className={`bubble !w-5 !h-5 ${isSelected ? "!bg-brand !border-brand !text-brand-ink" : isAdded ? "!bg-success !border-success !text-canvas" : ""}`}>{(isAdded || isSelected) && <Check size={12} strokeWidth={3.5} />}</span>
              <span className="flex-1 min-w-0 truncate">{problem.title}</span>
              {isAdded ? <span className="text-[13px] text-faint">In the list</span> : <Difficulty level={problem.difficulty} />}
            </button>
          );
        })}
        {loading && <Spinner className="py-6" size={26} />}
        {!loading && problems.length === 0 && <EmptyState compact title="No questions found" text="Try another word." />}
      </div>
    </Modal>
  );
}
