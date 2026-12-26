import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ProfileMenu from "./ProfileMenu";
import NotificationDropdown from "./NotificationDropdown";
import { AuthContext } from "../context/AuthContext";
import { Bell, Flame, Search } from "lucide-react";
import Avatar from "./Avatar";
import SearchPalette from "./SearchPalette";
import api from "../api";

export default function Header() {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);
  const notifRef = useRef(null);
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [streak, setStreak] = useState(null);
  const userId = user?._id;

  // Solving a problem anywhere on the site updates the flame at once.
  useEffect(() => {
    if (!userId) return undefined;
    const load = () => api.get("/users/me/streak").then((res) => setStreak(res.data.currentStreak)).catch(() => {});
    load();
    window.addEventListener("orbit:solved", load);
    return () => window.removeEventListener("orbit:solved", load);
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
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

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), 10000);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Problems", path: "/problems", also: ["/quest", "/study-plan", "/list"] },
    { name: "Mock Tests", path: "/tests" },
    { name: "Contest", path: "/contests", also: ["/contest", "/leaderboard"] },
    { name: "Discuss", path: "/discuss" },
    { name: "Store", path: "/store" },
  ];
  const isActive = ({ path, also = [] }) => [path, ...also].some((p) => location.pathname === p || location.pathname.startsWith(p + "/"));

  return (
    <header className="bg-[var(--bg-secondary)] border-b border-[var(--border-primary)] h-[50px] flex items-center sticky top-0 z-50">
      <div className="w-full px-4 flex items-center justify-between h-full">
        
        {/* Left: Logo & Nav */}
        <div className="flex items-center gap-6 h-full">
          <Link to="/" className="flex items-center gap-2">
            <img src="/orbit.png" alt="Orbit" className="w-6 h-6" />
            <span className="font-bold text-lg tracking-tight text-[var(--text-primary)]">Orbit</span>
          </Link>

          <nav className="hidden md:flex items-center h-full">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium h-full flex items-center whitespace-nowrap px-3 border-b-[3px] transition-colors ${
                  isActive(link)
                    ? "border-[var(--brand-orange)] text-[var(--text-primary)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button onClick={() => setSearchOpen(true)} aria-label="Search" className="flex items-center gap-2 p-2 lg:py-1.5 lg:px-3 rounded-lg text-xs text-[var(--text-tertiary)] lg:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]">
            <Search size={16} />
            <span className="hidden lg:inline">Search</span>
            <kbd className="hidden lg:inline font-sans opacity-70">Ctrl K</kbd>
          </button>
          <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />
          {user ? (
            <>
              {streak !== null && (
                <Link to="/daily" title={`${streak}-day streak. Open today's problem.`} aria-label={`${streak}-day streak. Open today's problem`} className="flex items-center gap-1 px-1.5 py-1.5 rounded-lg text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]">
                  <Flame size={18} className={streak > 0 ? "text-[var(--brand-orange)] fill-[var(--brand-orange)]/30" : ""} /> {streak}
                </Link>
              )}
              {/* Notifications */}
              <div ref={notifRef} className="relative">
                <button 
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
                  className={`relative p-2 rounded-lg transition ${
                    notifOpen 
                      ? "text-[var(--text-primary)] bg-[var(--bg-tertiary)]" 
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]"
                  }`}
                >
                  <Bell size={18} />
                  {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <NotificationDropdown
                    notifications={notifications}
                    unread={unread}
                    onRead={markRead}
                    onClose={() => setNotifOpen(false)}
                  />
                )}
              </div>

              {/* Premium Button */}
              <Link 
                to="/premium"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-[#FFA116] to-[#FFB340] text-white text-xs font-bold hover:opacity-90 transition shadow-sm"
              >
                Premium
              </Link>
              
              {/* Profile Avatar */}
              <div ref={menuRef} className="relative">
                <Avatar
                  src={user.avatar}
                  alt={user.username}
                  onClick={() => setOpen((prev) => !prev)}
                  className="w-7 h-7 rounded-full cursor-pointer border-2 border-transparent hover:border-[var(--brand-orange)] transition"
                />
                {open && (
                  <ProfileMenu
                    user={user}
                    onClose={() => setOpen(false)}
                    onSignOut={() => {
                      logout();
                      setOpen(false);
                    }}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 text-sm">
              {/* Premium Button */}
              <Link 
                to="/premium"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gradient-to-r from-[#FFA116] to-[#FFB340] text-white text-xs font-bold hover:opacity-90 transition shadow-sm"
              >
                Premium
              </Link>
              <Link 
                to="/login" 
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-md hover:bg-[var(--bg-tertiary)] transition font-medium"
              >
                Sign in
              </Link>
              <Link 
                to="/signup" 
                className="text-[var(--brand-orange)] border border-[var(--brand-orange)] hover:bg-[var(--brand-orange)] hover:text-white px-3 py-1.5 rounded-md transition font-medium hidden sm:block"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
