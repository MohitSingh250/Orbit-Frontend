import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ChevronDown, MinusCircle, XCircle } from "lucide-react";
import Markdown from "../Markdown";
import { formatDuration } from "../../utils/day";

const KINDS = {
  correct: { label: "Correct", Icon: CheckCircle2, color: "text-[var(--color-success)]" },
  wrong: { label: "Wrong", Icon: XCircle, color: "text-[var(--color-error)]" },
  skipped: { label: "Skipped", Icon: MinusCircle, color: "text-[var(--text-tertiary)]" },
};
const kindOf = (q) => (q.correct ? "correct" : q.answer ? "wrong" : "skipped");
const accuracy = ({ correct, wrong }) => (correct + wrong ? `${Math.round((correct / (correct + wrong)) * 100)}%` : "–");
const signed = (n) => (n > 0 ? `+${n}` : String(n).replace("-", "−"));

function answerText(question, value) {
  if (value === null || value === undefined || value === "") return "Not answered";
  const option = question.options?.find((o) => String(o.id).toLowerCase() === String(value).toLowerCase());
  return option ? `${String(option.id).toUpperCase()}. ${option.text}` : String(value);
}

/** The score, the subject table and every question with its answer and solution. */
export default function TestResult({ test }) {
  const [filter, setFilter] = useState("all");
  const { result, questions } = test;
  const rows = [...result.subjects, ...(result.subjects.length > 1 ? [{ ...result, subject: "Total" }] : [])];
  const shown = questions.map((q, i) => ({ ...q, number: i + 1, kind: kindOf(q) })).filter((q) => filter === "all" || q.kind === filter);
  const card = "rounded-xl bg-[var(--bg-secondary)]";

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className={`${card} p-6`}>
        <p className="text-sm text-[var(--text-secondary)]">{test.title}</p>
        <div className="mt-1 text-5xl font-semibold">{String(result.score).replace("-", "−")}<span className="text-xl font-normal text-[var(--text-tertiary)]"> / {result.maxScore}</span></div>
        <dl className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-4 text-sm">
          {[
            ["Correct", result.correct], ["Wrong", result.wrong], ["Skipped", result.skipped], ["Accuracy", accuracy(result)],
            ["Time used", formatDuration(new Date(test.submittedAt) - new Date(test.startedAt))],
          ].map(([label, value]) => <div key={label}><dt className="text-xs text-[var(--text-tertiary)]">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <Link to="/tests" className="px-4 py-2 rounded-lg bg-[var(--brand-orange)] text-[#1a1a1a]">Take another test</Link>
          {result.wrong > 0 && <Link to="/revision" className="px-4 py-2 rounded-lg bg-[var(--bg-tertiary)]">See my mistakes</Link>}
        </div>
      </div>

      <div className={`${card} p-6 overflow-x-auto`}>
        <h2 className="font-semibold mb-4">By subject</h2>
        <table className="w-full min-w-[480px] text-sm tabular-nums">
          <thead className="text-xs text-[var(--text-tertiary)]">
            <tr>{["Subject", "Score", "Correct", "Wrong", "Skipped", "Accuracy"].map((h, i) => <th key={h} className={`font-medium pb-2 ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.subject} className={`border-t border-[var(--border-primary)] ${row.subject === "Total" ? "font-semibold" : ""}`}>
                <td className="py-2.5">{row.subject}</td>
                <td className="text-right">{String(row.score).replace("-", "−")}/{row.maxScore}</td>
                <td className="text-right">{row.correct}</td><td className="text-right">{row.wrong}</td><td className="text-right">{row.skipped}</td>
                <td className="text-right">{accuracy(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <div className="flex flex-wrap gap-2 mb-3">
          {[["all", "All", questions.length], ...Object.entries(KINDS).map(([id, k]) => [id, k.label, result[id]])].map(([id, label, count]) => (
            <button key={id} onClick={() => setFilter(id)} aria-pressed={filter === id} className={`px-3 py-1.5 rounded-full text-sm ${filter === id ? "bg-[var(--text-primary)] text-[var(--bg-primary)]" : "bg-[var(--bg-secondary)] text-[var(--text-secondary)]"}`}>{label} {count}</button>
          ))}
        </div>
        <div className="space-y-2">
          {shown.map((q) => {
            const { Icon, color, label } = KINDS[q.kind];
            return (
              <details key={q._id} className={`${card} group`}>
                <summary className="flex items-center gap-3 p-4 cursor-pointer list-none">
                  <Icon size={18} className={`${color} shrink-0`} aria-label={label} />
                  <span className="text-sm font-medium flex-1 min-w-0 truncate">{q.number}. {q.title}</span>
                  <span className="hidden sm:inline text-xs text-[var(--text-tertiary)]">{q.subject}</span>
                  <span className="text-sm font-semibold w-8 text-right">{signed(q.marks)}</span>
                  <ChevronDown size={16} className="text-[var(--text-tertiary)] group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-5 pt-1 space-y-4 text-sm">
                  <Markdown className="text-sm">{q.statement}</Markdown>
                  <dl className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-[var(--bg-tertiary)]"><dt className="text-xs text-[var(--text-tertiary)] mb-1">Your answer</dt><dd><Markdown inline>{answerText(q, q.answer)}</Markdown></dd></div>
                    <div className="p-3 rounded-lg bg-[var(--bg-tertiary)]"><dt className="text-xs text-[var(--text-tertiary)] mb-1">Correct answer</dt><dd><Markdown inline>{answerText(q, q.correctAnswer)}</Markdown></dd></div>
                  </dl>
                  {q.solution && <div><h3 className="font-semibold mb-2">Solution</h3><Markdown className="text-sm">{q.solution}</Markdown></div>}
                  <Link to={`/problems/${q._id}`} className="inline-block font-semibold text-[var(--brand-orange)] hover:underline">Open this problem</Link>
                </div>
              </details>
            );
          })}
          {shown.length === 0 && <p className="py-10 text-center text-sm text-[var(--text-tertiary)]">No questions here.</p>}
        </div>
      </div>
    </div>
  );
}
