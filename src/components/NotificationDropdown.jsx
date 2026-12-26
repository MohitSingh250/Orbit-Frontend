import React from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Bell, CheckCheck, Coins, Info, MessageSquare, Package, Trophy } from "lucide-react";

const ICONS = {
  contest: <Trophy size={16} className="text-[var(--brand-orange)]" />,
  coins: <Coins size={16} className="text-[var(--brand-orange)]" />,
  comment: <MessageSquare size={16} className="text-[var(--accent-blue)]" />,
  order: <Package size={16} className="text-[var(--color-success)]" />,
  info: <Info size={16} className="text-[var(--accent-blue)]" />,
};

export default function NotificationDropdown({ notifications, unread, onRead, onClose }) {
  const navigate = useNavigate();

  const open = (n) => {
    if (!n.read) onRead([n._id]);
    if (!n.link) return;
    onClose();
    if (/^https?:\/\//.test(n.link)) window.open(n.link, "_blank", "noopener");
    else navigate(n.link);
  };

  return (
    <div className="absolute top-[45px] -right-20 sm:right-0 w-[min(320px,90vw)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl shadow-2xl overflow-hidden z-[100]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-primary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">Notifications</h3>
        {unread > 0 && (
          <button onClick={() => onRead()} className="flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>
      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        {notifications.length === 0 && (
          <div className="p-8 text-center text-sm text-[var(--text-tertiary)]">
            <Bell size={24} className="mx-auto mb-2 opacity-40" />
            Nothing new yet
          </div>
        )}
        {notifications.map((n) => (
          <button
            key={n._id}
            onClick={() => open(n)}
            className="w-full text-left flex gap-3 p-4 hover:bg-[var(--bg-tertiary)] transition-colors border-b border-[var(--border-primary)] last:border-0"
          >
            <span className="mt-1 shrink-0">{ICONS[n.type] || ICONS.info}</span>
            <span className="flex-1 min-w-0">
              <span className={`block text-[13px] leading-snug ${n.read ? "text-[var(--text-secondary)]" : "text-[var(--text-primary)] font-medium"}`}>
                {n.message}
              </span>
              <span className="text-[11px] text-[var(--text-tertiary)]">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </span>
            </span>
            {!n.read && <span className="mt-2 w-2 h-2 rounded-full bg-[var(--brand-orange)] shrink-0" />}
          </button>
        ))}
      </div>
    </div>
  );
}
