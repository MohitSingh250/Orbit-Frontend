import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Beaker, BookOpenCheck, CircleX, Globe, GraduationCap, ListChecks, Lock, Map, Plus, RotateCcw, SquareLibrary, Star, Trophy, Users, WalletCards, X } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";

const LINKS = [
  ["/problems", "Library", SquareLibrary],
  ["/syllabus", "Syllabus", BookOpenCheck],
  ["/practice", "Practice sets", ListChecks],
  ["/revision", "Revision", RotateCcw],
  ["/cards", "Formula cards", WalletCards],
  ["/lab", "Experiments", Beaker],
  ["/mistakes", "Mistake log", CircleX],
  ["/study-plan", "Study plans", GraduationCap],
  ["/quest", "Quests", Map],
  ["/contests", "Contests", Trophy],
  ["/groups", "Study groups", Users],
];

export default function ProblemListSidebar({ isOpen, onClose }) {
  const { pathname } = useLocation();
  const { listId } = useParams();
  const { user } = useContext(AuthContext);
  const { collections, openCreateModal } = useContext(CollectionContext);
  const [due, setDue] = useState({});
  const userId = user?._id;
  const openList = pathname.startsWith("/list") ? listId || "favorites" : null;

  useEffect(() => {
    if (!userId) return;
    const count = (address, to, read) => api.get(address).then((res) => setDue((old) => ({ ...old, [to]: read(res.data) }))).catch(() => {});
    count("/users/me/reviews", "/revision", (data) => data.due.length);
    count("/cards", "/cards", (data) => data.due);
  }, [userId]);

  const content = (
    <>
      <nav aria-label="Practice" className="space-y-0.5">
        {LINKS.map(([to, label, Icon]) => (
          <Link key={to} to={to} onClick={onClose} aria-current={pathname === to || pathname.startsWith(`${to}/`) ? "page" : undefined} className="menu-item group">
            <Icon size={18} className="text-faint group-hover:text-ink group-aria-[current=page]:text-brand-text" />
            {label}
            {due[to] > 0 && (
              <span title={`${due[to]} due now`} className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-brand text-brand-ink text-[11px] font-bold flex items-center justify-center">{due[to]}</span>
            )}
          </Link>
        ))}
      </nav>

      {user && (
        <section className="mt-6 pt-5 border-t border-line-soft">
          <div className="flex items-center justify-between pl-3 mb-1">
            <h2 className="text-[13px] font-semibold tracking-normal text-faint">My lists</h2>
            <button
              onClick={() => {
                openCreateModal();
                onClose();
              }}
              aria-label="New list" title="New list" className="icon-btn !w-8 !h-8"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-0.5">
            <Link to="/list/favorites" onClick={onClose} aria-current={openList === "favorites" ? "page" : undefined} className="menu-item">
              <Star size={17} className={openList === "favorites" ? "text-brand-text" : "text-faint"} />
              <span className="flex-1">Favorites</span>
              <Lock size={13} className="text-faint" aria-label="Private" />
            </Link>
            {collections.map((list) => (
              <Link key={list._id} to={`/list/${list._id}`} onClick={onClose} aria-current={openList === list._id ? "page" : undefined} className="menu-item">
                <span className="w-[17px] h-[17px] rounded-full border border-faint flex items-center justify-center text-[9px] font-bold shrink-0">{list.name.charAt(0).toUpperCase()}</span>
                <span className="flex-1 truncate">{list.name}</span>
                {list.isPrivate ? <Lock size={13} className="text-faint shrink-0" aria-label="Private" /> : <Globe size={13} className="text-faint shrink-0" aria-label="Public" />}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );

  return (
    <>
      <aside className="hidden lg:block w-[232px] shrink-0 self-start sticky top-[var(--header-h)] h-[calc(100dvh-var(--header-h))] overflow-y-auto px-3 py-6 border-r border-line-soft">
        {content}
      </aside>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-[100]">
          <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
          <div className="animate-drawer absolute left-0 inset-y-0 w-[85%] max-w-[300px] p-4 overflow-y-auto bg-surface border-r border-line">
            <div className="flex items-center justify-between pl-3 mb-3">
              <h2 className="text-base">Practice</h2>
              <button onClick={onClose} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
