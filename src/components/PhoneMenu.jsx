import { useContext, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Crown, ListMusic } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import useDue from "../hooks/useDue";
import usePremium from "../hooks/usePremium";
import useSheet from "../hooks/useSheet";
import { MORE, PAGES, SHORT, isOpenPage } from "./ProblemList/pages";
import "./phone.css";

/** Everything the side panel has on a laptop, as signs in a sheet above the bar of a phone. A swipe down, the ground behind it or Escape closes it. */
export default function PhoneMenu({ onClose }) {
  const { user } = useContext(AuthContext);
  const { premium } = usePremium();
  const { pathname } = useLocation();
  const due = useDue(user?._id);
  const sheet = useRef(null);
  const drag = useSheet(sheet, onClose);

  useEffect(() => {
    const { overflow } = document.body.style;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    sheet.current.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const pages = [
    ...PAGES.slice(1), ...MORE, // The library is in the bar
    ...(user ? [["/list", "My lists", ListMusic]] : []),
    ...(premium ? [] : [["/premium", "Premium", Crown]]),
  ];
  return (
    <div className="phone-menu md:hidden">
      <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
      <nav ref={sheet} id="phone-menu" aria-label="All pages" tabIndex={-1} className="phone-sheet" {...drag}>
        <i aria-hidden="true" className="sheet-grip" />
        <ul>
          {pages.map(([to, label, Icon]) => (
            <li key={to}>
              <Link to={to} onClick={onClose} aria-current={isOpenPage(to, pathname) ? "page" : undefined} className={to === "/premium" ? "phone-gold" : undefined}>
                <span><Icon size={24} strokeWidth={1.7} aria-hidden="true" />{due[to] > 0 && <b><span className="sr-only">, due now: </span>{due[to] > 99 ? "99+" : due[to]}</b>}</span>
                {SHORT[to] || label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
