import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import Explanation from "../Explanation";
import Markdown from "../Markdown";
import ReasonPicker from "../ReasonPicker";
import { signed } from "../../utils/contest";
import { shortTime } from "../../utils/day";
import { KINDS } from "../../utils/result";
import { subjectName } from "../../utils/subjects";

function answerText(question, value) {
  if (value === null || value === undefined || value === "") return "Not answered";
  if (!question.inputType.startsWith("mcq")) return String(value);
  return String(value).split(",").map((id) => {
    const option = question.options?.find((o) => String(o.id).toLowerCase() === id.trim().toLowerCase());
    return option ? `${String(option.id).toUpperCase()}. ${option.text}` : id;
  }).join("\n\n");
}

const Answer = ({ label, tone, children }) => (
  <div className={`p-4 rounded-xl ${tone}`}><dt className="text-[13px] font-semibold mb-1">{label}</dt><dd className="text-ink"><Markdown>{children}</Markdown></dd></div>
);

/** One question of a finished paper: how it went, and with a click the question, both answers and the solution. */
export default function ResultQuestion({ q }) {
  const { Icon, color, label } = KINDS[q.kind];
  const time = q.seconds > 0 && shortTime(q.seconds * 1000);
  const share = q.accuracy !== null && q.accuracy !== undefined;
  return (
    <details id={`question-${q._id}`} className="group scroll-mt-3">
      <summary className="flex items-center gap-3 sm:gap-4 min-h-[56px] px-4 sm:px-5 py-2.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-fill/50 transition-colors">
        <Icon size={19} className={`${color} shrink-0`} aria-label={label} />
        <span className="flex-1 min-w-0">
          <span className="block font-medium truncate"><span className="text-faint">{q.number}.</span> {q.title}</span>
          <span className="sm:hidden block text-[13px] text-faint truncate">{[subjectName(q.subject), time, share && `${q.accuracy}% got it right`].filter(Boolean).join(", ")}</span>
        </span>
        <span className="hidden sm:block w-20 text-sm text-muted">{subjectName(q.subject)}</span>
        <span title="Your time" className="hidden sm:block w-[92px] text-right text-sm text-muted tabular-nums">{time || "–"}</span>
        <span title="Students who got it right" className="hidden sm:flex items-center gap-2.5 w-[112px] text-sm text-muted tabular-nums">
          <span aria-hidden="true" className="flex-1 h-1 rounded-full bg-fill overflow-hidden"><span className="block h-full rounded-full bg-success" style={{ width: `${q.accuracy || 0}%` }} /></span>
          <span className="w-9 text-right">{share ? `${q.accuracy}%` : "–"}</span>
        </span>
        <span className={`w-8 text-right font-semibold tabular-nums ${q.marks > 0 ? "text-success" : q.marks < 0 ? "text-danger" : "text-faint"}`}>{signed(q.marks)}</span>
        <ChevronDown size={16} className="shrink-0 text-faint transition-transform group-open:rotate-180" />
      </summary>
      <div className="animate-fade px-4 sm:px-5 pb-6 pt-2 space-y-4">
        <Markdown>{q.statement}</Markdown>
        <dl className="grid sm:grid-cols-2 gap-3">
          {q.kind === "correct" ? <Answer label="Your answer is right" tone="bg-success/10 text-success">{answerText(q, q.answer)}</Answer> : (
            <>
              <Answer label="Your answer" tone={q.kind === "wrong" ? "bg-danger/10 text-danger" : "bg-fill text-muted"}>{answerText(q, q.answer)}</Answer>
              <Answer label="Correct answer" tone="bg-success/10 text-success">{answerText(q, q.correctAnswer)}</Answer>
            </>
          )}
        </dl>
        {q.solution && <div><h3 className="mb-2">Solution</h3><Explanation {...q} /></div>}
        {q.kind === "wrong" && q.practiceId && <ReasonPicker problemId={q.practiceId} reason={q.reason} />}
        {q.practiceId && <Link to={`/problems/${q.practiceId}`} className="btn btn-sm btn-secondary">Open this problem</Link>}
      </div>
    </details>
  );
}
