import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Minus } from "lucide-react";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";
import { BANDS, CANDIDATES, CUTOFFS, MAX_MARKS, estimate, marksFor, percentileForRank, percentileText, rankText } from "../utils/rank";

const SOURCES = [
  ["Manabadi, marks and percentile", "https://www.manabadi.co.in/entrance-exams/jee-main-marks-vs-percentile-vs-rank/"],
  ["Motion, marks and rank", "https://motion.ac.in/examinfo/jee-main-marks-vs-rank/"],
];
const GOALS = [1000, 5000, 10000, 25000, 50000, 100000];
const indian = (n) => n.toLocaleString("en-IN");

function Marks({ marks, onChange }) {
  return (
    <div>
      <label htmlFor="marks" className="label">Your marks out of {MAX_MARKS}</label>
      <div className="flex items-center gap-4">
        <input id="marks" type="number" min="0" max={MAX_MARKS} value={marks} onChange={(e) => onChange(e.target.value)} className="input !w-24 !min-h-[52px] !text-xl font-bold text-center tabular-nums" />
        <input type="range" min="0" max={MAX_MARKS} value={Number(marks) || 0} onChange={(e) => onChange(e.target.value)} aria-label="Your marks" style={{ "--filled": `${(Math.min(MAX_MARKS, Math.max(0, Number(marks) || 0)) / MAX_MARKS) * 100}%` }} className="range flex-1 min-w-0" />
      </div>
    </div>
  );
}

/** Which categories these marks would have qualified for JEE Advanced in 2026. The cutoff can lie inside the band. */
function Cutoffs({ low, high }) {
  return (
    <ul className="divide-y divide-line-soft">
      {CUTOFFS.map(([name, cutoff]) => {
        const [text, color, Icon] = low >= cutoff ? ["Enough in 2026", "text-success", Check] : high < cutoff ? ["Not enough in 2026", "text-muted", Minus] : ["Close to the line", "text-medium", Minus];
        return (
          <li key={name} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="w-24 font-medium">{name}</span>
            <span className="text-faint">{cutoff}</span>
            <span className={`ml-auto inline-flex items-center gap-1.5 font-medium ${color}`}><Icon size={15} strokeWidth={2.5} /> {text}</span>
          </li>
        );
      })}
    </ul>
  );
}

export default function RankEstimator() {
  const [params] = useSearchParams();
  const [marks, setMarks] = useState(params.get("marks") || "150");
  const [goal, setGoal] = useState(10000);
  const result = estimate(marks);

  return (
    <Page title="Rank estimator" description="See roughly which percentile and rank your JEE Main marks would have brought in 2026." width="medium">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <OrbitArt color="var(--brand-orange)" seed={3} />
        <div className="relative max-w-[520px]"><Marks marks={marks} onChange={setMarks} /></div>
        <dl aria-live="polite" className="relative mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-6">
          <div><dt className="text-sm text-muted">Percentile</dt><dd className="mt-1 text-[30px] sm:text-[36px] leading-tight font-bold tracking-[-0.02em]">{percentileText(result)}</dd></div>
          <div><dt className="text-sm text-muted">All-India rank</dt><dd className="mt-1 text-[30px] sm:text-[36px] leading-tight font-bold tracking-[-0.02em]">{rankText(result)}</dd></div>
        </dl>
        <p className="relative mt-6 max-w-[64ch] text-sm text-muted">
          This is an estimate. NTA works out percentiles for each shift on its own and publishes no table of marks, so the same marks can bring more in a hard shift and less in an easy one.
        </p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2 items-start">
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg">Qualifying for JEE Advanced</h2>
          <p className="mt-1 mb-2 text-sm text-muted">The lowest percentile that qualified in 2026, by category.</p>
          <Cutoffs {...result} />
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="text-lg">Marks for a rank</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Choose the rank you want.</p>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((rank) => <button key={rank} type="button" aria-pressed={goal === rank} onClick={() => setGoal(rank)} className="chip">Top {indian(rank)}</button>)}
          </div>
          <p aria-live="polite" className="mt-6 text-sm text-muted">In 2026 that took about <b className="block mt-0.5 text-[30px] leading-tight font-bold tracking-[-0.02em] text-ink">{marksFor(percentileForRank(goal))} marks</b></p>
          <Link to="/syllabus" className="btn btn-secondary mt-5">See what to study for it</Link>
        </section>
      </div>

      <details className="mt-4 card group">
        <summary className="px-5 sm:px-6 py-4 font-semibold">The whole table</summary>
        <div className="max-h-[420px] overflow-y-auto border-t border-line-soft">
          <table className="table">
            <thead><tr><th>Marks</th><th className="text-right">Percentile</th><th className="text-right">Rank</th></tr></thead>
            <tbody>
              {BANDS.map(([from, to]) => {
                const row = estimate(from);
                return <tr key={from} className={result.marks >= from && result.marks <= to ? "font-semibold text-brand-text" : ""}><td className="tabular-nums">{from} to {to}</td><td className="text-right !normal-nums">{percentileText(row)}</td><td className="text-right !normal-nums">{rankText(row)}</td></tr>;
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
