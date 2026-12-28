import { useRef } from "react";
import useAnswerKeys from "../../hooks/useAnswerKeys";
import { optionColumns } from "../../utils/options";
import Markdown from "../Markdown";

const idsOf = (value) => String(value ?? "").split(",").map((id) => id.trim().toUpperCase()).filter(Boolean);

/**
 * The options or the field of one question. Once `correctAnswer` is known it shows what was right and what was wrong.
 * `closed` means it was answered, so nothing can change.
 */
export default function AnswerInput({ question, value, onChange, onSend, closed, correctAnswer }) {
  const list = useRef(null);
  const { inputType, options = [] } = question;
  const mcq = inputType.startsWith("mcq");
  const multi = inputType === "mcq_multi";
  const chosen = idsOf(value);
  const right = correctAnswer === undefined ? null : idsOf(correctAnswer);

  const choose = (id) => {
    const key = String(id).toUpperCase();
    onChange(!multi ? String(id) : (chosen.includes(key) ? chosen.filter((c) => c !== key) : [...chosen, key]).sort().join(","));
  };
  useAnswerKeys(list, mcq && !closed ? options : [], choose, value ? onSend : null);

  if (!mcq) {
    return (
      <label className="block">
        <span className="label">{inputType === "numeric" ? "Type a number" : "Type your answer"}</span>
        <input
          value={value} disabled={closed} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === "Enter" && value && onSend()}
          inputMode={inputType === "numeric" ? "decimal" : "text"} autoComplete="off" spellCheck="false" className="input !min-h-[58px] !px-5 !text-[20px] font-semibold"
        />
      </label>
    );
  }

  const stateOf = (key) => {
    if (!closed) return chosen.includes(key) ? "chosen" : undefined;
    if (right?.includes(key)) return "right";
    return chosen.includes(key) ? (right ? "wrong" : "chosen") : undefined;
  };
  return (
    <div ref={list} role={multi ? "group" : "radiogroup"} aria-label="Options" className={`grid gap-2.5 ${optionColumns(options)}`}>
      {multi && <p className="hint col-span-full">Choose every correct option.</p>}
      {options.map((option) => {
        const key = String(option.id).toUpperCase();
        const state = stateOf(key);
        return (
          <label key={option.id} className={`option ${closed ? "!cursor-default" : ""}`} data-state={state}>
            <input type={multi ? "checkbox" : "radio"} name="option" checked={chosen.includes(key)} disabled={closed} onChange={() => choose(option.id)} className="sr-only" />
            <span className="bubble" aria-hidden="true">{key}</span>
            <span className="min-w-0 break-words">
              <span className="sr-only">{key}. </span><Markdown inline>{option.text}</Markdown>
              {(state === "right" || state === "wrong") && <span className="sr-only"> ({state === "right" ? "correct" : "wrong"})</span>}
            </span>
            {multi && right && chosen.includes(key) && <span className="tag ml-auto shrink-0">Your choice</span>}
          </label>
        );
      })}
    </div>
  );
}
