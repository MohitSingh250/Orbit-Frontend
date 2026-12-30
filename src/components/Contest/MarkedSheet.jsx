import OrbitRing from "../ui/OrbitRing";
import { minus, percentileOf } from "../../utils/contest";
import { shortTime } from "../../utils/day";
import { KINDS, accuracyText } from "../../utils/result";
import { subjectName, subjectStyle } from "../../utils/subjects";

/** The answer sheet after it was marked: a column for each subject, every question as a bubble. A click opens the question. */
export default function MarkedSheet({ subjects, fields, questions, onOpen }) {
  const wide = subjects.length > 1;
  return (
    <ul className={`grid grid-cols-1 gap-y-6 ${wide ? "md:grid-cols-3 md:gap-x-7" : ""}`}>
      {subjects.map((row) => {
        const { Icon, color } = subjectStyle(row.subject);
        const own = questions.filter((q) => (q.subject || "Questions") === row.subject);
        const seconds = own.reduce((sum, q) => sum + (q.seconds || 0), 0);
        const partly = own.filter((q) => q.kind === "partial").length;
        const facts = [`${row.correct} right`, partly > 0 && `${partly} partly right`, row.wrong > 0 && `${row.wrong} wrong`, own.length > row.attempted && `${own.length - row.attempted} skipped`].filter(Boolean).join(", ");
        const pace = [row.attempted > 0 && `${accuracyText(row)} right`, seconds > 0 && shortTime(seconds * 1000)].filter(Boolean).join(", ");
        const field = fields?.find((f) => f.subject === row.subject);
        return (
          <li key={row.subject} className={wide ? "max-md:pt-6 max-md:border-t border-line-soft max-md:first:border-0 max-md:first:pt-0" : ""}>
            <div className="flex items-center gap-3.5">
              <OrbitRing value={row.score / (row.maxScore || 1)} size={52} stroke={3.5} color={color} label={`${row.score} of ${row.maxScore} marks`}><Icon size={18} style={{ color }} /></OrbitRing>
              <div className="min-w-0">
                <h3 className="flex flex-wrap items-baseline gap-x-2 text-[15px]">{subjectName(row.subject)} <span className="tabular-nums">{minus(row.score)} <span className="font-normal text-muted">of {row.maxScore}</span></span></h3>
                <p className="mt-0.5 text-[13px] text-faint">{pace || "Not tried"}</p>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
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
            <p className="mt-3 text-[13px] text-muted">{facts}</p>
            {Number.isFinite(row.percentile) && <p className="mt-1 text-[13px] text-muted"><b className="font-semibold text-ink">{percentileOf(row.percentile)} percentile</b>{field && `, average ${minus(Math.round(field.average))}`}</p>}
          </li>
        );
      })}
    </ul>
  );
}
