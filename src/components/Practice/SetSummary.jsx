import { Link } from "react-router-dom";
import { CheckCircle2, ChevronRight, MinusCircle, RotateCcw, XCircle } from "lucide-react";
import useStartPractice from "../../hooks/useStartPractice";
import { shortTime } from "../../utils/day";
import { REASONS } from "../../utils/mistakes";
import Count from "../ui/Count";
import OrbitRing from "../ui/OrbitRing";

const KINDS = { correct: [CheckCircle2, "text-success", "Right"], wrong: [XCircle, "text-danger", "Wrong"], skipped: [MinusCircle, "text-faint", "Skipped"] };
const PACE = 144; // Seconds per question in JEE Main: 75 questions in three hours

const paceText = (average) => {
  if (average <= PACE * 0.8) return "faster than the 2 min 24 s that JEE Main gives you";
  if (average <= PACE * 1.1) return "about the 2 min 24 s that JEE Main gives you";
  return "slower than the 2 min 24 s that JEE Main gives you";
};

/** What a finished set says: the score, the pace and every question again. */
export default function SetSummary({ set, onOpen }) {
  const { start, starting } = useStartPractice();
  const correct = set.questions.filter((q) => q.result === "correct").length;
  const wrong = set.questions.filter((q) => q.result === "wrong");
  const answered = correct + wrong.length;
  const seconds = set.questions.filter((q) => q.result !== "skipped").reduce((sum, q) => sum + q.seconds, 0);
  const average = answered ? seconds / answered : 0;
  const unexplained = wrong.filter((q) => !q.reason).length;

  return (
    <div className="animate-page">
      <section className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-7">
        <OrbitRing value={correct / set.questions.length} size={136} stroke={7} color="var(--color-success)" label={`${correct} of ${set.questions.length} right`}>
          <span className="block text-[32px] leading-none font-bold tabular-nums"><Count value={correct} from={0} /></span>
          <span className="block mt-1 text-[13px] text-muted">of {set.questions.length} right</span>
        </OrbitRing>
        <div className="flex-1 max-sm:text-center">
          <p className="text-pretty">{answered ? <>You took <b className="font-semibold">{shortTime(average * 1000)}</b> per question, {paceText(average)}.</> : "You skipped every question in this set."}</p>
          {unexplained > 0 && <p className="mt-2 text-sm text-muted">Open each wrong answer and say what went wrong. Your mistake log then shows what costs you the most marks.</p>}
          <div className="mt-5 flex flex-wrap gap-2 max-sm:justify-center">
            <Link to="/practice" className="btn btn-primary">Make another set</Link>
            {wrong.length > 0 && <button type="button" disabled={starting} onClick={() => start({ source: "mistakes" })} className="btn btn-secondary"><RotateCcw size={15} /> Practise my mistakes</button>}
          </div>
        </div>
      </section>

      <h2 className="mt-9 mb-3 text-lg">Questions</h2>
      <ol className="card stagger divide-y divide-line-soft overflow-hidden">
        {set.questions.map((q, index) => {
          const [Icon, color, label] = KINDS[q.result];
          return (
            <li key={q._id}>
              <button type="button" onClick={() => onOpen(index)} className="w-full flex items-center gap-3.5 px-4 sm:px-5 py-3.5 text-left hover:bg-fill/60 transition-colors">
                <Icon size={19} className={`${color} shrink-0`} aria-label={label} />
                <span className="flex-1 min-w-0">
                  <span className="block font-medium truncate">{index + 1}. {q.title}</span>
                  <span className="block text-[13px] text-faint truncate">{[q.chapter, q.reason && REASONS[q.reason].label].filter(Boolean).join(", ")}</span>
                </span>
                {q.result !== "skipped" && <span className={`text-[13px] tabular-nums ${q.seconds > PACE * 1.5 ? "text-medium font-medium" : "text-muted"}`}>{shortTime(q.seconds * 1000)}</span>}
                <ChevronRight size={16} className="text-faint shrink-0" />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
