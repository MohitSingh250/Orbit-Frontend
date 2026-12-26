import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import api from "../../api";
import useNow from "../../hooks/useNow";
import { FORMATS, PALETTE_STATES, contestPhase, withLocalClock } from "../../utils/contest";
import BigCountdown from "../Contest/BigCountdown";
import PaletteBubble from "../Contest/PaletteBubble";
import PhaseLabel from "../Contest/PhaseLabel";

const PALETTE = "answered answered skipped answered markedAnswered answered answered answered marked answered skipped answered new new new new new new".split(" ");

/** A small copy of the exam screen: the time left and the question palette. */
function ExamPreview() {
  return (
    <div className="card shadow-modal p-5" role="img" aria-label="Example of the exam screen, with the time left and the question palette">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold">Physics</span>
        <span className="flex items-center gap-2 h-9 px-3 rounded-[10px] bg-fill font-semibold"><Clock size={16} className="text-brand-text" /> 01:42:08</span>
      </div>
      <div className="mt-5 grid grid-cols-6 gap-3 justify-items-center">
        {PALETTE.map((state, i) => <PaletteBubble key={i} state={state} current={i === 11}>{i + 1}</PaletteBubble>)}
      </div>
      <div className="mt-5 pt-4 border-t border-line grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px] text-muted">
        {PALETTE_STATES.slice(0, 4).map(({ id, label, style }) => (
          <span key={id} className="flex items-center gap-2"><span className={`w-3 h-3 ${style.split(" ")[0]} ${id === "marked" ? "rounded-full" : "rounded-[3px]"} ${id === "new" ? "border border-faint" : ""}`} /> {label}</span>
        ))}
      </div>
    </div>
  );
}

/** The contest part of the home page, in the light of the contest lamp, with the real next contest. */
export default function ContestBand({ headingClass }) {
  const now = useNow();
  const [contests, setContests] = useState([]);

  useEffect(() => {
    api.get("/contests")
      .then(({ data }) => setContests(data.current.map((c) => withLocalClock(c, data.serverNow))))
      .catch((err) => console.error("Could not load the next contest:", err));
  }, []);

  const open = contests.filter((c) => contestPhase(c, now) !== "ended");
  const contest = open.find((c) => contestPhase(c, now) === "live") || open[0];
  const live = !!contest && contestPhase(contest, now) === "live";

  return (
    <section data-theme="dark" className="relative isolate overflow-hidden mt-24 sm:mt-32 bg-canvas text-ink border-y border-line">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,370px)] lg:grid-rows-[1fr_auto_1fr] items-center gap-x-4 lg:gap-x-6 xl:gap-x-10">
        <h2 className={`${headingClass} lg:self-end`}>Sit the full paper, against the clock</h2>
        <div aria-hidden="true" className="relative justify-self-center lg:row-span-3 max-sm:-mr-1">
          <span className={`lamp-light ${live ? "lamp-light-live" : ""}`} />
          <img src="/contest-lamp.webp" alt="" loading="lazy" width="417" height="800" className="lamp-picture relative w-auto h-[180px] sm:h-[220px] lg:h-[400px] max-w-none" />
        </div>
        <div className="min-w-0 max-md:col-span-2 mt-6 lg:mt-4 lg:row-start-2">
          <p className="max-w-[48ch] text-base text-muted text-pretty">
            The JEE paper pattern, one clock for everyone and the same question palette as the exam. Afterwards you get a rank, a rating and every solution.
          </p>
          <div className="mt-7 pt-6 border-t border-line sm:min-h-[232px]">
            {contest ? (
              <div className="animate-fade">
                <PhaseLabel contest={contest} now={now} />
                <h3 className="mt-1.5 mb-5 text-[21px] leading-tight">{contest.title}</h3>
                <BigCountdown target={live ? contest.closesAt : contest.startsAt} now={now} />
                <Link to={`/contest/${contest._id}`} className="btn btn-lg btn-secondary mt-5 max-sm:w-full">{live ? "Open the live contest" : "See this contest"} <ArrowRight size={17} /></Link>
              </div>
            ) : (
              <>
                <dl className="space-y-4">
                  {Object.values(FORMATS).map(({ label, rhythm }) => <div key={label}><dt className="text-[21px] font-semibold tracking-[-0.01em]">{label}</dt><dd className="mt-0.5 text-muted">{rhythm}</dd></div>)}
                </dl>
                <Link to="/contests" className="btn btn-lg btn-secondary mt-6 max-sm:w-full">See all contests <ArrowRight size={17} /></Link>
              </>
            )}
          </div>
        </div>
        <div className="min-w-0 max-md:col-span-2 max-md:mt-10 lg:col-start-3 lg:row-start-1 lg:row-span-3"><ExamPreview /></div>
      </div>
    </section>
  );
}
