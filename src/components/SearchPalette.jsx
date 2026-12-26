import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import api from "../api";

const PAGES = [
  ["Problems", "/problems"], ["Today's problem", "/daily"], ["Mock tests", "/tests"], ["Revision", "/revision"], ["Contests", "/contests"], ["Leaderboard", "/leaderboard"],
  ["Study plans", "/study-plan"], ["Quests", "/quest"], ["Discuss", "/discuss"], ["My profile", "/dashboard"], ["Progress", "/progress"], ["Notebook", "/notebook"],
  ["My lists", "/list"], ["Store", "/store"], ["Earn coins", "/earn"], ["Settings", "/settings"],
].map(([label, to]) => ({ key: to, label, to }));

/** Search for problems and pages from anywhere. Opens with Ctrl+K or Cmd+K. */
export default function SearchPalette({ open, onOpenChange }) {
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const [problems, setProblems] = useState([]);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange]);

  useEffect(() => {
    if (open && !dialog.current.open) {
      setQuery("");
      setProblems([]);
      dialog.current.showModal();
    }
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);

  const text = query.trim();
  useEffect(() => {
    setSelected(0);
    if (!text) return setProblems([]);
    let current = true;
    const timer = setTimeout(() => {
      api.get("/problems", { params: { q: text, limit: 8 } })
        .then((res) => current && setProblems(res.data.problems.map((p) => ({ key: p._id, label: p.title, note: p.subject, to: `/problems/${p._id}` }))))
        .catch(() => current && setProblems([]));
    }, 200);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);

  const pages = PAGES.filter((p) => p.label.toLowerCase().includes(text.toLowerCase()));
  const items = text ? [...problems, ...pages] : pages.slice(0, 8);
  const choose = (item) => {
    if (!item) return;
    onOpenChange(false);
    navigate(item.to);
  };

  return (
    <dialog
      ref={dialog} aria-label="Search" onClose={() => onOpenChange(false)} onClick={(e) => e.target === dialog.current && onOpenChange(false)}
      className="mx-auto mt-[12vh] w-[min(94vw,560px)] rounded-xl p-0 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-primary)] shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-center gap-3 px-4 border-b border-[var(--border-primary)]">
        <Search size={18} className="text-[var(--text-tertiary)] shrink-0" />
        <input
          autoFocus value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search problems and pages" placeholder="Search problems and pages"
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (step && items.length) {
              e.preventDefault();
              setSelected((selected + step + items.length) % items.length);
            }
            if (e.key === "Enter") choose(items[selected]);
          }}
          className="flex-1 min-w-0 py-4 bg-transparent outline-none text-sm"
        />
        <kbd className="hidden sm:block text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]">Esc</kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2">
        {items.map((item, i) => (
          <li key={item.key}>
            <button onClick={() => choose(item)} onPointerMove={() => setSelected(i)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm ${i === selected ? "bg-[var(--bg-tertiary)]" : ""}`}>
              <span className="flex-1 truncate">{item.label}</span>
              <span className="text-xs text-[var(--text-tertiary)]">{item.note || "Page"}</span>
              <ArrowRight size={14} className={i === selected ? "text-[var(--text-secondary)]" : "opacity-0"} />
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="py-8 text-center text-sm text-[var(--text-tertiary)]">Nothing found</li>}
      </ul>
    </dialog>
  );
}
