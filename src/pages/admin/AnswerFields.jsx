import { Plus, Trash2 } from "lucide-react";
import { EMPTY_OPTIONS } from "./problemDefaults";

const inputClass =
  "w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all";
const labelClass = "text-sm font-bold text-[#8A8A8A] uppercase";
const letter = (index) => String.fromCharCode(65 + index);

/** Input type, options and correct answer of a question. `onChange` receives the changed fields. */
export default function AnswerFields({ value, onChange }) {
  const { inputType, options = [], correctAnswer, numericTolerance } = value;

  const setOption = (index, text) =>
    onChange({ options: options.map((option, i) => (i === index ? { ...option, text } : option)) });

  const addOption = () => onChange({ options: [...options, { id: letter(options.length), text: "" }] });

  const removeOption = (index) => {
    const answerIndex = options.findIndex((option) => option.id === correctAnswer);
    const next = options.filter((_, i) => i !== index).map((option, i) => ({ ...option, id: letter(i) }));
    // Letters move up, so the marked answer has to move with its option.
    const nextAnswer = answerIndex === index || answerIndex < 0 ? "" : letter(answerIndex > index ? answerIndex - 1 : answerIndex);
    onChange({ options: next, correctAnswer: nextAnswer });
  };

  return (
    <div className="space-y-6 border-t border-[#3E3E3E] pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-white">Answer Configuration</h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor="inputType" className={labelClass}>Input Type</label>
          <select
            id="inputType"
            value={inputType}
            onChange={(e) => onChange({
              inputType: e.target.value,
              correctAnswer: "",
              ...(e.target.value === "mcq_single" && options.length < 2 ? { options: EMPTY_OPTIONS } : {}),
            })}
            className="px-4 py-2 rounded-lg bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none text-sm"
          >
            <option value="mcq_single">MCQ (Single Correct)</option>
            <option value="numeric">Numeric</option>
            <option value="expression">Expression</option>
            <option value="manual">Written (not auto-checked)</option>
          </select>
        </div>
      </div>

      {inputType === "mcq_single" && (
        <div className="space-y-4">
          <p className="text-xs text-[#8A8A8A]">Mark the correct option with the round button.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#3E3E3E] flex items-center justify-center font-bold text-white shrink-0">{option.id}</div>
                <input
                  type="text"
                  required
                  value={option.text}
                  onChange={(e) => setOption(index, e.target.value)}
                  placeholder={`Option ${option.id}`}
                  className="flex-1 min-w-0 px-4 py-2 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none"
                />
                <input
                  type="radio"
                  name="correctOption"
                  required
                  aria-label={`Option ${option.id} is correct`}
                  checked={correctAnswer === option.id}
                  onChange={() => onChange({ correctAnswer: option.id })}
                  className="w-5 h-5 accent-[#FFA217]"
                />
                {options.length > 2 && (
                  <button type="button" onClick={() => removeOption(index)} aria-label={`Remove option ${option.id}`} className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {options.length < 8 && (
            <button type="button" onClick={addOption} className="text-xs font-bold text-[#FFA217] hover:underline flex items-center gap-1">
              <Plus size={14} /> Add Option
            </button>
          )}
        </div>
      )}

      {inputType === "numeric" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="numericAnswer" className={labelClass}>Correct Numeric Value</label>
            <input id="numericAnswer" type="number" step="any" required value={correctAnswer ?? ""} onChange={(e) => onChange({ correctAnswer: e.target.value })} placeholder="e.g. 42.5" className={inputClass} />
          </div>
          <div className="space-y-2">
            <label htmlFor="tolerance" className={labelClass}>Tolerance (+/-)</label>
            <input id="tolerance" type="number" step="any" min="0" value={numericTolerance ?? 0.001} onChange={(e) => onChange({ numericTolerance: e.target.value })} className={inputClass} />
          </div>
        </div>
      )}

      {(inputType === "expression" || inputType === "manual") && (
        <div className="space-y-2">
          <label htmlFor="textAnswer" className={labelClass}>{inputType === "expression" ? "Correct Expression" : "Model Answer (optional)"}</label>
          <input id="textAnswer" type="text" required={inputType === "expression"} value={correctAnswer ?? ""} onChange={(e) => onChange({ correctAnswer: e.target.value })} placeholder={inputType === "expression" ? "e.g. x^2 + 2x + 1" : "What a good answer contains"} className={inputClass} />
        </div>
      )}
    </div>
  );
}
