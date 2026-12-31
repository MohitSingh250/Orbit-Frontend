import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import api from "../../api";
import Avatar from "../../components/Avatar";
import Logo from "../../components/Logo";
import { Edge, Entry, Glide } from "../../components/ProblemList/PanelParts";
import { AuthContext } from "../../context/AuthContext";
import { ThemeContext } from "../../context/ThemeContext";
import usePanelSize from "../../hooks/usePanelSize";
import { errorMessage } from "../../utils/errors";
import AdminSearch from "./AdminSearch";
import "./admin.css";
import { activePath, GROUPS } from "./nav";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const FRESH = 60000; // The open work is counted again when it is older than this

function SideNav({ active, waiting, small, onOpen }) {
  return (
    <Glide className="adm-side">
      <nav aria-label="Admin">
        {GROUPS.map(([title, pages]) => (
          <div key={title} role="group" aria-label={title || "Orbit"}>
            {title && <h2 aria-hidden="true">{title}</h2>}
            {pages.map(([path, label, Icon, work, short]) => (
              <Entry
                key={path} to={path} label={(small && short) || label} title={small && short ? label : undefined} onClick={onOpen} active={path === active} move="hop"
                icon={<Icon size={19} strokeWidth={1.8} aria-hidden="true" />} count={waiting[work]} countTitle={`${waiting[work]} waiting`}
              />
            ))}
          </div>
        ))}
      </nav>
    </Glide>
  );
}

/** The new pages need the new server. This says so once, instead of every page on its own. */
const OldServer = ({ onRetry }) => (
  <div className="page-full w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 -mb-2">
    <div role="alert" className="notice flex flex-wrap items-center justify-between gap-3">
      <span><b className="font-semibold text-ink">The server runs an older version of Orbit.</b> Some admin pages cannot open until it is started again with the new version.</span>
      <button type="button" onClick={onRetry} className="btn btn-sm btn-secondary">Try again</button>
    </div>
  </div>
);

/** The panel of phones and small windows. The browser keeps the keyboard inside of it. */
function Drawer({ onClose, ...nav }) {
  const drawer = useRef(null);
  useEffect(() => drawer.current.showModal(), []);
  return (
    <dialog ref={drawer} aria-label="Admin pages" onClose={onClose} onClick={(e) => e.target === drawer.current && drawer.current.close()} className="adm-drawer lg:hidden">
      <div className="flex items-center justify-between h-14 pl-6 pr-3 border-b border-line-soft">
        <span className="font-semibold">Admin</span>
        <button type="button" onClick={() => drawer.current.close()} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
      </div>
      <div className="p-3"><SideNav {...nav} onOpen={() => drawer.current.close()} /></div>
    </dialog>
  );
}

/** The frame of the admin area. Its pages get { stats, statsError, refresh } from useOutletContext(). */
export default function AdminLayout() {
  const { pathname } = useLocation();
  const { user } = useContext(AuthContext);
  const { theme, chooseTheme } = useContext(ThemeContext);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [small, resize] = usePanelSize();
  const loadedAt = useRef(0);

  const refresh = useCallback(() => {
    loadedAt.current = Date.now();
    api.get("/admin/stats")
      .then(({ data }) => {
        setStats(data);
        setStatsError(null);
      })
      .catch((err) => {
        loadedAt.current = 0;
        setStatsError(errorMessage(err, "Could not load the figures"));
      });
  }, []);
  useEffect(() => {
    if (Date.now() - loadedAt.current > FRESH || pathname === "/admin") refresh();
  }, [pathname, refresh]);

  const waiting = Object.fromEntries((stats?.attention || []).map(({ id, count }) => [id, count]));
  const old = stats && !stats.attention;
  const nav = { active: activePath(pathname), waiting };
  const dark = theme === "dark";
  return (
    <>
      <header className="sticky top-0 z-50 h-[var(--header-h)] bg-surface border-b border-line">
        <div className="h-full px-3 sm:px-4 lg:px-6 flex items-center gap-2 lg:gap-3">
          <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className="icon-btn lg:hidden"><Menu size={20} /></button>
          <Logo to="/admin" />
          <span className="tag max-sm:hidden">Admin</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button type="button" onClick={() => setSearch(true)} aria-label="Search" className="icon-btn lg:w-[300px] lg:justify-start lg:gap-2 lg:px-3 lg:border lg:border-line lg:text-sm lg:text-faint whitespace-nowrap">
              <Search size={17} />
              <span className="hidden lg:inline">Find a user, question, contest</span>
              <kbd className="hidden lg:inline ml-auto font-sans text-xs">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
            </button>
            <button type="button" onClick={() => chooseTheme(dark ? "light" : "dark")} aria-label={dark ? "Light appearance" : "Dark appearance"} title={dark ? "Light appearance" : "Dark appearance"} className="icon-btn">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <Link to="/problems" className="btn btn-ghost max-sm:!px-2"><span className="max-sm:sr-only">Open Orbit</span> <ArrowUpRight size={17} /></Link>
            <Link to={`/admin/users/${user._id}`} aria-label="My account" title={user.username} className="ml-1 rounded-full"><Avatar src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" /></Link>
          </div>
        </div>
      </header>
      <AdminSearch open={search} onOpenChange={setSearch} />
      {menu && <Drawer {...nav} onClose={() => setMenu(false)} />}
      <div className="flex-1 flex min-w-0">
        <aside data-small={small || undefined} className="side hidden lg:flex">
          <div className="side-scroll"><SideNav {...nav} small={small} /></div>
          <Edge small={small} onClick={resize} />
        </aside>
        <div className="flex-1 min-w-0 flex flex-col">
          {old && <OldServer onRetry={refresh} />}
          <Outlet context={{ stats, statsError, refresh }} />
        </div>
      </div>
    </>
  );
}
