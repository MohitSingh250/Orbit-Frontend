import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ChevronDown, CircleSlash, MinusCircle, XCircle } from "lucide-react";
import Explanation from "../Explanation";
import Markdown from "../Markdown";
import ReasonPicker from "../ReasonPicker";
import OrbitArt from "../ui/OrbitArt";
import { contestColor, minus, percentile, signed } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { MAX_MARKS, estimate, percentileText, rankText } from "../../utils/rank";
import { subjectName, subjectStyle } from "../../utils/subjects";

const KINDS = {
  correct: { label: "Correct", Icon: CheckCircle2, color: "text-success" },
  partial: { label: "Partly correct", Icon: CircleSlash, color: "text-medium" },
  wrong: { label: "Wrong", Icon: XCircle, color: "text-danger" },
  skipped: { label: "Skipped", Icon: MinusCircle, color: "text-faint" },
};
const kindOf = (q) => (q.correct ? "correct" : !q.answer ? "skipped" : q.marks > 0 ? "partial" : "wrong");
const accuracy = ({ correct, attempted }) => (attempted ? `${Math.round((correct / attempted) * 100)}%` : "–");
const clock = (seconds) => (seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`);

function answerText(question, value) {
  if (value === null || value === undefined || value === "") return "Not answered";
  if (!question.inputType.startsWith("mcq")) return String(value);
  return String(value).split(",").map((id) => {
    const option = question.options?.find((o) => String(o.id).toLowerCase() === id.trim().toLowerCase());
    return option ? `${String(option.id).toUpperCase()}. ${option.text}` : id;
  }).join("\n\n");
}

function ratingText({ contest, virtual, ratingChange }) {
  if (virtual || !contest.rated) return null;
  return contest.finalizedAt ? signed(ratingChange || 0) : "2 h after the end";
}

/** What this score would have been worth in the real JEE Main. */
function RealExam({ score, maxScore }) {
  const marks = Math.max(0, Math.round((score / maxScore) * MAX_MARKS));
  const result = estimate(marks);
  return (
    <p className="mt-6 pt-5 border-t border-line-soft text-sm text-muted text-pretty">
      In JEE Main 2026, {marks} of {MAX_MARKS} marks brought about <b className="font-semibold text-ink">{percentileText(result)} percentile</b> and rank {rankText(result).replace("Top", "top")}. This is an estimate.{" "}
      <Link to={`/rank-estimator?marks=${marks}`} className="link">Open the rank estimator</Link>
    </p>
  );
}

/** Score, rank, the subject table and every question with its answer and solution. */
export default function ResultView({ result }) {
  const [filter, setFilter] = useState("all");
  const { contest, virtual, questions, rank, participants, disqualified } = result;
  const rows = [...result.subjects, ...(result.subjects.length > 1 ? [{ ...result, subject: "Total" }] : [])];
  const numbered = questions.map((q, i) => ({ ...q, number: i + 1, kind: kindOf(q) }));
  const count = (kind) => numbered.filter((q) => q.kind === kind).length;
  const shown = numbered.filter((q) => filter === "all" || q.kind === filter);
  const rating = ratingText(result);
  const stats = [
    rank && participants > 0 && [virtual ? "Rank you would have had" : "Rank", `${rank} of ${virtual ? participants + 1 : participants}`],
    rank && participants > 0 && !virtual && ["Percentile", percentile(rank, participants)],
    rating && ["Rating", rating],
    participants > 0 && ["Average score", minus(result.average)],
    participants > 0 && ["Best score", minus(result.best)],
    ["Accuracy", accuracy(result)],
    result.startedAt && result.finishedAt && ["Time used", formatDuration(new Date(result.finishedAt) - new Date(result.startedAt))],
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      {disqualified && (
        <div role="alert" className="notice notice-error p-5">
          <b className="font-semibold">You were disqualified from this contest.</b> {result.disqualifiedReason && `Reason: ${result.disqualifiedReason}. `}
          <Link to="/contribute?type=issue" className="underline underline-offset-4">Tell us if this is a mistake</Link>
        </div>
      )}

      <section className="card relative overflow-hidden p-6 sm:p-8">
        <OrbitArt color={contestColor(contest)} seed={2} />
        <h1 className="text-base font-medium text-muted tracking-normal">{virtual ? "Virtual contest" : "Your score"}</h1>
        <p className="mt-1 text-[52px] leading-none font-bold tracking-[-0.03em]">{minus(result.score)}<span className="text-xl font-medium tracking-normal text-faint"> / {result.maxScore}</span></p>
        <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5">
          {stats.map(([label, value]) => <div key={label}><dt className="text-[13px] text-faint">{label}</dt><dd className="text-lg font-semibold">{value}</dd></div>)}
        </dl>
        {contest.format === "jee-main" && result.maxScore > 0 && result.attempted > 0 && <RealExam score={result.score} maxScore={result.maxScore} />}
        <div className="mt-8 flex flex-wrap gap-2">
          <Link to={`/contest/${contest._id}/leaderboard`} className="btn btn-primary">See the ranking</Link>
          {result.wrong > 0 && <Link to="/mistakes" className="btn btn-secondary">See why I lost marks</Link>}
        </div>
      </section>

      <section className="card pt-5 overflow-hidden">
        <h2 className="px-5 sm:px-6 mb-1 text-lg">By subject</h2>
        <div className="overflow-x-auto px-1.5 sm:px-2.5 pb-2">
          <table className="table min-w-[520px]">
            <thead>
              <tr>{["Subject", "Score", "Correct", "Wrong", "Attempted", "Accuracy"].map((h, i) => <th key={h} className={i ? "text-right" : ""}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.subject} className={row.subject === "Total" ? "font-semibold" : ""}>
                  <td>
                    <span className="inline-flex items-center gap-2.5">
                      {row.subject !== "Total" && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(row.subject).color }} />}
                      {subjectName(row.subject)}
                    </span>
                  </td>
                  <td className="text-right !normal-nums">{minus(row.score)}/{row.maxScore}</td>
                  <td className="text-right">{row.correct}</td><td className="text-right">{row.wrong}</td><td className="text-right">{row.attempted}</td>
                  <td className="text-right !normal-nums">{accuracy(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pt-4">
        <h2 className="text-lg mb-3">Questions</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          {[["all", "All", questions.length], ...Object.entries(KINDS).map(([id, k]) => [id, k.label, count(id)]).filter(([, , n]) => n)].map(([id, label, n]) => (
            <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className="chip">{label} <span className="tabular-nums opacity-70">{n}</span></button>
          ))}
        </div>
        <div className="card overflow-hidden divide-y divide-line-soft">
          {shown.map((q) => {
            const { Icon, color, label } = KINDS[q.kind];
            const facts = [subjectName(q.subject), q.seconds > 0 && `you spent ${clock(q.seconds)}`, q.accuracy !== null && `${q.accuracy}% got it right`].filter(Boolean).join(" · ");
            return (
              <details key={q._id} className="group">
                <summary className="flex items-center gap-3 px-4 sm:px-5 py-3.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-fill/50 transition-colors">
                  <Icon size={19} className={`${color} shrink-0`} aria-label={label} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium truncate">{q.number}. {q.title}</span>
                    <span className="block text-[13px] text-faint">{facts}</span>
                  </span>
                  <span className={`w-8 text-right font-semibold tabular-nums ${q.marks > 0 ? "text-success" : q.marks < 0 ? "text-danger" : "text-faint"}`}>{signed(q.marks)}</span>
                  <ChevronDown size={16} className="text-faint transition-transform group-open:rotate-180" />
                </summary>
                <div className="animate-fade px-4 sm:px-5 pb-6 pt-2 space-y-4">
                  <Markdown>{q.statement}</Markdown>
                  <dl className="grid sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-[10px] bg-fill"><dt className="text-[13px] text-faint mb-1">Your answer</dt><dd><Markdown>{answerText(q, q.answer)}</Markdown></dd></div>
                    <div className="p-4 rounded-[10px] bg-success/10"><dt className="text-[13px] text-success mb-1">Correct answer</dt><dd><Markdown>{answerText(q, q.correctAnswer)}</Markdown></dd></div>
                  </dl>
                  {q.solution && <div><h3 className="mb-2">Solution</h3><Explanation {...q} /></div>}
                  {q.kind === "wrong" && q.practiceId && <ReasonPicker problemId={q.practiceId} reason={q.reason} />}
                  {q.practiceId && <Link to={`/problems/${q.practiceId}`} className="btn btn-sm btn-secondary">Open this problem</Link>}
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
