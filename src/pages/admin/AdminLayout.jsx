import { Link, useLocation, Outlet } from "react-router-dom";
import { LayoutDashboard, Users, FileCode, MessageSquare, LogOut, Trophy, Plus, Package, Inbox, Ticket } from "lucide-react";

export default function AdminLayout() {
  const location = useLocation();

  const navItems = [
    { path: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { path: "/admin/users", label: "Users", icon: Users },
    { path: "/admin/problems", label: "Problems", icon: FileCode },
    { path: "/admin/contests", label: "Contests", icon: Trophy },
    { path: "/admin/contests/problems/add", label: "Add Contest Problem", icon: Plus },
    { path: "/admin/discussions", label: "Discussions", icon: MessageSquare },
    { path: "/admin/orders", label: "Orders", icon: Package },
    { path: "/admin/contributions", label: "Contributions", icon: Inbox },
    { path: "/admin/redeem-codes", label: "Redeem Codes", icon: Ticket },
  ];

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#DAE0DE] font-sans lg:flex">
      {/* SIDEBAR */}
      <aside className="bg-[#282828] border-b lg:border-b-0 lg:border-r border-[#3E3E3E] flex flex-col sticky top-0 lg:fixed lg:h-full lg:w-64 z-20">
        <div className="flex items-center justify-between px-4 py-3 lg:p-6 lg:border-b border-[#3E3E3E]">
          <h1 className="text-lg lg:text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-[#FFA217]">Orbit</span> Admin
          </h1>
          <Link to="/" className="lg:hidden flex items-center gap-2 text-sm text-[#8A8A8A] hover:text-white">
            <LogOut size={16} />
            Exit
          </Link>
        </div>

        <nav className="flex lg:block lg:flex-1 gap-1 px-2 pb-2 lg:p-4 lg:space-y-2 overflow-x-auto lg:overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex shrink-0 items-center gap-2 lg:gap-3 px-3 py-2 lg:px-4 lg:py-3 text-sm lg:text-base whitespace-nowrap rounded-xl transition-all ${
                  isActive
                    ? "bg-[#FFA217] text-white font-bold shadow-lg shadow-[#FFA217]/20"
                    : "text-[#8A8A8A] hover:bg-[#3E3E3E] hover:text-white"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#3E3E3E]">
          <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#8A8A8A] hover:bg-[#3E3E3E] hover:text-white transition-all">
            <LogOut size={20} />
            Exit Admin
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 lg:ml-64 p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
