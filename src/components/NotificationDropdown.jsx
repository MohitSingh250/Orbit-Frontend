import { Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { BellRing, CheckCheck, Coins, Info, MessageSquare, Package, Trophy } from "lucide-react";
import EmptyState from "./EmptyState";
import usePush from "../hooks/usePush";

const ICONS = { contest: Trophy, coins: Coins, comment: MessageSquare, order: Package, info: Info };

export default function NotificationDropdown({ notifications, unread, onRead, onClose }) {
  const navigate = useNavigate();
  const push = usePush();

  const open = (n) => {
    if (!n.read) onRead([n._id]);
    if (!n.link) return;
    onClose();
    if (/^https?:\/\//.test(n.link)) window.open(n.link, "_blank", "noopener");
    else navigate(n.link);
  };

  return (
    <div className="menu animate-pop fixed sm:absolute inset-x-3 sm:inset-x-auto top-[calc(var(--header-h)+8px)] sm:top-[calc(100%+10px)] sm:right-0 sm:w-[360px] overflow-hidden origin-top-right">
      <div className="flex items-center justify-between h-12 pl-4 pr-2 border-b border-line-soft">
        <h2 className="text-[15px]">Notifications</h2>
        {unread > 0 && <button onClick={() => onRead()} className="btn btn-sm btn-ghost"><CheckCheck size={15} /> Mark all read</button>}
      </div>

      <div className="max-h-[420px] overflow-y-auto">
        {notifications.length === 0 && <EmptyState compact title="Nothing new yet" text="Contest reminders, replies and coins show up here." />}
        {notifications.map((n) => {
          const Icon = ICONS[n.type] || Info;
          return (
            <button key={n._id} onClick={() => open(n)} className="w-full flex gap-3 px-4 py-3 text-left border-b border-line-soft last:border-0 hover:bg-fill transition-colors">
              <Icon size={17} className={`mt-0.5 shrink-0 ${n.read ? "text-faint" : "text-brand-text"}`} />
              <span className="flex-1 min-w-0">
                <span className={`block text-sm leading-snug ${n.read ? "text-muted" : "font-medium"}`}>{n.message}</span>
                <span className="block mt-0.5 text-xs text-faint">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
              </span>
              {!n.read && <span className="mt-1.5 w-2 h-2 rounded-full bg-brand shrink-0"><span className="sr-only">Unread</span></span>}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-3 min-h-12 pl-4 pr-2 py-2 border-t border-line text-[13px] text-muted">
        {push.state === "off"
          ? <><span>Get reminders when Orbit is closed</span><button onClick={push.turnOn} disabled={push.busy} className="btn btn-sm btn-secondary"><BellRing size={14} /> Turn on</button></>
          : <Link to="/settings#reminders" onClick={onClose} className="link">Reminder settings</Link>}
      </div>
    </div>
  );
}
