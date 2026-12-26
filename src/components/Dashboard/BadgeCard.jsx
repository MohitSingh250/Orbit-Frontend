import { useState } from "react";
import Bar from "../ui/Bar";
import Modal from "../ui/Modal";
import { shortDate } from "../../utils/format";
import BadgeIcon from "./BadgeIcon";

function Progress({ badge }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-[13px] mb-1.5">
        <span className="text-muted truncate">{badge.name}</span>
        <span className="text-faint shrink-0 tabular-nums">{badge.progress} of {badge.target}</span>
      </div>
      <Bar value={badge.progress / badge.target} />
    </div>
  );
}

/** `badges` newest first; `upcoming` nearest first. */
export default function BadgeCard({ badges = [], upcoming = [] }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base">Badges <span className="ml-0.5 font-medium text-faint tabular-nums">{badges.length}</span></h2>
        <button onClick={() => setOpen(true)} className="btn btn-ghost btn-sm -mr-3">View all</button>
      </div>
      {badges.length > 0 ? (
        <div className="flex items-center gap-3 mb-4">{badges.slice(0, 4).map((badge) => <BadgeIcon key={badge.id} badge={badge} />)}</div>
      ) : (
        <p className="mb-4 text-sm text-muted">No badges yet. The first one is close.</p>
      )}
      {upcoming[0] && <Progress badge={upcoming[0]} />}

      <Modal open={open} onClose={() => setOpen(false)} title="Badges">
        {badges.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
            {badges.map((badge) => (
              <div key={badge.id} className="flex flex-col items-center text-center gap-2">
                <BadgeIcon badge={badge} size="lg" />
                <div><div className="text-sm font-semibold">{badge.name}</div><div className="text-[13px] text-faint">{badge.earnedAt ? shortDate(badge.earnedAt) : "Earned"}</div></div>
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted">No badges yet.</p>}
        {upcoming.length > 0 && (
          <>
            <h3 className="text-base mt-8 mb-4">Next badges</h3>
            <div className="space-y-4">{upcoming.map((badge) => <Progress key={badge.id} badge={badge} />)}</div>
          </>
        )}
      </Modal>
    </section>
  );
}
