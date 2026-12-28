import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, FileText, FileUp, Inbox, LayoutDashboard, MessagesSquare, Package, Plus, SearchX, Ticket, TrendingUp, Trophy, Users } from "lucide-react";
import Logo from "../../components/Logo";

const GROUPS = [
  ["", [["/admin", "Overview", LayoutDashboard], ["/admin/growth", "Growth", TrendingUp], ["/admin/users", "Users", Users]]],
  ["Questions", [["/admin/problems", "Problems", FileText], ["/admin/problems/import", "Import questions", FileUp], ["/admin/problems/gaps", "Question gaps", SearchX]]],
  ["Contests", [["/admin/contests", "Contests", Trophy], ["/admin/contests/problems/add", "Add contest problem", Plus]]],
  ["Community", [["/admin/discussions", "Discussions", MessagesSquare], ["/admin/contributions", "Contributions", Inbox]]],
  ["Store", [["/admin/orders", "Orders", Package], ["/admin/redeem-codes", "Redeem codes", Ticket]]],
];
const NAV = GROUPS.flatMap(([, pages]) => pages);

/** The longest address that fits, so an edit page keeps its section marked. */
const activePath = (pathname) =>
  NAV.map(([path]) => path).filter((path) => pathname === path || (path !== "/admin" && pathname.startsWith(`${path}/`))).sort((a, b) => b.length - a.length)[0];

export default function AdminLayout() {
  const { pathname } = useLocation();
  const active = activePath(pathname);

  return (
    <div className="flex-1 flex max-lg:flex-col min-w-0">
      <aside className="sticky top-0 z-20 flex flex-col bg-surface border-line max-lg:border-b lg:border-r lg:h-dvh lg:w-[236px] lg:shrink-0">
        <div className="flex items-center gap-2 px-4 lg:px-5 h-14 lg:h-[68px]">
          <Logo /> <span className="tag">Admin</span>
          <Link to="/" className="lg:hidden btn btn-sm btn-ghost ml-auto -mr-2">Exit</Link>
        </div>
        <nav aria-label="Admin" className="lg:hidden flex overflow-x-auto no-scrollbar px-1 border-t border-line-soft">
          {NAV.map(([path, label]) => <Link key={path} to={path} aria-current={path === active ? "page" : undefined} className="tab">{label}</Link>)}
        </nav>
        <nav aria-label="Admin" className="hidden lg:block flex-1 overflow-y-auto px-3 space-y-0.5">
          {GROUPS.map(([title, pages]) => (
            <div key={title} role="group" aria-label={title || "Orbit"}>
              {title && <p aria-hidden="true" className="px-3 pt-4 pb-1.5 text-xs font-semibold text-faint">{title}</p>}
              {pages.map(([path, label, Icon]) => (
                <Link key={path} to={path} aria-current={path === active ? "page" : undefined} className="menu-item">
                  <Icon size={18} className={path === active ? "text-brand-text" : "text-faint"} /> {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="hidden lg:block p-3 border-t border-line-soft">
          <Link to="/" className="menu-item"><ArrowLeft size={18} className="text-faint" /> Back to Orbit</Link>
        </div>
      </aside>
      <div className="flex-1 min-w-0 flex flex-col"><Outlet /></div>
    </div>
  );
}
