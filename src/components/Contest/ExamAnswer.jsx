import Markdown from "../Markdown";

const toggle = (value, id) => {
  const chosen = value ? value.split(",") : [];
  return (chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]).sort().join(",");
};

/** Where a student answers one question of a paper: options, or a field for a number. */
export default function ExamAnswer({ question, value, onChange }) {
  const multi = question.inputType === "mcq_multi";
  const number = question.inputType === "numeric";
  return (
    <>
      {question.inputType.startsWith("mcq") ? (
        <>
          <p className="mb-4 font-semibold">{multi ? "Choose every correct option" : "Choose one answer"}</p>
          <div role={multi ? "group" : "radiogroup"} aria-label="Options" className="space-y-2.5">
            {question.options?.map((option) => {
              const chosen = multi ? value.split(",").includes(option.id) : value === option.id;
              return (
                <button
                  key={option.id} role={multi ? "checkbox" : "radio"} aria-checked={chosen} data-state={chosen ? "chosen" : undefined}
                  onClick={() => onChange(multi ? toggle(value, option.id) : option.id)} className="option min-h-[60px]"
                >
                  <span className={`bubble ${multi ? "!rounded-[8px]" : ""}`}>{String(option.id).toUpperCase()}</span>
                  <span className="min-w-0"><Markdown inline>{option.text}</Markdown></span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <label className="block">
          <span className="block mb-4 font-semibold">{number ? "Type a number" : "Type your answer"}</span>
          <input value={value} onChange={(e) => onChange(e.target.value)} inputMode={number ? "decimal" : "text"} autoComplete="off" spellCheck="false" className="input min-h-[56px] !text-lg font-semibold" />
        </label>
      )}
      {value && <button onClick={() => onChange("")} className="mt-3 -ml-3 btn btn-sm btn-ghost">Clear answer</button>}
    </>
  );
}
