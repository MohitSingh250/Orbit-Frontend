import { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { CircleUserRound, MessagesSquare, ShoppingBag, SquareLibrary, Trophy } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { isActiveLink, NAV_LINKS } from "../utils/nav";

const ICONS = { "/problems": SquareLibrary, "/contests": Trophy, "/discuss": MessagesSquare, "/store": ShoppingBag };

/** The main pages within thumb reach on phones. */
export default function MobileNav() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const { pathname } = useLocation();
  const links = [...NAV_LINKS, user || loading || unreachable ? { name: "Me", path: "/dashboard", also: ["/settings", "/progress", "/notebook", "/report", "/invite"] } : { name: "Sign in", path: "/login" }];

  return (
    <nav aria-label="Main" className="mobile-nav md:hidden fixed inset-x-0 bottom-0 z-40 h-[var(--mobile-nav-h)] pb-[env(safe-area-inset-bottom)] flex bg-surface border-t border-line">
      {links.map((link) => {
        const Icon = ICONS[link.path] || CircleUserRound;
        const active = isActiveLink(link, pathname);
        return (
          <Link key={link.path} to={link.path} aria-current={active ? "page" : undefined} className={`flex-1 flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active ? "text-ink" : "text-faint"}`}>
            <Icon size={21} strokeWidth={active ? 2.2 : 1.8} className={active ? "text-brand" : ""} />
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
