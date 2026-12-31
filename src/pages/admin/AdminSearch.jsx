import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import api from "../../api";
import { shortDate } from "../../utils/format";
import { PLACES } from "./nav";

/** What the server found, as rows of one list. */
const found = ({ users = [], problems = [], contests = [] }) => [
  ...users.map((u) => ({ key: u._id, label: u.username, more: u.email, note: "User", to: `/admin/users/${u._id}` })),
  ...problems.map((p) => ({ key: p._id, label: p.title, more: p.subject, note: "Question", to: `/admin/problems/edit/${p._id}` })),
  ...contests.map((c) => ({ key: c._id, label: c.title, more: shortDate(c.startTime), note: "Contest", to: `/admin/contests/${c._id}/problems` })),
];

/** Finds users, questions, contests and admin pages from anywhere. Opens with Ctrl+K or Cmd+K. */
export default function AdminSearch({ open, onOpenChange }) {
  const navigate = useNavigate();
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState({ text: "", items: [] });
  const [selected, setSelected] = useState(0);
  const text = query.trim();

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      onOpenChange(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange]);

  useEffect(() => {
    if (open && !dialog.current.open) {
      setQuery("");
      dialog.current.showModal();
    }
    if (!open && dialog.current.open) dialog.current.close();
  }, [open]);

  useEffect(() => {
    setSelected(0);
    if (text.length < 2) return undefined;
    let current = true;
    const timer = setTimeout(() => {
      api.get("/admin/search", { params: { q: text } })
        .then(({ data }) => current && setAnswer({ text, items: found(data) }))
        .catch(() => current && setAnswer({ text, items: [] }));
    }, 200);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);

  const pages = PLACES.filter((page) => page.label.toLowerCase().includes(text.toLowerCase()));
  const items = text.length < 2 ? pages : [...answer.items, ...pages];
  const searching = text.length >= 2 && answer.text !== text;
  const choose = (item) => {
    if (!item) return;
    onOpenChange(false);
    navigate(item.to);
  };
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && items.length) {
      e.preventDefault();
      const next = (selected + step + items.length) % items.length;
      setSelected(next);
      dialog.current.querySelectorAll("li")[next]?.scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && !searching) choose(items[selected]);
  };

  return (
    <dialog
      ref={dialog} aria-label="Search" onClose={() => onOpenChange(false)} onClick={(e) => e.target === dialog.current && onOpenChange(false)}
      className="menu mx-auto mt-[10vh] w-[min(94vw,600px)] p-0 text-ink backdrop:bg-overlay open:animate-pop"
    >
      <div className="flex items-center gap-3 px-4 border-b border-line">
        <Search size={18} className="text-faint shrink-0" />
        <input
          autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onKeyDown} aria-label="Search users, questions, contests and pages" placeholder="Name, email, question or contest"
          className="flex-1 min-w-0 py-4 bg-transparent outline-none text-[15px]"
        />
        <kbd className="hidden sm:block tag font-sans">Esc</kbd>
      </div>
      <ul className="max-h-[50vh] overflow-y-auto p-2">
        {items.map((item, i) => (
          <li key={item.key}>
            <button type="button" onClick={() => choose(item)} onPointerMove={() => setSelected(i)} aria-selected={i === selected} className="menu-item hover:!bg-transparent aria-selected:!bg-fill">
              <span className="flex-1 min-w-0 truncate">{item.label}{item.more && <span className="ml-2 text-[13px] font-normal text-faint">{item.more}</span>}</span>
              <span className="text-xs text-faint">{item.note || "Page"}</span>
              <ArrowRight size={14} className={i === selected ? "text-brand-text" : "opacity-0"} />
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="py-8 text-center text-sm text-faint">{searching ? "Searching…" : "Nothing found"}</li>}
      </ul>
    </dialog>
  );
}
