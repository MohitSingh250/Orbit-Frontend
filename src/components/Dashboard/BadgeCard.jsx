import { useState } from "react";
import { plural, shortDate } from "../../utils/format";
import Bar from "../ui/Bar";
import Modal from "../ui/Modal";
import BadgeIcon from "./BadgeIcon";
import CardHead from "./CardHead";

const SHOWN = 6;
const noteOf = (badge) => (badge.target ? `${badge.progress} of ${badge.target}` : badge.earnedAt ? shortDate(badge.earnedAt) : "Earned");

/** All badges of one kind with their names. */
function Shelf({ badges }) {
  return (
    <ul className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-7">
      {badges.map((badge) => (
        <li key={badge.id} className="flex flex-col items-center gap-2.5 text-center leading-tight">
          <BadgeIcon badge={badge} className="w-full max-w-[96px]" />
          <span className="w-full">
            <span className="block text-[13px] font-semibold text-balance">{badge.name}</span>
            <span className="mt-0.5 block text-xs text-faint tabular-nums">{noteOf(badge)}</span>
            {badge.target > 0 && <Bar value={badge.progress / badge.target} color="var(--gold)" label={noteOf(badge)} className="!h-1 mt-2 mx-auto max-w-[72px]" />}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The newest badges of a student and the one that is closest. `badges` newest first; `upcoming` nearest first. */
export default function BadgeCard({ badges = [], upcoming = [] }) {
  const [open, setOpen] = useState(false);
  const [pointed, setPointed] = useState(null);
  // Full rows only: badges that are still to come fill the last one. The closest of them has its own place below.
  const row = [...badges, ...(badges.length ? upcoming.slice(1) : upcoming)].slice(0, SHOWN);
  const shown = row.length > 3 ? row.slice(0, row.length - (row.length % 3)) : row;
  const told = shown.find((badge) => badge.id === pointed) || shown[0];
  const [next] = upcoming;

  return (
    <>
      <CardHead title="Badges" note={badges.length}>
        <button type="button" onClick={() => setOpen(true)} aria-label="View all badges" className="btn btn-ghost btn-sm -mr-3">View all</button>
      </CardHead>
      {told ? (
        <>
          <ul className="mt-auto mx-auto w-full max-w-[270px] grid grid-cols-3 gap-2.5 @xl:flex @xl:max-w-none @xl:justify-center @xl:gap-4" onPointerLeave={() => setPointed(null)}>
            {shown.map((badge) => (
              <li key={badge.id} className="@xl:w-24">
                <button type="button" onClick={() => setOpen(true)} onPointerEnter={() => setPointed(badge.id)} onFocus={() => setPointed(badge.id)} onBlur={() => setPointed(null)} aria-label={`${badge.name}, ${noteOf(badge)}`} className="block w-full rounded-full">
                  <BadgeIcon badge={badge} className="w-full" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3.5 mb-auto text-center leading-tight"><span className="block truncate text-sm font-semibold">{told.name}</span><span className="mt-1 block text-xs text-faint">{noteOf(told)}</span></p>
        </>
      ) : <p className="py-10 text-center text-sm text-muted">No badges yet</p>}
      {next && badges.length > 0 && (
        <div className="mt-4 pt-4 border-t border-line-soft flex items-center gap-3">
          <BadgeIcon badge={next} className="w-10" />
          <div className="flex-1 min-w-0">
            <p className="mb-2 flex items-baseline justify-between gap-3 text-[13px]"><b className="truncate font-semibold">{next.name}</b><span className="shrink-0 text-faint tabular-nums">{noteOf(next)}</span></p>
            <Bar value={next.progress / next.target} color="var(--gold)" label={`Next badge: ${noteOf(next)}`} className="!h-1" />
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Badges" size="lg" description={badges.length ? `${plural(badges.length, "badge")} won so far.` : "The first one is close."}>
        {badges.length > 0 && <Shelf badges={badges} />}
        {upcoming.length > 0 && (
          <>
            <h3 className={`text-base mb-5 ${badges.length ? "mt-9" : ""}`}>Next badges</h3>
            <Shelf badges={upcoming} />
          </>
        )}
      </Modal>
    </>
  );
}
