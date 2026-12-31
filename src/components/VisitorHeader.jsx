import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { isActiveLink, NAV_LINKS } from "../utils/nav";
import Logo from "./Logo";
import { PanelButton } from "./ProblemList/ProblemListSidebar";
import SearchPalette from "./SearchPalette";

/**
 * The bar of every page before someone signs in. `overVideo`: on the first page it lies on the hero video
 * and scrolls away with it; on all other pages it stays at the top.
 */
export default function VisitorHeader({ overVideo }) {
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false); // Opens with Ctrl+K or Cmd+K
  return (
    <header className={`visitor-bar h-[var(--header-h)] ${overVideo ? "relative z-10" : "sticky top-0 z-50 bg-canvas border-b border-line-soft"}`}>
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8 h-full flex items-center gap-4 lg:gap-8">
        {!overVideo && <PanelButton />}
        <Logo />
        <nav aria-label="Main" className="hidden md:flex items-center">
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path} aria-current={isActiveLink(link, pathname) ? "page" : undefined} className="tab">{link.name}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Link to="/login" className="btn btn-ghost px-3 sm:px-4">Sign in</Link>
          <Link to="/signup" className="btn btn-secondary">Register</Link>
        </div>
      </div>
      <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
}
