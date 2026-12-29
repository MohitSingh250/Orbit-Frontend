import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarRange, ChevronRight, ClipboardList, Flame, Gift, LogOut, Monitor, Moon, PenLine, Settings, Shield, Sparkles, Sun, X } from "lucide-react";
import api from "../api";
import { ThemeContext } from "../context/ThemeContext";
import { shortDate } from "../utils/format";
import { hasPremium } from "../utils/premium";
import { levelOf, points } from "../utils/rating";
import Avatar from "./Avatar";
import { EXPERIMENTS } from "./Lab/experiments";
import LevelMark from "./Rating/LevelMark";
import Glyph from "./ui/Glyph";

const NEWS = "2026-12-premium"; // Change it when there is something new to read, and the dot comes back
const NEWS_KEY = "orbit-news";
const TILES = [["My lists", "/list", "lists"], ["Favorites", "/list/favorites", "favorites"], ["Notebook", "/notebook", "notebook"], ["Progress", "/progress", "progress"], ["Revision", "/revision", "revision"], ["OrbitCoins", "/points", "coins"]];
const LINKS = [["Weekly report", "/report", CalendarRange], ["Invite friends", "/invite", Gift], ["Orders", "/orders", ClipboardList], ["Contribute", "/contribute", PenLine], ["What's new", "/features", Sparkles], ["Settings", "/settings", Settings]];
const THEMES = [["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "Same as my device", Monitor]];
const short = (amount) => (amount >= 100000 ? `${Math.floor(amount / 1000)}k` : amount.toLocaleString("en-IN"));

/** Who is signed in: the picture, the level and the streak. It leads to the profile. */
function Me({ user, streak, onClose }) {
  const premium = hasPremium(user);
  const rated = user.contestHistory?.length > 0;
  return (
    <Link to="/dashboard" onClick={onClose} className="account-me group">
      <span className={premium ? "gold-ring" : "account-photo"}><Avatar src={user.avatar} alt="" className="w-[54px] h-[54px] rounded-full object-cover" /></span>
      <span className="flex-1 min-w-0">
        <span className="block text-[17px] font-bold leading-tight truncate">{user.username || "User"}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">{rated ? <><LevelMark rating={user.rating} size={15} /> {levelOf(user.rating).name} {points(user.rating)}</> : "No rating yet"}</span>
          {streak > 0 && <span className="flex items-center gap-1"><Flame size={14} className="text-brand fill-brand/30" /> {streak} {streak === 1 ? "day" : "days"}</span>}
        </span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function PremiumRow({ user, ticket, onClose }) {
  const premium = hasPremium(user);
  return (
    <Link to="/premium" onClick={onClose} className="account-premium group">
      <Glyph name="crown" size={30} />
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-semibold">{premium ? "Orbit Premium" : "Get Orbit Premium"}</span>
        <span className="block text-[12.5px] text-muted truncate">{!premium ? `All ${EXPERIMENTS.length} experiments and more` : ticket ? "Your ticket of this month is waiting" : user.premiumUntil ? `Yours until ${shortDate(user.premiumUntil)}` : "Everything is open"}</span>
      </span>
      {ticket ? <span className="w-2 h-2 rounded-full bg-brand" /> : <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />}
    </Link>
  );
}

function MenuContent({ user, streak, onSignOut, onClose }) {
  const { choice, chooseTheme } = useContext(ThemeContext);
  const [due, setDue] = useState(0);
  const [ticket, setTicket] = useState(false);
  const [unread, setUnread] = useState(() => localStorage.getItem(NEWS_KEY) !== NEWS);
  const premium = hasPremium(user);
  useEffect(() => {
    api.get("/users/me/reviews").then((res) => setDue(res.data.due.length)).catch(() => {});
    if (premium) api.get("/premium/me").then((res) => setTicket(res.data.ticketReady)).catch(() => {});
  }, [premium]);
  const seen = () => {
    localStorage.setItem(NEWS_KEY, NEWS);
    setUnread(false);
  };
  const links = user.roles?.includes("admin") ? [...LINKS, ["Admin", "/admin", Shield]] : LINKS;
  const notes = { "/revision": due > 0 && due, "/points": short(user.orbitCoins ?? 0) };

  return (
    <>
      <Me user={user} streak={streak} onClose={onClose} />
      <PremiumRow user={user} ticket={ticket} onClose={onClose} />

      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {TILES.map(([label, to, picture], i) => (
          <Link key={to} to={to} onClick={onClose} className="account-tile" style={{ "--i": i }}>
            <Glyph name={picture} />
            <span className="text-[12.5px] font-medium text-muted">{to === "/points" ? <><b className="font-semibold text-ink">{notes[to]}</b> coins</> : label}</span>
            {to === "/revision" && notes[to] && <span title={`${due} due now`} className="account-count">{due > 99 ? "99+" : due}</span>}
          </Link>
        ))}
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-x-1">
        {links.map(([label, to, Icon]) => (
          <Link key={to} to={to} onClick={() => { if (to === "/features") seen(); onClose(); }} className="menu-item !gap-2.5 !px-2.5">
            <Icon size={17} strokeWidth={2.1} className="shrink-0" /> <span className="truncate">{label}</span>
            {to === "/features" && unread && <span title="Something new" className="w-1.5 h-1.5 shrink-0 rounded-full bg-brand" />}
          </Link>
        ))}
      </div>

      <div className="mt-2 pt-2.5 border-t border-line-soft flex items-center gap-2">
        <div role="group" aria-label="Appearance" className="tab-pills flex">
          {THEMES.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={choice === id} aria-label={label} title={label} onClick={() => chooseTheme(id)} className="tab !h-8 !px-3"><Icon size={16} /></button>)}
        </div>
        <button type="button" onClick={onSignOut} className="menu-item !w-auto !px-3 ml-auto"><LogOut size={16} /> Sign out</button>
      </div>
    </>
  );
}

/** Everything about the account, under the picture of the student. The arrow keys go through it. On phones it comes in from the side. */
export default function ProfileMenu(props) {
  const panel = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!step) return;
      const items = [...panel.current.querySelectorAll("a, button")].filter((el) => el.offsetParent);
      const at = items.indexOf(document.activeElement);
      e.preventDefault();
      items[(at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length)]?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div ref={panel}>
      <div className="md:hidden fixed inset-0 z-[99] bg-overlay animate-fade" onClick={props.onClose} />
      <div className="account-menu">
        <div className="md:hidden flex justify-between items-center mb-2 pl-2"><span className="font-semibold">Account</span><button type="button" onClick={props.onClose} aria-label="Close menu" className="icon-btn"><X size={19} /></button></div>
        <MenuContent {...props} />
      </div>
    </div>
  );
}
