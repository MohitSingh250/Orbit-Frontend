import { useContext } from "react";
import { Link } from "react-router-dom";
import { CalendarRange, ChartPie, ClipboardList, Coins, Gift, List, LogOut, Moon, NotebookText, PenLine, RotateCcw, Settings, Shield, Sparkles, Sun, X } from "lucide-react";
import { ThemeContext } from "../context/ThemeContext";
import Avatar from "./Avatar";

const SHORTCUTS = [
  ["My lists", "/list", List],
  ["Notebook", "/notebook", NotebookText],
  ["Progress", "/progress", ChartPie],
  ["Revision", "/revision", RotateCcw],
];
const LINKS = [
  ["Weekly report", "/report", CalendarRange],
  ["Invite friends", "/invite", Gift],
  ["Points", "/points", Coins],
  ["Orders", "/orders", ClipboardList],
  ["Contribute", "/contribute", PenLine],
  ["What's new", "/features", Sparkles],
  ["Settings", "/settings", Settings],
];

function MenuContent({ user, onSignOut, onClose }) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const dark = theme === "dark";
  const links = user?.roles?.includes("admin") ? [...LINKS, ["Admin", "/admin", Shield]] : LINKS;

  return (
    <>
      <Link to="/dashboard" onClick={onClose} className="flex items-center gap-3 p-2 rounded-[10px] hover:bg-fill transition-colors">
        <Avatar src={user?.avatar} alt="" className="w-11 h-11 rounded-full object-cover border border-line" />
        <span className="min-w-0">
          <span className="block font-semibold truncate">{user?.username || "User"}</span>
          <span className="block text-[13px] text-muted">{user?.isPremium && "Premium, "}{(user?.orbitCoins ?? 0).toLocaleString()} OrbitCoins</span>
        </span>
      </Link>

      <div className="grid grid-cols-2 gap-1.5 my-3">
        {SHORTCUTS.map(([label, to, Icon]) => (
          <Link key={to} to={to} onClick={onClose} className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border border-line-soft text-sm font-medium text-muted hover:text-ink hover:border-line hover:bg-fill transition-colors">
            <Icon size={17} className="text-faint" /> {label}
          </Link>
        ))}
      </div>

      <div className="space-y-0.5">
        {links.map(([label, to, Icon]) => (
          <Link key={to} to={to} onClick={onClose} className="menu-item"><Icon size={17} /> {label}</Link>
        ))}
        <button onClick={toggleTheme} className="menu-item">
          {dark ? <Sun size={17} /> : <Moon size={17} />} {dark ? "Light theme" : "Dark theme"}
        </button>
      </div>

      <div className="mt-2 pt-2 border-t border-line-soft">
        <button onClick={onSignOut} className="menu-item"><LogOut size={17} /> Sign out</button>
      </div>
    </>
  );
}

export default function ProfileMenu(props) {
  return (
    <>
      <div className="menu animate-pop hidden md:block absolute right-0 top-[calc(100%+10px)] w-[300px] p-3 origin-top-right">
        <MenuContent {...props} />
      </div>

      <div className="md:hidden fixed inset-0 z-[100]">
        <div className="animate-fade absolute inset-0 bg-overlay" onClick={props.onClose} />
        <div style={{ "--from": "100%" }} className="animate-drawer absolute right-0 inset-y-0 w-[86%] max-w-[330px] p-4 overflow-y-auto bg-surface border-l border-line">
          <div className="flex justify-end mb-1">
            <button onClick={props.onClose} aria-label="Close menu" className="icon-btn"><X size={19} /></button>
          </div>
          <MenuContent {...props} />
        </div>
      </div>
    </>
  );
}
