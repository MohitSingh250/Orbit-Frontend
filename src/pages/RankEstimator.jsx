import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Check, Minus } from "lucide-react";
import RankCurve from "../components/RankCurve";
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
    <ul className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-4">
      {CUTOFFS.map(([name, cutoff]) => {
        const [text, color, Icon] = low >= cutoff ? ["Enough", "text-success", Check] : high < cutoff ? ["Not enough", "text-muted", Minus] : ["Close to the line", "text-medium", Minus];
        return (
          <li key={name}>
            <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${color}`}><Icon size={15} strokeWidth={2.5} /> {text}</span>
            <span className="block font-medium">{name}</span>
            <span className="block text-[13px] text-faint">{cutoff} percentile</span>
            <span className="block text-[13px] text-faint">about {marksFor(cutoff)} marks</span>
          </li>
        );
      })}
    </ul>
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
    <Page title="Rank estimator" description="Pull the point to your marks and see roughly which rank they would have brought in JEE Main 2026.">
      <section aria-label="Marks and rank" className="card grid grid-cols-1 desk:grid-cols-[288px_minmax(0,1fr)]">
        <div className="flex flex-col p-5 sm:p-6 max-desk:border-b desk:border-r border-line-soft">
          <label htmlFor="marks" className="label">Your marks out of {MAX_MARKS}</label>
          <input id="marks" type="number" inputMode="numeric" min="0" max={MAX_MARKS} value={typed} onChange={(e) => setTyped(e.target.value)} className="input !w-32 !min-h-[56px] !text-[26px] font-bold text-center tabular-nums" />
          <dl aria-live="polite" className="mt-5 grid grid-cols-2 desk:grid-cols-1 gap-x-6 gap-y-4">
            <div><dt className="text-[13px] text-faint">All-India rank</dt><dd className="mt-0.5 text-xl sm:text-2xl leading-tight font-bold tracking-[-0.02em]">{rankText(result)}</dd></div>
            <div><dt className="text-[13px] text-faint">Percentile</dt><dd className="mt-0.5 text-xl sm:text-2xl leading-tight font-bold tracking-[-0.02em]">{percentileText(result)}</dd></div>
          </dl>
          <p className="mt-auto pt-5 text-[13px] text-muted text-pretty">An estimate only. NTA publishes no table of marks, and a hard shift gives more for the same marks than an easy one.</p>
        </div>
        <div className="min-w-0 p-5 sm:p-6">
          <div role="group" aria-label="The rank you want" className="mb-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1.5 text-[13px] font-semibold text-muted">The rank I want</span>
            {GOALS.map((rank) => <button key={rank} type="button" aria-pressed={goal === rank} onClick={() => setGoal(rank)} className="chip !px-2.5">{indian(rank)}</button>)}
          </div>
          <RankCurve marks={marks} goal={{ rank: goal, marks: wanted }} text={`${marks} marks, rank ${rankText(result)}`} onChange={(value) => setTyped(String(value))} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p aria-live="polite" className="text-muted">The top {indian(goal)} took about <b className="font-semibold text-ink">{wanted} marks</b>, {missing > 0 ? <>that is <b className="font-semibold text-brand-text">{missing} more</b> than yours.</> : "and you are there."}</p>
            <Link to="/syllabus" className="btn btn-secondary">What to study for it <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="card mt-4 p-5 sm:p-6">
        <h2 className="text-lg">Enough for JEE Advanced?</h2>
        <p className="mt-0.5 mb-4 text-sm text-muted">Compared with the lowest percentile that qualified in 2026.</p>
        <Cutoffs {...result} />
      </section>

      <details className="mt-4 card group">
        <summary className="px-5 sm:px-6 py-4 font-semibold">The whole table</summary>
        <div className="max-h-[420px] overflow-y-auto border-t border-line-soft">
          <table className="table">
            <thead><tr><th>Marks</th><th className="text-right">Percentile</th><th className="text-right">Rank</th></tr></thead>
            <tbody>
              {BANDS.map(([from, to]) => {
                const row = estimate(from);
                return <tr key={from} className={marks >= from && marks <= to ? "font-semibold text-brand-text" : ""}><td className="tabular-nums">{from} to {to}</td><td className="text-right !normal-nums">{percentileText(row)}</td><td className="text-right !normal-nums">{rankText(row)}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-4 text-[13px] text-faint max-w-[80ch]">
        Based on marks that students reported to coaching sites after JEE Main 2026 ({SOURCES.map(([name, url], i) => <span key={url}>{i > 0 && "; "}<a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">{name}</a></span>)}) and on {indian(CANDIDATES)} students who sat Paper 1.
      </p>
    </Page>
  );
}
