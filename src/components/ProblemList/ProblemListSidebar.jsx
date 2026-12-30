import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Beaker, BookOpenCheck, ChevronDown, ChevronLeft, CircleX, Crown, Globe, GraduationCap, ListChecks, ListMusic, Lock, Map, NotebookPen, Plus, RotateCcw, SquareLibrary, Star, Users, WalletCards, X } from "lucide-react";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import usePremium from "../../hooks/usePremium";
import "./sidebar.css";

// [address, name, icon, how the icon moves when it is pointed at]
const PAGES = [
  ["/problems", "Library", SquareLibrary, "hop"],
  ["/practice", "Practice sets", ListChecks, "hop"],
  ["/syllabus", "Syllabus", BookOpenCheck, "tilt"],
  ["/study-plan", "Study plans", GraduationCap, "tilt"],
  ["/revision", "Revision", RotateCcw, "turn"],
  ["/lab", "Experiments", Beaker, "shake"],
  ["/quest", "Quests", Map, "tilt"],
];
const MORE = [
  ["/cards", "Formula cards", WalletCards, "hop"],
  ["/mistakes", "Mistake log", CircleX, "shake"],
  ["/notebook", "Notebook", NotebookPen, "tilt"],
  ["/groups", "Study groups", Users, "hop"],
];
// These names are too wide for the small panel.
const SHORT = { "/practice": "Practice", "/cards": "Formulas", "/groups": "Groups" };
const SIZE = "orbit-panel";
const LINE = { size: 20, strokeWidth: 1.8, "aria-hidden": true };

/** A part that stays open or folded until the student changes it. */
const useFold = (name, start) => {
  const key = `orbit-side-${name}`;
  const [open, setOpen] = useState(() => (localStorage.getItem(key) ?? String(start)) === "true");
  const toggle = () => {
    localStorage.setItem(key, String(!open));
    setOpen(!open);
  };
  return [open, toggle];
};

const Due = ({ count }) => count > 0 && <span title={`${count} due now`} className="side-count">{count > 99 ? "99+" : count}</span>;

/** One entry: a sign, the name, and how much is waiting. In the small panel the name stands below the sign. */
function Entry({ to, label, title, icon, move, active, count, note, onClick, className = "" }) {
  return (
    <Link to={to} onClick={onClick} title={title} aria-current={active ? "page" : undefined} data-move={move} className={`side-link ${className}`}>
      <span className="side-sign">{icon}</span>
      <span className="side-name">{label}</span>
      <Due count={count} />
      {note}
    </Link>
  );
}

const PremiumLink = ({ active, onClick }) => <Entry to="/premium" label="Premium" icon={<Crown {...LINE} />} move="tilt" active={active} onClick={onClick} className="side-gold" />;

/** The line at the edge of the panel. Pointing at it brings an arrow, and a click makes the panel small or big again. */
function Edge({ small, onClick }) {
  const line = useRef(null);
  const follow = (e) => {
    const { top, height } = line.current.getBoundingClientRect();
    line.current.style.setProperty("--y", `${Math.max(26, Math.min(height - 26, e.clientY - top))}px`);
  };
  return (
    <button ref={line} type="button" onClick={onClick} onPointerEnter={follow} onPointerMove={follow} aria-label={small ? "Make the side panel bigger" : "Make the side panel smaller"} className="side-edge">
      <span className="side-arrow"><ChevronLeft size={16} strokeWidth={2.4} aria-hidden="true" /></span>
    </button>
  );
}

