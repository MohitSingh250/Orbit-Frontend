import { TYPE_LABEL } from "../../utils/contest";
import { shortTime } from "../../utils/day";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { range } from "../figures/math";

/** The bubbles of an answer sheet: round for one right option, square for several, a short line for a number. */
const SHAPES = { mcq_single: "rounded-full", mcq_multi: "rounded-[4px]", numeric: "rounded-full h-[7px] my-[3.5px]" };

/** The paper of a contest as an answer sheet: one bubble for every question, by section and subject. `length` is its time. */
export default function PaperSheet({ paper, length }) {
  const { sections, subjects, maxScore } = paper;
  const total = (name) => sections.reduce((sum, row) => sum + (row.subjects[name] || 0), 0);
  const questions = subjects.reduce((sum, name) => sum + total(name), 0);
  return (
    <>
      <div className="@container paper-sheet" style={{ "--subjects": subjects.length }}>
        <div className="paper-row max-sm:hidden">
          <span />
          {subjects.map((name) => {
            const { Icon, color } = subjectStyle(name);
            return <span key={name} className="flex items-center gap-1.5 text-sm font-semibold"><Icon size={16} style={{ color }} className="shrink-0" /> {name} <span className="font-normal text-faint @max-[540px]:hidden">{total(name)}</span></span>;
          })}
          <span className="text-right text-[13px] text-faint">Marks</span>
        </div>
        {sections.map((row, i) => (
          <div key={i} className="paper-row border-t border-line-soft">
            <span className="max-sm:col-span-2">
              <span className="block text-sm font-semibold">{TYPE_LABEL[row.inputType]}</span>
              {row.section && <span className="block text-[13px] text-faint">{row.section}</span>}
            </span>
            {subjects.map((name) => {
              const count = row.subjects[name] || 0;
              return (
                <span key={name} className="max-sm:order-1">
                  <span className="sm:hidden block mb-1.5 text-[13px] text-muted">{name}</span>
                  <span className="sr-only">{count} questions in {name}</span>
                  <span aria-hidden="true" className="paper-bubbles" style={{ "--subject": subjectStyle(name).color }}>
                    {range(count).map((n) => <span key={n} className={SHAPES[row.inputType] || "rounded-full"} style={{ animationDelay: `${i * 90 + n * 18}ms` }} />)}
                    {count === 0 && <span className="!w-auto !h-auto !border-0 !bg-transparent leading-none text-faint">–</span>}
                  </span>
                </span>
              );
            })}
            <span className="text-right text-sm font-semibold whitespace-nowrap"><span className="text-success">+{row.points}</span> <span className={row.negativePoints ? "text-danger" : "text-faint"}>{row.negativePoints ? `−${row.negativePoints}` : 0}</span></span>
          </div>
        ))}
      </div>
      {length > 0 && questions > 0 && (
        <p className="mt-4 pt-4 border-t border-line-soft text-sm text-muted">
          <b className="font-semibold text-ink">{plural(questions, "question")}, {maxScore} marks.</b> That is about {shortTime(length / questions)} for each question.
        </p>
      )}
    </>
  );
}
