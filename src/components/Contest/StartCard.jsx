import CountdownTimer from "../CountdownTimer";
import { formatDuration } from "../../utils/day";
import Lamp from "./Lamp";

/** The way into a paper. The lamp is out until the student has promised to work alone. */
export default function StartCard({ contest, virtual, waiting, needsPromise, fair, onFair, opening, onOpen }) {
  const lit = !needsPromise || fair;
  const time = "mt-1 block text-[34px] leading-tight font-semibold tracking-[-0.02em]";
  return (
    <section data-theme="dark" aria-label="Start" className="card relative isolate overflow-hidden text-ink p-5 [--lamp-light:460px]">
      <div className="flex items-end justify-between gap-4 min-h-[172px]">
        <div className="self-center">
          <p className="text-sm text-muted">{virtual ? "Your time" : waiting ? "Opens in" : "Ends in"}</p>
          {virtual
            ? <p className={time}>{formatDuration(contest.closesAt - contest.startsAt)}</p>
            : <CountdownTimer target={waiting ? contest.startsAt : contest.closesAt} className={time} />}
        </div>
        <Lamp phase={!lit ? "ended" : waiting ? "upcoming" : "live"} className="h-[136px] mr-3" />
      </div>
      {needsPromise && (
        <label className="mt-4 flex items-start gap-3 rounded-xl border border-line bg-fill/60 p-3.5 text-sm cursor-pointer hover:border-faint transition-colors">
          <input type="checkbox" checked={fair} onChange={(e) => onFair(e.target.checked)} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-brand" />
          <span>I will work alone, without AI tools, other people or solutions from the internet. I know that I can be disqualified if I do not.</span>
        </label>
      )}
      <button type="button" onClick={onOpen} disabled={waiting || opening || !lit} className="btn btn-lg btn-primary w-full mt-4">
        {opening ? "Opening…" : waiting && fair ? "It opens by itself" : contest.running ? "Continue" : virtual ? "Start virtual contest" : "Start"}
      </button>
      {waiting && needsPromise && <p className="mt-3 text-center text-[13px] text-muted">{fair ? "Stay on this page. Your paper opens at the start." : "Tick the box now, and your paper opens by itself at the start."}</p>}
    </section>
  );
}
