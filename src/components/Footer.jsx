import { Link } from "react-router-dom";
import Logo from "./Logo";

const COLUMNS = [
  ["Practise", [["Problems", "/problems"], ["Contests", "/contests"], ["Quests", "/quest"], ["Study plans", "/study-plan"]]],
  ["Community", [["Discuss", "/discuss"], ["Leaderboard", "/leaderboard"], ["Students", "/students"], ["Store", "/store"]]],
  ["Orbit", [["Help Center", "/help"], ["Jobs", "/jobs"], ["Bug Bounty", "/bug-bounty"], ["What's new", "/features"]]],
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface pb-[var(--mobile-nav-h)]">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-8 md:pt-10 pb-5 md:pb-6">
        <div className="grid grid-cols-3 gap-x-4 gap-y-6 md:gap-x-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-3 md:col-span-1 max-md:flex max-md:items-center max-md:gap-4">
            <Logo />
            <p className="md:mt-3 max-w-[34ch] text-[13px] md:text-sm text-muted">JEE practice, contests and revision for Physics, Chemistry and Maths.</p>
          </div>
          {COLUMNS.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="text-sm">{title}</h2>
              <ul className="mt-2 md:mt-3 md:space-y-2 text-[13px] md:text-sm text-muted">
                {links.map(([label, to]) => <li key={to}><Link to={to} className="max-md:block max-md:py-1.5 hover:text-ink transition-colors">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-5 md:mt-10 pt-4 md:pt-5 border-t border-line-soft flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-faint">
          <span>Copyright © {new Date().getFullYear()} Orbit</span>
          <Link to="/terms" className="hover:text-ink">Terms</Link>
          <Link to="/privacy" className="hover:text-ink">Privacy Policy</Link>
          <span className="sm:ml-auto">Made in India</span>
        </div>
      </div>
    </footer>
  );
}
