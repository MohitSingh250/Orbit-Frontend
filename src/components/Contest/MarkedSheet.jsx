import { minus } from "../../utils/contest";
import { shortTime } from "../../utils/day";
import { KINDS, accuracyText } from "../../utils/result";
import { subjectName, subjectStyle } from "../../utils/subjects";

/** The answer sheet after it was marked: every question as a bubble, by subject. A click opens the question. */
export default function MarkedSheet({ subjects, questions, onOpen }) {
  return (
    <ul>
      {subjects.map((row) => {
        const { Icon, color } = subjectStyle(row.subject);
        const own = questions.filter((q) => (q.subject || "Questions") === row.subject);
        const seconds = own.reduce((sum, q) => sum + (q.seconds || 0), 0);
        const partly = own.filter((q) => q.kind === "partial").length;
        const facts = [`${row.correct} right`, partly > 0 && `${partly} partly right`, row.wrong > 0 && `${row.wrong} wrong`, own.length > row.attempted && `${own.length - row.attempted} skipped`].filter(Boolean).join(", ");
        return (
          <li key={row.subject} className="grid grid-cols-[1fr_auto] sm:grid-cols-[168px_minmax(0,1fr)_auto] items-start gap-x-6 gap-y-3 py-4 border-t border-line-soft first:border-0 first:pt-0 last:pb-0">
            <div>
              <h3 className="flex items-center gap-2 text-[15px]"><Icon size={17} style={{ color }} className="shrink-0" /> {subjectName(row.subject)}</h3>
              <p className="mt-1 text-[13px] text-faint">{facts}</p>
            </div>
            <div className="max-sm:col-span-2 max-sm:order-1 flex flex-wrap gap-1.5">
              {own.map((q, i) => (
                <button
                  key={q._id} type="button" onClick={() => onOpen(q._id)} aria-label={`Question ${q.number}, ${KINDS[q.kind].label}`} title={`${KINDS[q.kind].label}, open question ${q.number}`}
                  style={{ animationDelay: `${i * 18}ms` }}
                  className={`w-8 h-8 border-[1.5px] text-[13px] font-semibold tabular-nums transition-transform hover:-translate-y-0.5 animate-[bubble-in_0.35s_var(--ease)_backwards] ${q.inputType === "mcq_multi" ? "rounded-[8px]" : "rounded-full"} ${KINDS[q.kind].mark}`}
                >
                  {q.number}
                </button>
              ))}
            </div>
            <div className="text-right">
              <p className="font-semibold tabular-nums">{minus(row.score)} <span className="font-normal text-muted">of {row.maxScore}</span></p>
              <p className="mt-1 text-[13px] text-faint">{[row.attempted > 0 && `${accuracyText(row)} right`, seconds > 0 && shortTime(seconds * 1000)].filter(Boolean).join(", ") || "Not tried"}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
