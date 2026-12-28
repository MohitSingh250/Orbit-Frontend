import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import { dateTime } from "../../utils/format";

const seconds = (ms) => {
  const total = Math.round(ms / 1000);
  return total < 60 ? `${total} s` : `${Math.floor(total / 60)} min ${total % 60} s`;
};

const answerText = (problem, answer) => {
  const chosen = String(answer ?? "").toLowerCase().split(",");
  const options = problem?.options?.filter((o) => chosen.includes(String(o.id).toLowerCase())) || [];
  return options.length ? options.map((o) => `${o.id}. ${o.text}`).join("; ") : String(answer ?? "–");
};

const verdict = (s) => {
  if (s.isCorrect) return [CheckCircle2, "Correct", "text-success"];
  return s.manual ? [Clock3, "Waiting for review", "text-medium"] : [XCircle, "Wrong", "text-danger"];
};

export default function ProblemSubmissions({ problem, submissions }) {
  if (!submissions?.length) return <EmptyState compact title="No submissions yet" text="Every answer you submit is listed here, with the time you took." />;
  return (
    <ul className="border-t border-line-soft divide-y divide-line-soft">
      {submissions.map((s) => {
        const [Icon, label, color] = verdict(s);
        return (
          <li key={s._id} className="py-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={`flex items-center gap-2 text-sm font-semibold ${color}`}><Icon size={17} /> {label}</span>
              {s.variant && <span className="tag">New numbers</span>}
              {s.contestId && <span className="tag">{s.isVirtual ? "Virtual contest" : "Contest"}</span>}
              <span className="ml-auto text-[13px] text-faint">{dateTime(s.createdAt)}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted">
              <span className="min-w-0 break-words">Your answer: <Markdown inline>{answerText(problem, s.answer)}</Markdown></span>
              {s.timeTakenMs > 0 && <span>{seconds(s.timeTakenMs)}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
