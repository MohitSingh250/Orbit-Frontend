import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { Beaker, BookOpenCheck, ChevronDown, CircleX, Crown, Globe, GraduationCap, ListChecks, Lock, Map, PanelLeftClose, PanelLeftOpen, Plus, RotateCcw, SquareLibrary, Star, Users, WalletCards, X } from "lucide-react";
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
  ["/groups", "Study groups", Users, "hop"],
];
const KEY = "orbit-side";
/** The panel is wide where students choose what to practise. On all other pages it starts with the signs only. */
const isWidePlace = (pathname) => !/^\/lab\/./.test(pathname) && [...PAGES, ...MORE, ["/list"]].some(([to]) => pathname === to || pathname.startsWith(`${to}/`));
const LINE = { size: 20, strokeWidth: 1.8, "aria-hidden": true };

/** A part that stays open or folded until the student changes it. */
const useFold = (name, start) => {
  const key = `${KEY}-${name}`;
  const [open, setOpen] = useState(() => (localStorage.getItem(key) ?? String(start)) === "true");
  const toggle = () => {
    localStorage.setItem(key, String(!open));
    setOpen(!open);
  };
  return [open, toggle];
};

const Due = ({ count }) => count > 0 && <span title={`${count} due now`} className="side-count">{count > 99 ? "99+" : count}</span>;

/** One entry: a sign, the name, and how much is waiting. In the narrow panel only the sign is left. */
function Entry({ to, label, icon, move, active, count, note, onClick }) {
  return (
    <Link to={to} onClick={onClick} aria-current={active ? "page" : undefined} data-move={move} className="side-link">
      <span className="side-sign">{icon}{count > 0 && <span className="side-dot" />}</span>
      <span className="side-name">{label}</span>
      <Due count={count} />
      {note}
    </Link>
  );
}

const PremiumLink = ({ onClick }) => (
  <Entry to="/premium" label={<span className="text-[var(--gold-text)]">Premium</span>} icon={<Crown {...LINE} className="text-[var(--gold)]" />} move="tilt" onClick={onClick} />
);

function SideContent({ narrow, due, onNavigate }) {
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
  const folded = more ? [] : MORE.filter((page) => !isOpen(page));
  const waiting = folded.reduce((sum, [to]) => sum + (due[to] || 0), 0);
  const myLists = [{ _id: "favorites", name: "Favorites", isPrivate: true }, ...collections].filter((list) => lists || list._id === openList);

  // The planet on the edge of the panel flies to the page that is open.
  useLayoutEffect(() => {
    const link = box.current.querySelector("[aria-current]");
    const { style, dataset } = planet.current;
    if (!link) {
      delete dataset.on;
      return;
    }
    style.transition = dataset.on ? "" : "opacity 0.2s";
    style.translate = `0 ${link.offsetTop + link.offsetHeight / 2}px`;
    dataset.on = "true";
  });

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
    return <Entry key={to} to={to} label={label} icon={<Icon {...LINE} />} move={move} active={isOpen(page)} count={due[to]} onClick={onNavigate} />;
  };

  return (
    <div ref={box} className="side-content" onPointerOver={follow} onPointerLeave={() => delete glide.current?.dataset.on}>
      <span ref={glide} aria-hidden="true" className="side-glide" />
      <span ref={planet} aria-hidden="true" className="side-planet" />
      <nav aria-label="Practice">
        {PAGES.map(entry)}
        {MORE.filter((page) => !folded.includes(page)).map(entry)}
        <button type="button" onClick={toggleMore} aria-expanded={more} className="side-link side-quiet">
          <span className="side-sign"><ChevronDown {...LINE} className="side-fold" />{waiting > 0 && <span className="side-dot" />}</span>
          <span className="side-name">{more ? "Less" : "More"}</span>
          <Due count={waiting} />
        </button>
      </nav>

      {user && (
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
              aria-label="New list" title={narrow ? undefined : "New list"} className="side-add"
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
  const [sizes, setSizes] = useState({});
  const tip = useRef(null);
  const wide = isWidePlace(pathname);
  const place = wide ? KEY : `${KEY}-other`;
  const narrow = (sizes[place] || localStorage.getItem(place) || (wide ? "wide" : "narrow")) === "narrow";
  const userId = user?._id;

  useEffect(() => {
    if (!userId) return;
    const count = (address, to, read) => api.get(address).then((res) => setDue((old) => ({ ...old, [to]: read(res.data) }))).catch(() => {});
    count("/users/me/reviews", "/revision", (data) => data.due.length);
    count("/cards", "/cards", (data) => data.due);
  }, [userId]);

  // Beside a sign without its name, the name appears for whoever points at it or reaches it with the keyboard.
  const hideName = () => delete tip.current?.dataset.on;
  const showName = (e) => {
    const sign = narrow && e.pointerType !== "touch" && e.target.closest?.(".side-link, .side-add");
    if (!sign || (e.type === "focus" && !e.target.matches(":focus-visible"))) {
      hideName();
      return;
    }
    const { top, height } = sign.getBoundingClientRect();
    const { style, dataset } = tip.current;
    tip.current.textContent = [sign.querySelector(".side-name")?.textContent || sign.ariaLabel, sign.querySelector(".side-count")?.title].filter(Boolean).join(", ");
    style.top = `${top + height / 2 - tip.current.parentElement.getBoundingClientRect().top}px`;
    dataset.on = "true";
  };

  const resize = () => {
    const size = narrow ? "wide" : "narrow";
    localStorage.setItem(place, size);
    setSizes({ ...sizes, [place]: size });
    hideName();
  };
  const Panel = narrow ? PanelLeftOpen : PanelLeftClose;

  return (
    <>
      <aside data-narrow={narrow || undefined} onPointerOver={showName} onPointerLeave={hideName} onFocus={showName} onBlur={hideName} className="side hidden lg:flex">
        <div onScroll={hideName} className="side-scroll"><SideContent narrow={narrow} due={due} onNavigate={onClose} /></div>
        <div className="side-foot">
          {!premium && <PremiumLink />}
          <button type="button" onClick={resize} aria-expanded={!narrow} className="side-link side-quiet">
            <span className="side-sign"><Panel {...LINE} /></span>
            <span className="side-name">{narrow ? "Show names" : "Make smaller"}</span>
          </button>
        </div>
        <span ref={tip} aria-hidden="true" className="side-tip" />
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
