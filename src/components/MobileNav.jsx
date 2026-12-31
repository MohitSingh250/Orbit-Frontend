import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, MessagesSquare, ShoppingBag, SquareLibrary, Trophy } from "lucide-react";
import { isActiveLink, NAV_LINKS } from "../utils/nav";
import PhoneMenu from "./PhoneMenu";
import "./phone.css";

const ICONS = { "/problems": SquareLibrary, "/contests": Trophy, "/discuss": MessagesSquare, "/store": ShoppingBag };
const [PROBLEMS, CONTESTS, ...OTHERS] = NAV_LINKS;
const LIBRARY = { ...PROBLEMS, also: ["/daily"] }; // On a phone the other practice pages belong to the menu

/** The main pages within thumb reach on phones, with the menu of all other pages in the middle. */
export default function MobileNav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => setOpen(false), [pathname]);

  const inMenu = !isActiveLink(LIBRARY, pathname) && isActiveLink(PROBLEMS, pathname);
  const entry = (link) => {
    const Icon = ICONS[link.path];
    return <Link key={link.path} to={link.path} onClick={close} aria-current={!open && isActiveLink(link, pathname) ? "page" : undefined}><Icon size={21} aria-hidden="true" />{link.name}</Link>;
  };
  return (
    <>
      {open && <PhoneMenu onClose={close} />}
      <nav aria-label="Main" className="mobile-nav md:hidden fixed inset-x-0 bottom-0 z-40 h-[var(--mobile-nav-h)] pb-[env(safe-area-inset-bottom)] flex bg-surface border-t border-line">
        {[LIBRARY, CONTESTS].map(entry)}
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="phone-menu" aria-current={!open && inMenu ? "true" : undefined}><LayoutGrid size={21} aria-hidden="true" />Menu</button>
        {OTHERS.map(entry)}
      </nav>
    </>
  );
}
