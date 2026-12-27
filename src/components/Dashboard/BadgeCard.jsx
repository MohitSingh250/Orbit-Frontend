import { useState } from "react";
import { plural, shortDate } from "../../utils/format";
import Modal from "../ui/Modal";
import BadgeIcon from "./BadgeIcon";

const SHOWN = 6;

/** One medal with its name. A click opens all of them. */
function Badge({ badge, onClick }) {
  const note = badge.target ? `${badge.progress} of ${badge.target}` : badge.earnedAt ? shortDate(badge.earnedAt) : "Earned";
  const Frame = onClick ? "button" : "div";
  return (
    <Frame {...(onClick && { type: "button", onClick, "aria-label": `${badge.name}, ${note}` })} className="group w-full flex flex-col items-center gap-2.5 rounded-xl text-center">
      <BadgeIcon badge={badge} className="w-full max-w-[92px] group-hover:scale-105 transition-transform duration-300" />
      <span className="leading-tight">
        <span className="block text-[13px] font-semibold text-balance">{badge.name}</span>
        <span className="mt-0.5 block text-xs text-faint tabular-nums">{note}</span>
      </span>
    </Frame>
  );
}

/** The shelf of medals: the newest ones, and the one that is closest. `badges` newest first; `upcoming` nearest first. */
export default function BadgeCard({ badges = [], upcoming = [] }) {
  const [open, setOpen] = useState(false);
  const next = upcoming.slice(0, Math.max(1, SHOWN - badges.length));
  const newest = badges.slice(0, SHOWN - next.length);
  const show = () => setOpen(true);

  return (
    <section>
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-lg">Medals <span className="ml-0.5 text-base font-medium text-faint tabular-nums">{badges.length}</span></h2>
        <button type="button" onClick={show} className="btn btn-ghost btn-sm -mr-3">View all</button>
      </div>
      <ul className="grid grid-cols-3 md:grid-cols-6 gap-x-4 gap-y-6">
        {[...newest, ...next].map((badge) => <li key={badge.id}><Badge badge={badge} onClick={show} /></li>)}
      </ul>

      <Modal open={open} onClose={() => setOpen(false)} title="Medals" size="lg" description={badges.length ? `${plural(badges.length, "medal")} won so far.` : "The first one is close."}>
        {badges.length > 0 && <ul className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-6">{badges.map((badge) => <li key={badge.id}><Badge badge={badge} /></li>)}</ul>}
        {upcoming.length > 0 && (
          <>
            <h3 className={`text-base mb-5 ${badges.length ? "mt-9" : ""}`}>Next medals</h3>
            <ul className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-6">{upcoming.map((badge) => <li key={badge.id}><Badge badge={badge} /></li>)}</ul>
          </>
        )}
      </Modal>
    </section>
  );
}
