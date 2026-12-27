import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { plural, shortDate } from "../../utils/format";
import Bar from "../ui/Bar";
import Medal from "../ui/Medal";
import Modal from "../ui/Modal";
import BadgeIcon from "./BadgeIcon";
import CardHead from "./CardHead";

const noteOf = (badge) => (badge.target ? `${badge.progress} of ${badge.target}` : badge.earnedAt ? shortDate(badge.earnedAt) : "Earned");

/** All medals of one kind with their names. */
function Shelf({ badges }) {
  return (
    <ul className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-6">
      {badges.map((badge) => (
        <li key={badge.id} className="flex flex-col items-center gap-2.5 text-center leading-tight">
          <BadgeIcon badge={badge} className="w-full max-w-[92px]" />
          <span>
            <span className="block text-[13px] font-semibold text-balance">{badge.name}</span>
            <span className="mt-0.5 block text-xs text-faint tabular-nums">{noteOf(badge)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Medals standing in a circle without an end. The one in front can be turned over: the day it was won is on its back. */
function Coins({ badges }) {
  const [front, setFront] = useState(0);
  const [turned, setTurned] = useState(false);
  const start = useRef(null);
  const count = badges.length;
  const go = (index) => {
    setTurned(false);
    setFront((index + count) % count);
  };
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(front + step);
    e.currentTarget.querySelectorAll(".coin")[(front + step + count) % count].focus();
  };
  const onPointerUp = (e) => {
    const way = start.current === null ? 0 : e.clientX - start.current;
    start.current = null;
    if (Math.abs(way) > 30) go(front + (way < 0 ? 1 : -1));
  };
  const badge = badges[front];
  const arrow = "absolute top-1/2 z-20 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-faint hover:text-ink hover:bg-fill";

  return (
    <div>
      <div role="group" aria-label="Medals, newest first" onKeyDown={onKeyDown} onPointerDown={(e) => { start.current = e.pointerType === "mouse" ? null : e.clientX; }} onPointerUp={onPointerUp} className="coins relative h-[136px] touch-pan-y">
        {count > 1 && <button type="button" onClick={() => go(front - 1)} aria-label="Previous medal" className={`${arrow} -left-2`}><ChevronLeft size={18} /></button>}
        {badges.map((b, i) => {
          const half = Math.floor((count - 1) / 2);
          const away = ((i - front + half + count) % count) - half; // The short way round
          const seen = Math.abs(away) <= 2;
          const won = b.earnedAt && new Date(b.earnedAt);
          return (
            <button
              key={b.id} type="button" tabIndex={away === 0 ? 0 : -1} aria-hidden={!seen || undefined} aria-current={away === 0 || undefined}
              aria-label={`${b.name}, ${noteOf(b)}`} onClick={() => (away ? go(i) : setTurned(!turned && Boolean(won)))}
              className="coin" data-turned={(away === 0 && turned) || undefined} style={{ "--away": away, "--far": Math.min(3, Math.abs(away)), zIndex: 10 - Math.abs(away), opacity: seen ? 1 : 0, pointerEvents: seen ? undefined : "none" }}
            >
              <span className="coin-body">
                <BadgeIcon badge={b} className="coin-side" />
                {won && <Medal month={won.getMonth() + 1} earned text={won.getDate()} small={won.toLocaleDateString("en-IN", { month: "short" }).slice(0, 3)} className="coin-side coin-back" />}
              </span>
            </button>
          );
        })}
        {count > 1 && <button type="button" onClick={() => go(front + 1)} aria-label="Next medal" className={`${arrow} -right-2`}><ChevronRight size={18} /></button>}
      </div>
      <p aria-live="polite" className="mt-3 text-center leading-tight"><span className="block text-sm font-semibold truncate">{badge.name}</span><span className="mt-1 block text-xs text-faint">{noteOf(badge)}</span></p>
    </div>
  );
}

/** The medals of a student and the one that is closest. `badges` newest first; `upcoming` nearest first. */
export default function BadgeCard({ badges = [], upcoming = [] }) {
  const [open, setOpen] = useState(false);
  const [next] = upcoming;

  return (
    <div className="h-full flex flex-col">
      <CardHead title="Medals" note={badges.length}>
        <button type="button" onClick={() => setOpen(true)} aria-label="View all medals" className="btn btn-ghost btn-sm -mr-3">View all</button>
      </CardHead>
      <div className="flex-1 flex flex-col justify-center">{badges.length + upcoming.length > 0 ? <Coins badges={badges.length ? badges : upcoming} /> : <p className="py-10 text-center text-sm text-muted">No medals yet</p>}</div>
      {next && badges.length > 0 && (
        <div className="mt-4 pt-3.5 border-t border-line-soft">
          <p className="mb-2 flex items-baseline justify-between gap-3 text-[13px]"><span className="truncate"><span className="text-faint">Next</span> <b className="font-semibold">{next.name}</b></span><span className="shrink-0 text-faint tabular-nums">{noteOf(next)}</span></p>
          <Bar value={next.progress / next.target} color="var(--gold)" label={noteOf(next)} className="!h-1" />
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Medals" size="lg" description={badges.length ? `${plural(badges.length, "medal")} won so far.` : "The first one is close."}>
        {badges.length > 0 && <Shelf badges={badges} />}
        {upcoming.length > 0 && (
          <>
            <h3 className={`text-base mb-5 ${badges.length ? "mt-9" : ""}`}>Next medals</h3>
            <Shelf badges={upcoming} />
          </>
        )}
      </Modal>
    </div>
  );
}
