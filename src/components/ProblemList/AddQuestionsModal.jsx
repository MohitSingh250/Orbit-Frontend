import { useState, useEffect } from "react";
import { X, Search, Check, Loader2 } from "lucide-react";
import api from "../../api";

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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col max-h-[85vh] text-[var(--text-primary)]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-primary)]">
          <h2 className="text-lg font-semibold">Add Questions</h2>
          <button 
            onClick={onClose}
            aria-label="Close"
            className="p-1 hover:bg-[var(--bg-tertiary)] rounded-md transition-colors text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 py-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] group-focus-within:text-[var(--text-primary)] transition-colors" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search questions"
              className="w-full bg-[var(--bg-tertiary)] border border-transparent rounded-lg pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-1 focus:ring-[#ffa116] transition-all"
            />
          </div>
        </div>

        {/* List Content */}
        <div 
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-2 pb-4 custom-scrollbar"
        >
          <div className="flex flex-col gap-0.5">
            {problems.map((problem, index) => {
              const isAdded = existingProblemIds.includes(problem._id);
              const isSelected = selectedIds.includes(problem._id);
              
              return (
                <button
                  type="button"
                  key={problem._id}
                  disabled={isAdded}
                  aria-pressed={isSelected}
                  onClick={() => toggleSelect(problem._id)}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all cursor-pointer group ${
                    isAdded 
                      ? "opacity-40 cursor-not-allowed" 
                      : isSelected 
                        ? "bg-[var(--bg-tertiary)]" 
                        : "hover:bg-[var(--bg-tertiary)]"
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      {isAdded && <Check size={14} className="text-[#2cbb5d] shrink-0" />}
                      <span className="text-[14px] font-medium truncate">
                        {index + 1}. {problem.title}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 shrink-0">
                    <span className={`text-[12px] font-medium ${
                      problem.difficulty === 'easy' ? 'text-[#00af9b]' :
                      problem.difficulty === 'medium' ? 'text-[#ffb800]' :
                      'text-[#ff2d55]'
                    }`}>
                      {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                    </span>
                    
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                      isAdded 
                        ? "bg-[#2cbb5d] border-[#2cbb5d] text-white"
                        : isSelected
                          ? "bg-[#ffa116] border-[#ffa116] text-white"
                          : "border-[var(--text-tertiary)] group-hover:border-[var(--text-tertiary)]"
                    }`}>
                      {(isAdded || isSelected) && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                </button>
              );
            })}

            {loading && (
              <div className="flex items-center justify-center py-6 text-[var(--text-tertiary)]">
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                <span className="text-sm">Loading...</span>
              </div>
            )}

            {!loading && problems.length === 0 && (
              <div className="text-center py-20 text-[var(--text-tertiary)] text-sm">
                No questions found.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-primary)] flex items-center justify-end gap-3 bg-[var(--bg-secondary)] rounded-b-xl">
          <button
            onClick={handleAdd}
            disabled={selectedIds.length === 0 || saving}
            className="px-4 py-1.5 rounded-lg text-sm font-semibold bg-[var(--bg-tertiary)] text-[var(--text-primary)] hover:bg-[var(--border-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {saving ? "Adding..." : `Add to List${selectedIds.length ? ` (${selectedIds.length})` : ""}`}
          </button>
        </div>
      </div>
    </div>
  );
}