function SideContent({ small, due, onNavigate }) {
  const { pathname } = useLocation();
  const { listId } = useParams();
  const { user } = useContext(AuthContext);
  const { collections, openCreateModal } = useContext(CollectionContext);
  const [more, toggleMore] = useFold("more", false);
  const [lists, toggleLists] = useFold("lists", true);
  const box = useRef(null);
  const glide = useRef(null);
  const planet = useRef(null);

  const isOpen = ([to]) => pathname === to || pathname.startsWith(`${to}/`);
  const openList = pathname.startsWith("/list") ? listId || "favorites" : null;
  const extra = user ? MORE : MORE.filter(([to]) => to !== "/notebook"); // Without an account there are no notes
  const folded = more ? [] : extra.filter((page) => !isOpen(page));
  const waiting = folded.reduce((sum, [to]) => sum + (due[to] || 0), 0);
  const myLists = [{ _id: "favorites", name: "Favorites", isPrivate: true }, ...collections].filter((list) => lists || list._id === openList);

  // The planet on the edge of the panel flies to the page that is open. While the panel changes its size, it stays beside the entry.
  const placePlanet = useCallback((resizing) => {
    const link = box.current.querySelector("[aria-current]");
    const { style, dataset } = planet.current;
    if (!link) {
      delete dataset.on;
      return;
    }
    const y = String(link.offsetTop + link.offsetHeight / 2);
    if (dataset.on === y) return;
    style.transition = dataset.on && resizing !== true ? "" : "opacity 0.2s";
    style.translate = `0 ${y}px`;
    dataset.on = y;
  }, []);
  useLayoutEffect(placePlanet);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => placePlanet(true));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [placePlanet]);

  // A quiet light follows the pointer from entry to entry. It is not there while the next page is loading.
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

  const entry = (page) => {
    const [to, label, Icon, move] = page;
    const short = small && SHORT[to];
    return <Entry key={to} to={to} label={short || label} title={short ? label : undefined} icon={<Icon {...LINE} />} move={move} active={isOpen(page)} count={due[to]} onClick={onNavigate} />;
  };

  return (
    <div ref={box} className="side-content" onPointerOver={follow} onPointerLeave={() => delete glide.current?.dataset.on}>
      <span ref={glide} aria-hidden="true" className="side-glide" />
      <span ref={planet} aria-hidden="true" className="side-planet" />
      <nav aria-label="Practice">
        {PAGES.map(entry)}
        {extra.filter((page) => !folded.includes(page)).map(entry)}
        <button type="button" onClick={toggleMore} aria-expanded={more} className="side-link side-more">
          <span className="side-sign"><ChevronDown {...LINE} className="side-fold" /></span>
          <span className="side-name">{more ? "Less" : "More"}</span>
          <Due count={waiting} />
        </button>
      </nav>

      {user && !small && (
        <section aria-label="My lists" className="side-lists">
          <div className="side-head">
            <h2 className="side-heading">
              <button type="button" onClick={toggleLists} aria-expanded={lists}>My lists <ChevronDown size={15} aria-hidden="true" className="side-fold" /></button>
            </h2>
            <button
              type="button"
              onClick={() => {
                openCreateModal();
                onNavigate();
              }}
              aria-label="New list" title="New list" className="side-add"
            >
              <Plus size={18} />
            </button>
          </div>
          {myLists.map((list) => {
            const Seen = list.isPrivate ? Lock : Globe;
            return (
              <Entry
                key={list._id} to={`/list/${list._id}`} label={list.name} active={openList === list._id} onClick={onNavigate}
                icon={<b className="side-letter">{list._id === "favorites" ? <Star size={14} fill="currentColor" aria-hidden="true" /> : list.name.charAt(0).toUpperCase()}</b>}
                note={<Seen size={15} className="side-note" aria-label={list.isPrivate ? "Private" : "Public"} />}
              />
            );
          })}
        </section>
      )}
    </div>
  );
}

export default function ProblemListSidebar({ isOpen, onClose }) {
  const { user } = useContext(AuthContext);
  const { premium } = usePremium();
  const { pathname } = useLocation();
  const [due, setDue] = useState({});
  // Big on every page, until the student makes it small.
  const [small, setSmall] = useState(() => localStorage.getItem(SIZE) === "small");
  const userId = user?._id;

  useEffect(() => {
    if (!userId) return;
    const count = (address, to, read) => api.get(address).then((res) => setDue((old) => ({ ...old, [to]: read(res.data) }))).catch(() => {});
    count("/users/me/reviews", "/revision", (data) => data.due.length);
    count("/cards", "/cards", (data) => data.due);
  }, [userId]);

  // The pages choose their columns by it, see `desk` in index.css.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.panel = small ? "small" : "big";
    return () => delete dataset.panel;
  }, [small]);

  const resize = () => {
    localStorage.setItem(SIZE, small ? "big" : "small");
    setSmall(!small);
  };

  return (
    <>
      <aside data-small={small || undefined} className="side hidden lg:flex">
        <div className="side-scroll"><SideContent small={small} due={due} onNavigate={onClose} /></div>
        <div className="side-foot">
          {small && user && <Entry to="/list/favorites" label="My lists" icon={<ListMusic {...LINE} />} move="hop" active={pathname.startsWith("/list/")} />}
          {!premium && <PremiumLink active={pathname === "/premium"} />}
        </div>
        <Edge small={small} onClick={resize} />
      </aside>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-[100]">
          <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
          <div className="animate-drawer absolute left-0 inset-y-0 w-[85%] max-w-[310px] flex flex-col p-3 overflow-y-auto bg-surface border-r border-line">
            <div className="flex items-center justify-between pl-3 mb-2">
              <h2 className="text-lg">Menu</h2>
              <button type="button" onClick={onClose} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
            </div>
            <SideContent due={due} onNavigate={onClose} />
            {!premium && <div className="mt-auto pt-4"><PremiumLink onClick={onClose} /></div>}
          </div>
        </div>
      )}
    </>
  );
}
