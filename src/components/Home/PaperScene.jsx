import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useNow from "../../hooks/useNow";
import useMediaQuery from "../../hooks/useMediaQuery";
import useWidth from "../../hooks/useWidth";
import { clockTime, contestPhase, FORMATS, isAdvanced, PALETTE_STATES, withLocalClock } from "../../utils/contest";
import BigCountdown from "../Contest/BigCountdown";
import Lamp from "../Contest/Lamp";
import PaletteBubble from "../Contest/PaletteBubble";
import { H2, LARGE, WIDE } from "./look";
import usePublic from "./usePublic";

const MOON = 1000; // The radius of the ground
const TOP = 290; // Where the lamp stands
// A made-up paper in the middle of the exam, one row for each subject
const PAPERS = {
  "jee-main": ["aasaaAamaaaasaaaaAaasamaa", "aaasaamaasaaAasaama......", "aasaa...................."],
  "jee-advanced": ["aasaaAamaasaaasaam", "aaamaasaaA........", "aas..............."],
};
const STATE = { a: "answered", s: "skipped", m: "marked", A: "markedAnswered", ".": "new" };
const NEXT = { ".": "a", a: "m", m: "A", A: "s", s: "." };
const NAME = Object.fromEntries(PALETTE_STATES.map((state) => [state.id, state.label]));
const readContests = ({ current, serverNow }) => current.map((c) => withLocalClock(c, serverNow));
const formatOf = (contest) => (isAdvanced(contest) ? "jee-advanced" : "jee-main");

/** The time until the next contest of this kind, or until the end of the one that is running. Without a contest it says when they are. */
function Clock({ format, contests }) {
  const now = useNow();
  const contest = contests.filter((c) => formatOf(c) === format && contestPhase(c, now) !== "ended").sort((a, b) => a.startsAt - b.startsAt)[0];
  if (!contest) {
    const [day, time] = FORMATS[format].rhythm.split(", ");
    return (
      <>
        <p className="min-h-[82px] text-[30px] sm:text-[34px] leading-[1.15] font-semibold tracking-[-0.03em]">{day}<br />{time}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">The same paper for everyone. <Link to="/contests" className="link inline-flex items-center gap-1">See all contests <ArrowRight size={14} /></Link></p>
      </>
    );
  }
  const live = contestPhase(contest, now) === "live";
  const start = new Date(contest.startsAt);
  return (
    <div className="animate-fade">
      <div className="min-h-[82px]"><BigCountdown open target={live ? contest.closesAt : contest.startsAt} now={now} /></div>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        <span className="block truncate font-medium text-ink">{contest.title}</span>
        {live
          ? <><b className="font-semibold text-danger">Live now</b>, open until {clockTime(contest.closesAt)}. </>
          : <>{start.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}, {clockTime(start)}. </>}
        <Link to={`/contest/${contest._id}`} className="link inline-flex items-center gap-1">{live ? "Open it" : "See this contest"} <ArrowRight size={14} /></Link>
      </p>
    </div>
  );
}

