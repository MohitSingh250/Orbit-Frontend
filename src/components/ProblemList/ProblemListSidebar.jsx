import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useParams } from "react-router-dom";
import { ChevronDown, Crown, Globe, ListMusic, Lock, Menu, Plus, Star, X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { CollectionContext } from "../../context/CollectionContext";
import useDue from "../../hooks/useDue";
import usePanelSize from "../../hooks/usePanelSize";
import usePremium from "../../hooks/usePremium";
import { MORE, PAGES, SHORT, isOpenPage } from "./pages";
import { Due, Edge, Entry, Glide } from "./PanelParts";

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

const PremiumLink = ({ active, onClick }) => <Entry to="/premium" label="Premium" icon={<Crown {...LINE} />} active={active} onClick={onClick} className="side-gold" />;

function SideContent({ small, due, onNavigate }) {
  const { pathname } = useLocation();
  const { listId } = useParams();
  const { user } = useContext(AuthContext);
  const { collections, openCreateModal } = useContext(CollectionContext);
  const [more, toggleMore] = useFold("more", false);
  const [lists, toggleLists] = useFold("lists", true);

  const isOpen = ([to]) => isOpenPage(to, pathname);
  const openList = pathname.startsWith("/list") ? listId || "favorites" : null;
  const folded = more ? [] : MORE.filter((page) => !isOpen(page));
  const waiting = folded.reduce((sum, [to]) => sum + (due[to] || 0), 0);
  const myLists = [{ _id: "favorites", name: "Favorites", isPrivate: true }, ...collections].filter((list) => lists || list._id === openList);

  const entry = (page) => {
    const [to, label, Icon] = page;
    const short = small && SHORT[to];
    return <Entry key={to} to={to} label={short || label} title={short ? label : undefined} icon={<Icon {...LINE} />} active={isOpen(page)} count={due[to]} onClick={onNavigate} />;
  };

  return (
    <Glide>
      <nav aria-label="Practice">
        {PAGES.map(entry)}
        {MORE.filter((page) => !folded.includes(page)).map(entry)}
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
                onNavigate?.();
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
    </Glide>
  );
}

/** The panel of a tablet, which has no room for it beside the page: a button in the bar opens it. */
export function PanelButton() {
  const { user } = useContext(AuthContext);
  const { premium } = usePremium();
  const [open, setOpen] = useState(false);
  const due = useDue(user?._id, !open);
  const panel = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const { overflow } = document.body.style;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    panel.current.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open} className="icon-btn -ml-2 !hidden md:!inline-flex lg:!hidden"><Menu size={21} aria-hidden="true" /></button>
      {open && createPortal(
        <div className="lg:hidden fixed inset-0 z-[100]">
          <div className="animate-fade absolute inset-0 bg-overlay" onClick={close} />
          <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} className="animate-drawer absolute left-0 inset-y-0 w-[85%] max-w-[300px] flex flex-col p-3 overflow-y-auto bg-surface border-r border-line outline-none">
            <div className="flex items-center justify-between pl-3 mb-2">
              <p className="text-lg font-semibold">Menu</p>
              <button type="button" onClick={close} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
            </div>
            <SideContent due={due} onNavigate={close} />
            {!premium && <div className="mt-auto pt-4"><PremiumLink onClick={close} /></div>}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/** The panel beside every page on a laptop. */
export default function ProblemListSidebar() {
  const { user } = useContext(AuthContext);
  const { premium } = usePremium();
  const { pathname } = useLocation();
  const [small, resize] = usePanelSize();
  const due = useDue(user?._id);

  return (
    <aside data-small={small || undefined} className="side hidden lg:flex">
      <div className="side-scroll"><SideContent small={small} due={due} /></div>
      <div className="side-foot">
        {small && user && <Entry to="/list/favorites" label="My lists" icon={<ListMusic {...LINE} />} active={pathname.startsWith("/list/")} />}
        {!premium && <PremiumLink active={pathname === "/premium"} />}
      </div>
      <Edge small={small} onClick={resize} />
    </aside>
  );
}
