import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Minus } from "lucide-react";
import SlideRule from "../components/Rank/SlideRule";
import Page from "../components/ui/Page";
import { BANDS, CANDIDATES, CUTOFFS, MAX_MARKS, estimate, marksFor, percentileForRank, percentileText, rankText } from "../utils/rank";

const SOURCES = [
  ["Manabadi, marks and percentile", "https://www.manabadi.co.in/entrance-exams/jee-main-marks-vs-percentile-vs-rank/"],
  ["Motion, marks and rank", "https://motion.ac.in/examinfo/jee-main-marks-vs-rank/"],
];
const GOALS = [1000, 5000, 10000, 25000, 50000, 100000];
const indian = (n) => n.toLocaleString("en-IN");

/** Which categories these marks would have qualified for JEE Advanced in 2026. The cutoff can lie inside the band. */
function Cutoffs({ low, high }) {
  return (
    <ul className="rank-lines">
      {CUTOFFS.map(([name, cutoff]) => {
        const [text, color, Icon] = low >= cutoff ? ["Enough", "text-success", Check] : high < cutoff ? ["Not enough", "text-muted", Minus] : ["Close to the line", "text-medium", Minus];
        return (
          <li key={name}>
            <span><b className="block font-semibold">{name}</b><span className="text-[13.5px] text-muted">{cutoff} percentile, about {marksFor(cutoff)} marks</span></span>
            <span className={`inline-flex items-center gap-1.5 text-[15px] font-semibold ${color}`}><Icon size={16} strokeWidth={2.8} aria-hidden="true" /> {text}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** All bands. The one of the marks is always in sight. */
function Bands({ marks }) {
  const box = useRef(null);
  const row = useRef(null);
  const now = BANDS.findIndex(([from]) => marks >= from);
  useEffect(() => {
    box.current.scrollTop = row.current.offsetTop - box.current.clientHeight / 2;
  }, [now]);
  return (
    <div ref={box} tabIndex={0} role="region" aria-label="All marks" className="rank-table relative">
      <table className="table">
        <thead><tr><th>Marks</th><th className="text-right">Percentile</th><th className="text-right">Rank</th></tr></thead>
        <tbody>
          {BANDS.map(([from, to], i) => {
            const band = estimate(from);
            return <tr key={from} ref={i === now ? row : undefined} className={i === now ? "font-semibold text-brand-text" : ""}><td className="tabular-nums">{from} to {to}</td><td className="text-right !normal-nums">{percentileText(band)}</td><td className="text-right !normal-nums">{rankText(band)}</td></tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function RankEstimator() {
  const [params] = useSearchParams();
  const [typed, setTyped] = useState(params.get("marks") || "150");
  const [goal, setGoal] = useState(10000);
  const result = estimate(typed);
  const { marks } = result;
  const wanted = marksFor(percentileForRank(goal));
  const missing = wanted - marks;

  return (
    <Page title="What rank do your marks bring?" description="Pull the glass to your marks. The percentile and the rank of JEE Main 2026 stand in the same line." width="full" className="rank-frame">
      <section aria-label="Marks and rank">
        <dl className="rank-result">
          <div><dt><label htmlFor="marks">Your marks</label></dt><dd><input id="marks" type="number" inputMode="numeric" min="0" max={MAX_MARKS} value={typed} onChange={(e) => setTyped(e.target.value)} /></dd></div>
          <div aria-live="polite" className="rank-place"><dt>All-India rank</dt><dd>{rankText(result)}</dd></div>
          <div aria-live="polite" className="rank-share"><dt>Percentile</dt><dd>{percentileText(result)}</dd></div>
        </dl>
        <SlideRule marks={marks} goal={{ marks: wanted, text: "My goal" }} text={`${marks} marks, rank ${rankText(result)}`} onChange={(value) => setTyped(String(value))} />
        <div className="rank-goal">
          <div className="grid gap-3">
            <div role="group" aria-label="The rank you want" className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 text-sm font-semibold">The rank I want</span>
              {GOALS.map((rank) => <button key={rank} type="button" aria-pressed={goal === rank} onClick={() => setGoal(rank)} className="chip !px-3">{indian(rank)}</button>)}
            </div>
            <p aria-live="polite" className="text-muted">The top {indian(goal)} took about <b className="font-semibold text-ink">{wanted} marks</b>, {missing > 0 ? <>that is <b className="font-semibold text-brand-text">{missing} more</b> than yours.</> : "and you are there."}</p>
          </div>
          <Link to="/syllabus" className="btn btn-primary btn-lg">What to study for it <ArrowRight size={18} /></Link>
        </div>
      </section>

      <div className="rank-more">
        <section className="card p-5 sm:px-6">
          <h2 className="text-lg">Enough for JEE Advanced?</h2>
          <p className="mt-0.5 mb-2 text-sm text-muted">Compared with the lowest percentile that qualified in 2026.</p>
          <Cutoffs {...result} />
        </section>
        <section className="card overflow-hidden">
          <h2 className="px-5 sm:px-6 pt-5 text-lg">All marks</h2>
          <p className="mt-0.5 mb-3 px-5 sm:px-6 text-sm text-muted">Every ten marks, and what they brought.</p>
          <Bands marks={marks} />
        </section>
      </div>
      <p className="mt-4 text-[13px] text-faint text-pretty">
        An estimate only: NTA publishes no table of marks, and a hard shift gives more for the same marks than an easy one. Based on marks that students reported to coaching sites after JEE Main 2026 ({SOURCES.map(([name, url], i) => <span key={url}>{i > 0 && "; "}<a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">{name}</a></span>)}) and on {indian(CANDIDATES)} students who sat Paper 1.
      </p>
    </Page>
  );
}
