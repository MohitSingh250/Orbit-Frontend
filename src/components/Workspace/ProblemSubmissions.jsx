import { AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";
import Markdown from "../Markdown";

const when = (date) => new Date(date).toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

const seconds = (ms) => {
  const total = Math.round(ms / 1000);
  return total < 60 ? `${total} s` : `${Math.floor(total / 60)} min ${total % 60} s`;
};

const answerText = (problem, answer) => {
  const option = problem?.options?.find((o) => String(o.id).toLowerCase() === String(answer).toLowerCase());
  return option ? `${option.id}. ${option.text}` : String(answer ?? "–");
};

export default function ProblemSubmissions({ problem, submissions }) {
  if (!submissions || submissions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[var(--text-secondary)] p-6 text-center">
        <Clock className="w-12 h-12 mb-3 opacity-20" />
        <p>No submissions yet</p>
        <p className="text-xs mt-1">Submit an answer to see results here</p>
      </div>
    );
  }

  return (
    <ul className="h-full overflow-y-auto p-4 space-y-2">
      {submissions.map((s) => {
        const [Icon, label, color] = s.isCorrect
          ? [CheckCircle2, "Correct", "text-[var(--color-success)]"]
          : s.manual
          ? [AlertCircle, "Waiting for review", "text-[var(--color-medium)]"]
          : [XCircle, "Wrong", "text-[var(--color-error)]"];
        return (
          <li key={s._id} className="p-4 rounded-lg bg-[var(--bg-tertiary)]">
            <div className="flex items-center gap-2">
              <Icon size={18} className={color} />
              <span className={`font-medium ${color}`}>{label}</span>
              {s.mockTestId && <span className="px-2 py-0.5 rounded-full text-[11px] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">Mock test</span>}
              <span className="ml-auto text-xs text-[var(--text-tertiary)]">{when(s.createdAt)}</span>
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
              <span className="min-w-0 break-words">Your answer: <Markdown inline>{answerText(problem, s.answer)}</Markdown></span>
              {s.timeTakenMs > 0 && <span>{seconds(s.timeTakenMs)}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
