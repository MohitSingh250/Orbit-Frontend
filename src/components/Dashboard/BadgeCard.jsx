import { useRef } from "react";
import { X } from "lucide-react";
import BadgeIcon from "./BadgeIcon";

const when = (date) => (date ? new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Earned");

function Progress({ badge }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-xs mb-1.5">
        <span className="text-[var(--text-secondary)] truncate">{badge.name}</span>
        <span className="text-[var(--text-tertiary)] shrink-0">{badge.progress}/{badge.target}</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden bg-[var(--brand-orange)]/20">
        <div className="h-full rounded-full bg-[var(--brand-orange)]" style={{ width: `${(badge.progress / badge.target) * 100}%` }} />
      </div>
    </div>
  );
}

/** `badges` newest first; `upcoming` nearest first. */
export default function BadgeCard({ badges = [], upcoming = [] }) {
  const dialog = useRef(null);
  const close = () => dialog.current.close();

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xs text-[var(--text-tertiary)] mb-0.5">Badges</h2>
          <div className="text-2xl font-semibold leading-7">{badges.length}</div>
        </div>
        <button onClick={() => dialog.current.showModal()} className="text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">View all</button>
      </div>

      <div className="flex-1 flex items-center justify-center gap-4 py-3 min-h-[76px]">
        {badges.slice(0, 3).map((badge, i) => <BadgeIcon key={badge.id} badge={badge} size={i === 0 ? "lg" : "md"} />)}
        {badges.length === 0 && <p className="text-sm text-[var(--text-tertiary)]">No badges yet</p>}
      </div>

      {badges[0] && (
        <div className="mb-3">
          <div className="text-xs text-[var(--text-tertiary)]">Most recent badge</div>
          <div className="text-sm font-medium">{badges[0].name}</div>
        </div>
      )}
      {upcoming[0] && <Progress badge={upcoming[0]} />}

      <dialog
        ref={dialog}
        aria-label="All badges"
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto w-[min(92vw,560px)] max-h-[80vh] rounded-xl p-0 bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-primary)] backdrop:bg-black/60"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold">Badges</h2>
            <button onClick={close} aria-label="Close" className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {badges.map((badge) => (
              <div key={badge.id} className="flex flex-col items-center text-center gap-2">
                <BadgeIcon badge={badge} />
                <div><div className="text-xs font-medium">{badge.name}</div><div className="text-[11px] text-[var(--text-tertiary)]">{when(badge.earnedAt)}</div></div>
              </div>
            ))}
          </div>
          {badges.length === 0 && <p className="text-sm text-[var(--text-tertiary)]">No badges yet.</p>}
          {upcoming.length > 0 && (
            <>
              <h3 className="text-sm font-semibold mt-7 mb-4">Next badges</h3>
              <div className="space-y-4">{upcoming.map((badge) => <Progress key={badge.id} badge={badge} />)}</div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
