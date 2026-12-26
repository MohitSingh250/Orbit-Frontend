import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, FileText, Inbox, LayoutDashboard, MessagesSquare, Package, Plus, Ticket, Trophy, Users } from "lucide-react";
import Logo from "../../components/Logo";
import { centerInRow } from "../../utils/scroll";

const NAV = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/users", "Users", Users],
  ["/admin/problems", "Problems", FileText],
  ["/admin/contests", "Contests", Trophy],
  ["/admin/contests/problems/add", "Add contest problem", Plus],
  ["/admin/discussions", "Discussions", MessagesSquare],
  ["/admin/orders", "Orders", Package],
  ["/admin/contributions", "Contributions", Inbox],
  ["/admin/redeem-codes", "Redeem codes", Ticket],
];

/** The longest address that fits, so an edit page keeps its section marked. */
const activePath = (pathname) =>
  NAV.map(([path]) => path).filter((path) => pathname === path || (path !== "/admin" && pathname.startsWith(`${path}/`))).sort((a, b) => b.length - a.length)[0];

export default function AdminLayout() {
  const { pathname } = useLocation();
  const active = activePath(pathname);
  const row = useRef(null);
  useEffect(() => centerInRow(row.current, "[aria-current=page]"), [active]);

  return (
    <div className="flex-1 flex max-lg:flex-col min-w-0">
      <aside className="sticky top-0 z-20 flex flex-col bg-surface border-line max-lg:border-b lg:border-r lg:h-dvh lg:w-[236px] lg:shrink-0">
        <div className="flex items-center gap-2 px-4 lg:px-5 h-14 lg:h-[68px]">
          <Logo /> <span className="tag">Admin</span>
          <Link to="/" className="lg:hidden btn btn-sm btn-ghost ml-auto -mr-2">Exit</Link>
        </div>
        <div className="lg:hidden border-t border-line-soft">
          <nav ref={row} aria-label="Admin" className="flex overflow-x-auto no-scrollbar scroll-fade px-1">
            {NAV.map(([path, label]) => <Link key={path} to={path} aria-current={path === active ? "page" : undefined} className="tab">{label}</Link>)}
          </nav>
        </div>
        <nav aria-label="Admin" className="hidden lg:block flex-1 overflow-y-auto px-3 space-y-0.5">
          {NAV.map(([path, label, Icon]) => (
            <Link key={path} to={path} aria-current={path === active ? "page" : undefined} className="menu-item">
              <Icon size={18} className={path === active ? "text-brand-text" : "text-faint"} /> {label}
            </Link>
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