/** The contest part: the lamp on its moon, and the question palette of the exam on the ground in its light. */
export default function PaperScene() {
  const box = useRef(null);
  const palette = useRef(null);
  const width = useWidth(box);
  const [chosen, setChosen] = useState(null);
  const [papers, setPapers] = useState(PAPERS);
  const [place, setPlace] = useState(0); // The question that the Tab key goes to
  const contests = usePublic("/contests", readContests).data || [];
  const live = contests.find((c) => contestPhase(c) === "live");
  const format = chosen || (live ? formatOf(live) : "jee-main");
  const wide = useMediaQuery(LARGE) && width > 0;
  const rows = papers[format];
  const each = rows[0].length;
  const shown = wide ? rows : rows.slice(0, 1);
  const all = shown.join("");

  const change = (at) => {
    const [row, i] = [Math.floor(at / each), at % each];
    setPlace(at);
    setPapers((old) => ({ ...old, [format]: old[format].map((line, n) => (n === row ? line.slice(0, i) + NEXT[line[i]] + line.slice(i + 1) : line)) }));
  };
  const walk = (e) => {
    const line = wide ? each : width > 590 ? 13 : 7;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: line, ArrowUp: -line }[e.key];
    const next = place + step;
    if (!step || next < 0 || next >= all.length) return;
    e.preventDefault();
    setPlace(next);
    palette.current.querySelectorAll("button")[next].focus();
  };
  const bubble = (at) => {
    const state = STATE[all[at]];
    return { state, "data-state": state, tabIndex: at === place ? 0 : -1, onClick: () => change(at), "aria-label": `Question ${at + 1}, ${NAME[state]}`, children: at + 1 };
  };

  const pitch = Math.min(44, 850 / each);
  return (
    <section data-theme="dark" aria-labelledby="contest" className="fp-paper">
      <div className={`${WIDE} max-lg:pt-16 max-lg:pb-14`}>
        <div ref={box} className="relative lg:h-[590px] sm:max-lg:grid grid-cols-[minmax(0,1fr)_240px] gap-x-8">
          {wide && <img src="/space/fp-ground.webp" alt="" aria-hidden="true" loading="lazy" className="fp-ground" style={{ left: width / 2 - 760, top: TOP - 20 }} />}
          <div className="lg:absolute lg:left-0 lg:top-[78px] lg:w-[380px]">
            <h2 id="contest" className={H2}>Sit the full paper, against the clock</h2>
            <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-muted">The pattern of the exam and one clock for everyone. Afterwards you get a rank, a rating and every solution.</p>
          </div>
          <div className="lg:absolute max-sm:my-8 sm:max-lg:row-span-2 self-center lg:-translate-x-[60%]" style={wide ? { left: width / 2, top: TOP - 262 } : undefined}>
            <Lamp phase={live ? "live" : "upcoming"} loading="lazy" className="h-[200px] sm:h-[270px] max-lg:mx-auto" />
          </div>
          <div className="@container sm:max-lg:mt-8 lg:absolute lg:right-0 lg:top-[78px] fp-clock">
            <div role="group" aria-label="Kind of paper" className="tab-pills w-fit flex">
              {Object.entries(FORMATS).map(([key, { label }]) => <button key={key} type="button" className="tab" aria-pressed={key === format} onClick={() => { setChosen(key); setPlace(0); }}>{label}</button>)}
            </div>
            <div className="mt-6 min-h-[150px]"><Clock key={format} format={format} contests={contests} /></div>
          </div>

          <div ref={palette} role="group" aria-label="Example paper. Choose a question to change its state." onKeyDown={walk} className={wide ? undefined : "mt-6 col-span-2 grid grid-cols-[repeat(7,36px)] sm:grid-cols-[repeat(13,36px)] gap-2.5 max-[22.4rem]:gap-1.5 justify-center"}>
            {[...all].map((_, at) => {
              if (!wide) return <PaletteBubble key={at} {...bubble(at)} />;
              const r = MOON - 66 - Math.floor(at / each) * 39;
              const a = ((at % each) - (each - 1) / 2) * (pitch / r);
              const [x, y] = [r * Math.sin(a), MOON - r * Math.cos(a)];
              return <PaletteBubble key={at} {...bubble(at)} className="fp-bubble" style={{ left: width / 2 + x, top: TOP + y, "--lit": Math.min(1, Math.max(0.72, 1.3 - Math.hypot(x, y + 60) / 700)) }} />;
            })}
          </div>
          <div className="lg:absolute lg:inset-x-0 lg:bottom-0 max-lg:mt-7 col-span-2 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-muted">
            <p className="max-lg:w-full max-lg:text-center"><b className="font-semibold text-ink">Example paper.</b> Press a number to change it.</p>
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {Object.entries(STATE).map(([key, id]) => <li key={id} className="inline-flex items-center gap-2"><PaletteBubble small state={id} className="scale-[.8]" /> {NAME[id]} <b className="min-w-[2ch] font-semibold text-ink tabular-nums">{all.split(key).length - 1}</b></li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
