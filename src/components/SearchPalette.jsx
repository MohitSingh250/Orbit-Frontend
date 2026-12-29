import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { hasPremium } from "../utils/premium";
import { EXPERIMENTS, isOpen } from "./Lab/experiments";

const PAGES = [
  ["Problems", "/problems"], ["Today's problem", "/daily"], ["Syllabus", "/syllabus"], ["Practice sets", "/practice"], ["Revision", "/revision"], ["Formula cards", "/cards"], ["Experiments", "/lab"], ["Mistake log", "/mistakes"], ["Contests", "/contests"], ["Leaderboard", "/leaderboard"],
  ["Study plans", "/study-plan"], ["Quests", "/quest"], ["Discuss", "/discuss"], ["My profile", "/dashboard"], ["Progress", "/progress"], ["Notebook", "/notebook"],
  ["My lists", "/list"], ["Study groups", "/groups"], ["Weekly report", "/report"], ["Rank estimator", "/rank-estimator"], ["Invite friends", "/invite"],
  ["Store", "/store"], ["Earn coins", "/earn"], ["Settings", "/settings"], ["Premium", "/premium"],
  ["Help Center", "/help"], ["What's new", "/features"], ["Jobs", "/jobs"], ["Bug Bounty", "/bug-bounty"], ["For students", "/students"],
  ...EXPERIMENTS.map(({ id, name }) => [`${name}, experiment`, `/lab/${id}`, id]),
].map(([label, to, experiment]) => ({ key: to, label, to, experiment }));

/** Search for problems and pages from anywhere. Opens with Ctrl+K or Cmd+K. */
export default function SearchPalette({ open, onOpenChange }) {
  const navigate = useNavigate();
  const premium = hasPremium(useContext(AuthContext).user);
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
      className="menu mx-auto mt-[10vh] w-[min(94vw,580px)] p-0 text-ink backdrop:bg-overlay open:animate-pop"
    >
      <div className="flex items-center gap-3 px-4 border-b border-line">
        <Search size={18} className="text-faint shrink-0" />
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
          className="flex-1 min-w-0 py-4 bg-transparent outline-none text-[15px]"
        />
        <kbd className="hidden sm:block tag font-sans">Esc</kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2">
        {items.map((item, i) => (
          <li key={item.key}>
            <button onClick={() => choose(item)} onPointerMove={() => setSelected(i)} aria-selected={i === selected} className="menu-item hover:!bg-transparent aria-selected:!bg-fill">
              <span className="flex-1 truncate">{item.label}</span>
              <span className="text-xs text-faint">{item.note || (item.experiment && !isOpen(item.experiment, premium) ? "Premium" : "Page")}</span>
              <ArrowRight size={14} className={i === selected ? "text-brand-text" : "opacity-0"} />
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="py-8 text-center text-sm text-faint">Nothing found</li>}
      </ul>
    </dialog>
  );
}
