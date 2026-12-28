import { Check, Minus, X } from "lucide-react";

const ICONS = { correct: Check, wrong: X, skipped: Minus };

/** The questions of a set as stops on one line, that fills up to the open one. A click opens a stop. */
export default function SetPath({ questions, index, onOpen }) {
  return (
    <ol aria-label="Questions" className="set-path no-scrollbar">
      {questions.map((q, i) => {
        const Icon = ICONS[q.result];
        return (
          <li key={q._id} data-done={q.result ? true : undefined}>
            <button type="button" onClick={() => onOpen(i)} data-result={q.result || undefined} aria-current={i === index ? "step" : undefined} aria-label={`Question ${i + 1}${q.result ? `, ${q.result}` : ""}`} className="set-stop">
              {Icon ? <Icon key={q.result} size={14} strokeWidth={3.2} className="animate-pop" /> : i + 1}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
