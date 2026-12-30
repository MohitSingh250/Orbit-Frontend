import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListOrdered } from "lucide-react";
import useCoinRules from "../../hooks/useCoinRules";
import Earned from "../ui/Earned";
import OrbitRing from "../ui/OrbitRing";
import SectionNav from "../ui/SectionNav";
import "../Rating/rating.css";
import MarkedSheet from "./MarkedSheet";
import MarksSpread from "./MarksSpread";
import NextSteps from "./NextSteps";
import RatingResult from "./RatingResult";
import ResultQuestion from "./ResultQuestion";
import Strategy from "./Strategy";
import { contestColor, minus, percentileOf, signed } from "../../utils/contest";
import { shortTime } from "../../utils/day";
import { lessMotion } from "../../utils/motion";
import { MAX_MARKS, estimate, percentileText, rankText } from "../../utils/rank";
import { KINDS, accuracyText, kindOf } from "../../utils/result";

const MIN_SPREAD = 5; // students; with fewer there is no picture to show

/** This paper next to the last contest of the student. */
function SinceLast({ result, previous }) {
  const { percentile, score, maxScore, rank } = result;
  const same = previous.maxScore === maxScore;
  const steps = [
    Number.isFinite(percentile) && Number.isFinite(previous.percentile) && ["percentile", Math.round((percentile - previous.percentile) * 10) / 10],
    same && [Math.abs(score - previous.score) === 1 ? "mark" : "marks", score - previous.score],
  ].filter(Boolean);
  if (steps.length === 0) return null;
  return (
    <p className="mt-5 pt-4 border-t border-line-soft text-sm text-muted text-pretty">
      Since <Link to={`/contest/${previous.contestId}/result`} className="font-medium text-ink hover:text-brand-text transition-colors">{previous.title}</Link>:{" "}
      {steps.map(([unit, change], i) => <span key={unit}>{i > 0 && ", "}<b className={`font-semibold ${change > 0 ? "text-success" : change < 0 ? "text-danger" : "text-ink"}`}>{signed(change)}</b> {unit}</span>)}, rank {previous.rank} then and {rank} now.
    </p>
  );
}

/** What this score would have been worth in the real JEE Main. */
function RealExam({ score, maxScore }) {
  const marks = Math.max(0, Math.round((score / maxScore) * MAX_MARKS));
  const result = estimate(marks);
  return (
    <p className="px-5 sm:px-7 py-4 border-t border-line-soft text-sm text-muted text-pretty">
      In JEE Main 2026, {marks} of {MAX_MARKS} marks brought about <b className="font-semibold text-ink">{percentileText(result)} percentile</b> and rank {rankText(result).replace("Top", "top")}. This is an estimate.{" "}
      <Link to={`/rank-estimator?marks=${marks}`} className="link">Open the rank estimator</Link>
    </p>
  );
}

/** The coins of this contest once they are out, or why there are none. Until then the rating card says when they come. */
function ContestCoins({ result }) {
  const { coins, contest, attempted, questionCount, disqualified } = result;
  const needed = useCoinRules()?.limits.contestAnswers;
  if (!coins || disqualified) return null;
  if (coins.length) return <Earned coins={coins.map((c) => ({ ...c, description: c.description.replace(` in ${contest.title}`, "") }))} className="mt-5 !text-sm" />;
  return needed && attempted < Math.min(needed, questionCount) ? <p className="mt-5 text-sm text-muted">No coins this time: they need at least {needed} answers.</p> : null;
}

