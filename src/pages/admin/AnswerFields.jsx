import { Plus, Trash2 } from "lucide-react";
import Field from "../../components/ui/Field";
import { EMPTY_OPTIONS } from "./problemDefaults";

const letter = (index) => String.fromCharCode(65 + index);

/** Input type, options and correct answer of a question. `onChange` receives the changed fields. */
export default function AnswerFields({ value, onChange }) {
  const { inputType, options = [], correctAnswer, numericTolerance } = value;

  const setOption = (index, text) =>
    onChange({ options: options.map((option, i) => (i === index ? { ...option, text } : option)) });

  const addOption = () => onChange({ options: [...options, { id: letter(options.length), text: "" }] });

  const multi = inputType === "mcq_multi";
  const isChoice = multi || inputType === "mcq_single";
  const correct = String(correctAnswer ?? "").split(",").filter(Boolean);
  const setCorrect = (id) =>
    onChange({ correctAnswer: !multi ? id : (correct.includes(id) ? correct.filter((c) => c !== id) : [...correct, id]).sort().join(",") });

  const removeOption = (index) => {
    const kept = options.filter((_, i) => i !== index);
    // Letters move up, so the marked answers have to move with their options.
    onChange({
      options: kept.map((option, i) => ({ ...option, id: letter(i) })),
      correctAnswer: kept.flatMap((option, i) => (correct.includes(option.id) ? [letter(i)] : [])).join(","),
    });
  };

  return (
    <fieldset className="space-y-5 pt-6 border-t border-line">
      <legend className="sr-only">Answer</legend>
      <Field
        label="Answer type" as="select" value={inputType} className="sm:max-w-[300px]"
        onChange={(e) => onChange({
          inputType: e.target.value,
          correctAnswer: "",
          ...(e.target.value.startsWith("mcq") && options.length < 2 ? { options: EMPTY_OPTIONS } : {}),
        })}
      >
        <option value="mcq_single">One correct option</option>
        <option value="mcq_multi">One or more correct options</option>
        <option value="numeric">Number</option>
        <option value="expression">Expression</option>
        <option value="manual">Written (not auto-checked)</option>
      </Field>

      {isChoice && (
        <div>
          <p className="hint mb-3">{multi ? "Tick every correct option." : "Click the bubble of the correct option."}</p>
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-3">
            {options.map((option, index) => {
              const isCorrect = correct.includes(option.id);
              return (
                <div key={option.id} className="flex items-center gap-2.5">
                  <label className={`bubble relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-brand has-focus-visible:outline-offset-2 ${multi ? "!rounded-[8px]" : ""} ${isCorrect ? "!bg-success !border-success !text-canvas" : ""}`} title="Mark as correct">
                    <input
                      type={multi ? "checkbox" : "radio"} name="correctOption" required={!correct.length} checked={isCorrect}
                      aria-label={`Option ${option.id} is correct`} onChange={() => setCorrect(option.id)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    {option.id}
                  </label>
                  <input type="text" required value={option.text} onChange={(e) => setOption(index, e.target.value)} placeholder={`Option ${option.id}`} aria-label={`Option ${option.id}`} className="input flex-1 min-w-0" />
                  {options.length > 2 && <button type="button" onClick={() => removeOption(index)} aria-label={`Remove option ${option.id}`} className="icon-btn hover:!text-danger"><Trash2 size={16} /></button>}
                </div>
              );
            })}
          </div>
          {options.length < 8 && <button type="button" onClick={addOption} className="btn btn-sm btn-ghost mt-3 -ml-3"><Plus size={15} /> Add option</button>}
        </div>
      )}

      {inputType === "numeric" && (
        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Correct number" type="number" step="any" required value={correctAnswer ?? ""} onChange={(e) => onChange({ correctAnswer: e.target.value })} placeholder="42.5" />
          <Field label="Allowed difference" hint="An answer this much above or below still counts." type="number" step="any" min="0" value={numericTolerance ?? 0.001} onChange={(e) => onChange({ numericTolerance: e.target.value })} />
        </div>
      )}

      {inputType === "expression" && <Field label="Correct expression" required value={correctAnswer ?? ""} onChange={(e) => onChange({ correctAnswer: e.target.value })} placeholder="x^2 + 2x + 1" />}
      {inputType === "manual" && <Field label="Model answer (optional)" value={correctAnswer ?? ""} onChange={(e) => onChange({ correctAnswer: e.target.value })} placeholder="What a good answer contains" />}
    </fieldset>
  );
}
