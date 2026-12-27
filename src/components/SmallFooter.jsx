import { Link } from "react-router-dom";

/** Drawn, because Windows shows the flag emoji as the letters "IN". */
const IndiaFlag = () => (
  <svg width="21" height="14" viewBox="0 0 21 14" aria-hidden="true" className="shrink-0 rounded-[3px] ring-1 ring-line">
    <path fill="#FF9933" d="M0 0h21v4.67H0z" />
    <path fill="#fff" d="M0 4.67h21v4.66H0z" />
    <path fill="#138808" d="M0 9.33h21V14H0z" />
    <circle cx="10.5" cy="7" r="1.7" fill="none" stroke="#000080" strokeWidth="0.6" />
    <circle cx="10.5" cy="7" r="0.5" fill="#000080" />
  </svg>
);

const link = "hover:text-ink transition-colors";

/** One quiet line at the end of every page. Only the first page for visitors has the large footer. */
export default function SmallFooter() {
  return (
    <footer className="mt-auto pb-[var(--mobile-nav-h)]">
      <div className="flex items-center justify-center gap-x-4 sm:gap-x-7 px-4 py-5 text-xs sm:text-[13px] font-bold text-muted whitespace-nowrap">
        <span>© {new Date().getFullYear()} Orbit</span>
        <span className="flex items-center gap-2"><IndiaFlag /> <span className="max-sm:sr-only">Made in India</span></span>
        <Link to="/help" className={link}>Help<span className="max-sm:hidden"> Center</span></Link>
        <Link to="/jobs" className={`${link} max-md:hidden`}>Jobs</Link>
        <Link to="/bug-bounty" className={`${link} max-md:hidden`}>Bug Bounty</Link>
        <Link to="/terms" className={link}>Terms</Link>
        <Link to="/privacy" className={link}>Privacy<span className="max-sm:hidden"> Policy</span></Link>
      </div>
    </footer>
  );
}
