import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Beaker, BookOpenCheck, CircleX, Globe, GraduationCap, ListChecks, Lock, Map, PanelLeftClose, PanelLeftOpen, Plus, RotateCcw, SquareLibrary, Star, Users, WalletCards, X } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import usePremium from "../../hooks/usePremium";
import { EXPERIMENTS } from "../Lab/experiments";
import Glyph from "../ui/Glyph";
import "./sidebar.css";

const [ORANGE, BLUE, PURPLE, GREEN, YELLOW, RED] = ["var(--brand-orange)", "var(--accent-blue)", "var(--accent-purple)", "var(--color-easy)", "var(--color-medium)", "var(--color-hard)"];
// [heading, [address, name, icon, colour, how the icon moves when it is pointed at]]
const GROUPS = [
  ["Practice", [
    ["/problems", "Library", SquareLibrary, ORANGE, "hop"],
    ["/practice", "Practice sets", ListChecks, GREEN, "hop"],
    ["/syllabus", "Syllabus", BookOpenCheck, BLUE, "tilt"],
    ["/study-plan", "Study plans", GraduationCap, PURPLE, "tilt"],
  ]],
  ["Remember", [
    ["/revision", "Revision", RotateCcw, YELLOW, "turn"],
    ["/cards", "Formula cards", WalletCards, PURPLE, "hop"],
    ["/mistakes", "Mistake log", CircleX, RED, "shake"],
  ]],
  ["Explore", [
    ["/lab", "Experiments", Beaker, BLUE, "shake"],
    ["/quest", "Quests", Map, GREEN, "tilt"],
    ["/groups", "Study groups", Users, ORANGE, "hop"],
  ]],
];
const KEY = "orbit-side";

/** One entry: a coloured sign, the name, and how much is waiting. In the narrow panel only the sign is left. */
function Entry({ to, label, icon, color, move, active, count, note, small, onClick }) {
  return (
    <Link to={to} onClick={onClick} aria-current={active ? "page" : undefined} data-move={move} title={small ? label : undefined} className="side-link" style={{ "--c": color }}>
      <span className="side-sign">{icon}{count > 0 && <span className="side-dot" />}</span>
      <span className="side-name">{label}</span>
      {count > 0 && <span title={`${count} due now`} className="side-count">{count > 99 ? "99+" : count}</span>}
      {note}
    </Link>
  );
}

export default function ProblemListSidebar({ isOpen, onClose }) {
  const { pathname } = useLocation();
  const { listId } = useParams();
  const { user } = useContext(AuthContext);
  const { premium } = usePremium();
  const { collections, openCreateModal } = useContext(CollectionContext);
  const [due, setDue] = useState({});
  const [narrow, setNarrow] = useState(() => localStorage.getItem(KEY) === "narrow");
  const glide = useRef(null);
  const userId = user?._id;
  const openList = pathname.startsWith("/list") ? listId || "favorites" : null;

  useEffect(() => {
    if (!userId) return;
    const count = (address, to, read) => api.get(address).then((res) => setDue((old) => ({ ...old, [to]: read(res.data) }))).catch(() => {});
    count("/users/me/reviews", "/revision", (data) => data.due.length);
    count("/cards", "/cards", (data) => data.due);
  }, [userId]);

  const resize = () => {
    localStorage.setItem(KEY, narrow ? "wide" : "narrow");
    setNarrow(!narrow);
  };
  // A quiet light follows the pointer from entry to entry.
  const follow = (e) => {
    const link = e.target.closest?.(".side-link");
    const light = glide.current;
    if (!link || !light || e.pointerType === "touch") return;
    if (!light.dataset.on) light.style.transition = "opacity 0.15s";
    light.style.translate = `0 ${link.offsetTop}px`;
    light.style.height = `${link.offsetHeight}px`;
    light.dataset.on = "true";
    requestAnimationFrame(() => { light.style.transition = ""; });
  };
  const leave = () => delete glide.current?.dataset.on;

  const content = (small) => (
    <div className="side-content" data-narrow={small || undefined} onPointerOver={follow} onPointerLeave={leave}>
      {!small && <span ref={glide} aria-hidden="true" className="side-glide" />}
      <nav aria-label="Practice">
        {GROUPS.map(([heading, links]) => (
          <section key={heading} aria-label={heading} className="side-group">
            <h2 className="side-heading">{heading}</h2>
            {links.map(([to, label, Icon, color, move]) => (
              <Entry key={to} to={to} label={label} icon={<Icon size={18} strokeWidth={2.2} />} color={color} move={move} active={pathname === to || pathname.startsWith(`${to}/`)} count={due[to]} small={small} onClick={onClose} />
            ))}
          </section>
        ))}
      </nav>

      {user && (
        <section aria-label="My lists" className="side-group">
          <div className="flex items-center justify-between">
            <h2 className="side-heading">My lists</h2>
            <button
              type="button"
              onClick={() => {
                openCreateModal();
                onClose();
              }}
              aria-label="New list" title="New list" className="side-add"
            >
              <Plus size={16} strokeWidth={2.4} />
            </button>
          </div>
          <Entry to="/list/favorites" label="Favorites" icon={<Star size={18} strokeWidth={2.2} />} color={YELLOW} move="turn" active={openList === "favorites"} small={small} onClick={onClose} note={<Lock size={13} className="side-note" aria-label="Private" />} />
          {collections.map((list) => (
            <Entry
              key={list._id} to={`/list/${list._id}`} label={list.name} icon={<b className="text-[13px] leading-none">{list.name.charAt(0).toUpperCase()}</b>} color="var(--text-secondary)" move="hop" active={openList === list._id} small={small} onClick={onClose}
              note={list.isPrivate ? <Lock size={13} className="side-note" aria-label="Private" /> : <Globe size={13} className="side-note" aria-label="Public" />}
            />
          ))}
        </section>
      )}

      {!premium && (
        <Link to="/premium" onClick={onClose} className="side-premium" aria-label="Orbit Premium">
          <Glyph name="crown" size={small ? 26 : 32} />
          <span className="side-name"><b className="block text-sm font-semibold text-ink">Orbit Premium</b><span className="block text-[12.5px] leading-snug text-muted">All {EXPERIMENTS.length} experiments, and advice after every contest</span></span>
        </Link>
      )}
    </div>
  );

  return (
    <>
      <aside className={`side hidden lg:flex ${narrow ? "w-[76px]" : "w-[252px]"}`}>
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 pt-4 pb-3">{content(narrow)}</div>
        <button type="button" onClick={resize} aria-expanded={!narrow} title={narrow ? "Show names" : "Only show signs"} className="side-resize">
          {narrow ? <PanelLeftOpen size={18} aria-label="Show names" /> : <><PanelLeftClose size={18} aria-hidden="true" /> Make smaller</>}
        </button>
      </aside>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-[100]">
          <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
          <div className="animate-drawer absolute left-0 inset-y-0 w-[85%] max-w-[310px] p-4 overflow-y-auto bg-surface border-r border-line">
            <div className="flex items-center justify-between pl-2 mb-2">
              <h2 className="text-lg">Menu</h2>
              <button type="button" onClick={onClose} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
            </div>
            {content(false)}
          </div>
        </div>
      )}
    </>
  );
}
