import { range } from "../figures/math";
import { contestPhase } from "../../utils/contest";
import Lamp from "./Lamp";

const WEEK = 7 * 864e5;
const [MIDDLE, RING] = [220, 192];

/** How far the planet is on its way: the week before a contest, or the time that is left of a live one. */
const shareOf = ({ startsAt, closesAt }, now) => (now < startsAt ? 1 - Math.min(1, (startsAt - now) / WEEK) : Math.max(0, (closesAt - now) / (closesAt - startsAt)));

function Clock({ contest, now, live }) {
  const share = shareOf(contest, now);
  return (
    <svg viewBox="0 0 440 440" fill="none" aria-hidden="true" className="lamp-clock">
      <g stroke="var(--border-primary)" strokeWidth="1.5">
        {range(60).map((i) => <path key={i} d={`M${MIDDLE} ${i % 5 ? 10 : 6}V${i % 5 ? 15 : 17}`} transform={`rotate(${i * 6} ${MIDDLE} ${MIDDLE})`} opacity={i % 5 ? 0.8 : 1} stroke={i % 5 ? undefined : "var(--text-tertiary)"} />)}
        <circle cx={MIDDLE} cy={MIDDLE} r={RING} />
      </g>
      <circle cx={MIDDLE} cy={MIDDLE} r={RING} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - share} transform={`rotate(-90 ${MIDDLE} ${MIDDLE})`} className={`lamp-arc ${live ? "" : "opacity-60"}`} />
      <g style={{ transform: `rotate(${share * 360}deg)` }} className="lamp-planet"><circle cx={MIDDLE} cy={MIDDLE - RING} r="7.5" fill="var(--brand-orange)" stroke="var(--bg-primary)" strokeWidth="4" /></g>
    </svg>
  );
}

/**
 * The top of the contest pages, lit by the contest lamp. Around the lamp runs the clock of the `contest`: in the week before it
 * the line grows, and while it is live the line gets shorter. The lamp is out when the contest is over. It is a night scene in
 * both themes. `foot` is a row over the whole width.
 */
export default function LampHero({ contest, now, heading, foot, children }) {
  const phase = contest ? contestPhase(contest, now) : "upcoming";
  const out = phase === "ended";
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden bg-canvas text-ink border-b border-line">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-7 pb-8 md:py-7 grid grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_1fr] items-start gap-x-4 md:gap-x-8">
        <div className="min-w-0 max-md:self-center">{heading}</div>
        <div className={`relative md:row-span-2 self-center justify-self-end grid place-items-center w-[132px] h-[132px] sm:w-[220px] sm:h-[220px] md:w-[340px] desk:w-[410px] desk:mr-4 ${out ? "md:h-[290px]" : "md:h-[340px] desk:h-[410px]"}`}>
          {contest && !out && <Clock contest={contest} now={now} live={phase === "live"} />}
          <Lamp phase={phase} className={`h-[104px] sm:h-[172px] ${out ? "md:h-[240px]" : "md:h-[258px] desk:h-[316px]"}`} />
        </div>
        <div className="@container min-w-0 max-md:col-span-2 max-md:mt-6">{children}</div>
        {foot && <div className="col-span-2 min-w-0 mt-7">{foot}</div>}
      </div>
    </section>
  );
}
