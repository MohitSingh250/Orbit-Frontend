import { memo } from "react";
import Explanation from "../../components/Explanation";
import Markdown from "../../components/Markdown";
import { TYPE_LABEL } from "../../utils/contest";

/** The question as students will see it, while it is being written. */
function QuestionPreview({ value }) {
  const { title, statement, inputType, options = [], correctAnswer, solution, formulas, mistake } = value;
  const right = String(correctAnswer ?? "").split(",");
  const choice = inputType?.startsWith("mcq");
  return (
    <section aria-label="Preview" className="adm-card">
      <header><h2 className="!text-[15px] text-muted">Preview</h2><p>{TYPE_LABEL[inputType]}</p></header>
      <h3 className="text-[19px] leading-snug break-words">{title || <span className="text-faint">Title of the question</span>}</h3>
      {statement ? <Markdown className="mt-3">{statement}</Markdown> : <p className="mt-3 text-faint">The question appears here while you write.</p>}
      {choice && (
        <ul className="mt-5 space-y-2">
          {options.map(({ id, text }) => (
            <li key={id} data-state={right.includes(id) ? "right" : undefined} className="option !cursor-default pointer-events-none">
              <span className={`bubble ${inputType === "mcq_multi" ? "!rounded-[8px]" : ""}`}>{id}</span>
              <span className="min-w-0 break-words">{text ? <Markdown inline>{text}</Markdown> : <span className="text-faint">Option {id}</span>}</span>
            </li>
          ))}
        </ul>
      )}
      {!choice && correctAnswer && <p className="mt-5 text-[15px]"><span className="text-muted">Right answer:</span> <b className="font-semibold">{correctAnswer}</b></p>}
      {(solution || formulas || mistake) && <div className="mt-6 pt-5 border-t border-line-soft"><Explanation solution={solution} formulas={String(formulas || "").split("\n").map((line) => line.trim()).filter(Boolean)} mistake={mistake} /></div>}
    </section>
  );
}

export default memo(QuestionPreview);