/** The report of one paper: score and place, the marked answer sheet, and every question with its answer and solution. */
export default function ResultView({ result }) {
  const [filter, setFilter] = useState("all");
  const [wanted, setWanted] = useState(null); // the question that was clicked on the answer sheet
  const { contest, virtual, questions, rank, participants, disqualified, score, maxScore } = result;
  const numbered = questions.map((q, i) => ({ ...q, number: i + 1, kind: kindOf(q) }));
  const count = (kind) => numbered.filter((q) => q.kind === kind).length;
  const shown = numbered.filter((q) => filter === "all" || q.kind === filter);
  const ranked = rank && participants > 0;
  const spread = result.marks?.length > 1 && participants >= MIN_SPREAD && maxScore > 0;
  const rated = virtual ? result.performance : result.rating;
  const facts = [
    ranked && [virtual ? "Possible rank" : "Rank", <>{rank} <span className="text-base font-normal text-muted">of {virtual ? participants + 1 : participants}</span></>],
    Number.isFinite(result.percentile) && ["Percentile", percentileOf(result.percentile, participants)],
    ["Accuracy", accuracyText(result)],
    result.startedAt && result.finishedAt && ["Time used", shortTime(new Date(result.finishedAt) - new Date(result.startedAt))],
  ].filter(Boolean);

  useEffect(() => {
    const row = wanted && document.getElementById(`question-${wanted.id}`);
    if (!row) return;
    row.open = true;
    row.scrollIntoView({ block: "start", behavior: lessMotion() ? "auto" : "smooth" });
    row.querySelector("summary").focus({ preventScroll: true });
  }, [wanted]);
  const openQuestion = (id) => {
    setFilter("all");
    setWanted({ id });
  };

  const sections = [["overview", "Overview"], ["sheet", "Answer sheet"], result.attempted > 0 && questions.some((q) => q.seconds > 0) && ["how", "Strategy"], ["next", "What to do now"], ["questions", "Questions"]].filter(Boolean);

  return (
    <div className="space-y-5">
      <SectionNav sections={sections} label="Parts of the result" />
      {disqualified && (
        <div role="alert" className="notice notice-error p-5">
          <b className="font-semibold">You were disqualified from this contest.</b> {result.disqualifiedReason && `Reason: ${result.disqualifiedReason}. `}
          <Link to="/contribute?type=issue" className="underline underline-offset-4">Tell us if this is a mistake</Link>
        </div>
      )}

      <section id="overview" className="card scroll-mt-[calc(var(--header-h)+72px)]">
        <div className="grid md:grid-cols-[auto_minmax(0,1fr)] items-center gap-x-10 gap-y-6 p-5 sm:p-7">
          <OrbitRing value={score / (maxScore || 1)} size={176} stroke={6} color={contestColor(contest)} label={`${score} of ${maxScore} marks`} className="mx-auto">
            <span className="block text-[46px] leading-none font-bold tracking-[-0.03em]">{minus(score)}</span>
            <span className="mt-1.5 block text-sm text-muted">of {maxScore} marks</span>
          </OrbitRing>
          <div className="min-w-0">
            <h1 className="text-[24px] sm:text-[28px] leading-tight">{virtual ? "Your virtual result" : "Your result"}</h1>
            <dl className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-x-9 gap-y-4">
              {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 text-[21px] leading-tight font-semibold">{value}</dd></div>)}
            </dl>
            <ContestCoins result={result} />
            {result.previous && ranked && <SinceLast result={result} previous={result.previous} />}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to={`/contest/${contest._id}/leaderboard`} className="btn btn-primary max-sm:w-full"><ListOrdered size={16} /> See the ranking</Link>
              {result.wrong > 0 && <Link to="/mistakes" className="btn btn-secondary max-sm:w-full">See why I lost marks</Link>}
            </div>
          </div>
        </div>
        {contest.format === "jee-main" && maxScore > 0 && result.attempted > 0 && <RealExam score={score} maxScore={maxScore} />}
      </section>

      {(rated || spread) && (
        <div className={`grid grid-cols-1 gap-5 ${rated && spread ? "md:grid-cols-2" : ""}`}>
          {rated && <RatingResult result={result} />}
          {spread && <MarksSpread {...{ marks: result.marks, score, rank, percentile: result.percentile, average: result.average, best: result.best, maxScore, virtual }} />}
        </div>
      )}

      <section id="sheet" className="card p-5 sm:p-6 scroll-mt-[calc(var(--header-h)+72px)]">
        <h2 className="mb-5 text-lg">Your answer sheet</h2>
        <MarkedSheet subjects={result.subjects} fields={result.subjectField} questions={numbered} onOpen={openQuestion} />
      </section>

      <div id="how" className="empty:hidden scroll-mt-[calc(var(--header-h)+72px)]"><Strategy result={result} onOpen={openQuestion} /></div>
      <div id="next" className="empty:hidden scroll-mt-[calc(var(--header-h)+72px)]"><NextSteps questions={numbered} next={result.next} /></div>

      <section id="questions" className="pt-3 scroll-mt-[calc(var(--header-h)+60px)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg">Questions</h2>
          <div className="flex flex-wrap gap-2">
            {[["all", "All", questions.length], ...Object.entries(KINDS).map(([id, k]) => [id, k.label, count(id)]).filter(([, , n]) => n)].map(([id, label, n]) => (
              <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className="chip">{label} <span className="tabular-nums opacity-85">{n}</span></button>
            ))}
          </div>
        </div>
        <div className="card overflow-hidden divide-y divide-line-soft">{shown.map((q) => <ResultQuestion key={q._id} q={q} />)}</div>
      </section>
    </div>
  );
}
