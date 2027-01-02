import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bell, Flame, Search } from "lucide-react";
import api from "../api";
import { AuthContext } from "../context/AuthContext";
import { isActiveLink, NAV_LINKS } from "../utils/nav";
import Avatar from "./Avatar";
import Logo from "./Logo";
import NotificationDropdown from "./NotificationDropdown";
import { PanelButton } from "./ProblemList/ProblemListSidebar";
import ProfileMenu from "./ProfileMenu";
import SearchPalette from "./SearchPalette";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

const LOOKS = { solid: "bg-surface border-line", clear: "border-transparent", glass: "bg-surface/80 backdrop-blur-lg border-line-soft" };

/** The bar of every page, for visitors and for students with an account. Only on the first page it shows what is behind it, and has no search: see `Bar` in Home.jsx. */
export default function Header({ look = "solid" }) {
  const { user, loading, unreachable, logout } = useContext(AuthContext);
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(null); // 'profile' | 'notifications' | null
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [streak, setStreak] = useState(null);
  const [flameUp, setFlameUp] = useState(false);
  const menus = useRef(null);
  const userId = user?._id;

  // Solving a problem anywhere on the site updates the flame at once.
  useEffect(() => {
    if (!userId) return undefined;
    const load = () => api.get("/users/me/streak").then((res) => setStreak(res.data.currentStreak)).catch(() => {});
    const onSolved = () => {
      setFlameUp(true);
      load();
    };
    load();
    window.addEventListener("orbit:solved", onSolved);
    return () => window.removeEventListener("orbit:solved", onSolved);
  }, [userId]);

  useEffect(() => {
    if (!userId) return undefined;
    const load = () =>
      api.get("/notifications")
        .then((res) => {
          setNotifications(res.data.notifications || []);
          setUnread(res.data.unread || 0);
        })
        .catch(() => {});
    load();
    const timer = setInterval(load, 120000);
    return () => clearInterval(timer);
  }, [userId]);

  const markRead = async (ids) => {
    try {
      const res = await api.put("/notifications/read", ids ? { ids } : {});
      setUnread(res.data.unread || 0);
      setNotifications((prev) => prev.map((n) => (!ids || ids.includes(n._id) ? { ...n, read: true } : n)));
    } catch (err) {
      console.error("Could not mark notifications as read:", err);
    }
  };

  useEffect(() => setMenu(null), [pathname]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "pointerdown" && !menus.current?.contains(e.target))) setMenu(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menu]);
  const toggle = (name) => setMenu((open) => (open === name ? null : name));

  return (
    <header className={`sticky top-0 z-50 h-[var(--header-h)] border-b text-ink transition-colors duration-200 ${LOOKS[look]}`}>
      <div className="h-full px-4 lg:px-6 flex items-center gap-3 lg:gap-8">
        <PanelButton />
        <Logo />

        <nav aria-label="Main" className="hidden md:flex items-center">
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path} aria-current={isActiveLink(link, pathname) ? "page" : undefined} className="tab">
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          {look === "solid" && (
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className="icon-btn lg:w-[210px] lg:justify-start lg:gap-2 lg:px-3 lg:border lg:border-line lg:text-sm lg:text-faint">
              <Search size={17} />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden lg:inline ml-auto font-sans text-xs">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
            </button>
          )}
          <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />

          {user ? (
            <div ref={menus} className="flex items-center gap-1 sm:gap-1.5">
              {streak !== null && (
                <Link to="/daily" title={`${streak}-day streak. Open today's problem.`} aria-label={`${streak}-day streak. Open today's problem`} className="flex items-center gap-1 h-9 px-2 rounded-[10px] text-sm font-semibold tabular-nums text-muted hover:bg-fill hover:text-ink transition-colors">
                  <Flame size={18} onAnimationEnd={() => setFlameUp(false)} className={`${streak > 0 ? "text-brand fill-brand/25" : ""} ${flameUp ? "flame-jump" : ""}`} /> {streak}
                </Link>
              )}

              <div className="relative">
                <button onClick={() => toggle("notifications")} aria-expanded={menu === "notifications"} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className="icon-btn relative">
                  <Bell size={18} />
                  {unread > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 rounded-full bg-brand text-brand-ink text-[10px] font-bold flex items-center justify-center">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                {menu === "notifications" && (
                  <NotificationDropdown notifications={notifications} unread={unread} onRead={markRead} onClose={() => setMenu(null)} />
                )}
              </div>

              <div className="relative ml-1">
                <button onClick={() => toggle("profile")} aria-expanded={menu === "profile"} aria-label="Account menu" className="block rounded-full">
                  <Avatar src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-line hover:border-faint transition-colors" />
                </button>
                {menu === "profile" && (
                  <ProfileMenu
                    user={user}
                    streak={streak}
                    onClose={() => setMenu(null)}
                    onSignOut={() => {
                      logout();
                      setMenu(null);
                    }}
                  />
                )}
              </div>
            </div>
          ) : loading || unreachable ? (
            // Someone is signed in, but it is not clear yet who
            <span role="status" aria-label="Loading your account" className="skeleton w-8 h-8 ml-1 !rounded-full" />
          ) : (
            <>
              <Link to="/login" className="btn btn-sm btn-ghost max-[22.4rem]:px-1 sm:ml-1">Sign in</Link>
              <Link to="/signup" className="btn btn-sm btn-secondary">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
