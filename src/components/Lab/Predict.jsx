import { useState } from "react";
import { ArrowRight, Check, Play, Star, X } from "lucide-react";
import useLabProgress from "../../hooks/useLabProgress";
import { addRight } from "../../utils/labProgress";
import Markdown from "../Markdown";
import { STAR } from "./experiments";
import { QUESTIONS } from "./questions";
import { useRoom } from "./useRoom";

const NEAR = 0.03; // How far off a number may be, as a part of it
const pick = (id, last) => {
  const kinds = QUESTIONS[id];
  let kind = Math.floor(Math.random() * kinds.length);
  if (kinds.length > 1 && kind === last) kind = (kind + 1) % kinds.length;
  return { kind, ...kinds[kind]() };
};
const isRight = (q, given) => {
  if (q.options) return given === q.answer;
  return Math.abs(given - q.answer) <= Math.max(q.off || 0, Math.abs(q.answer) * NEAR);
};

/** Questions with new numbers every time. First comes the prediction, then the experiment can show whether it is true. */
export default function Predict({ id, onShow }) {
  const { apply } = useRoom();
  const right = useLabProgress().right[id] || 0;
  const [question, setQuestion] = useState(() => pick(id));
  const [text, setText] = useState("");
  const [given, setGiven] = useState(null);
  const answered = given !== null;
  const good = answered && isRight(question, given);

  const answer = (value) => {
    setGiven(value);
    if (isRight(question, value)) addRight(id);
  };
  const next = () => {
    setQuestion(pick(id, question.kind));
    setGiven(null);
    setText("");
  };
  const typed = Number(text.replace(",", ".").replace("−", "-"));
  return (
    <div className="p-5">
      <div className="flex items-center gap-1" role="img" aria-label={`${Math.min(right, STAR)} of ${STAR} right for the star`}>
        {Array.from({ length: STAR }, (_, i) => <span key={i} className="lab-pip" data-on={i < right || undefined} />)}
        <Star size={18} className={`ml-1 ${right >= STAR ? "text-brand-text" : "text-faint"}`} fill={right >= STAR ? "currentColor" : "none"} />
        <span className="ml-2 text-[13px] text-muted">{right >= STAR ? `${right} predicted right` : `${STAR - right} more right for the star`}</span>
      </div>
      <div key={question.ask} className="lab-ask mt-4 text-[17px] leading-relaxed font-medium"><Markdown>{question.ask}</Markdown></div>
      {question.options ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {question.options.map((words, i) => (
            <button
              key={words} type="button" disabled={answered} onClick={() => answer(i)}
              data-state={answered ? (i === question.answer ? "right" : i === given ? "wrong" : undefined) : undefined} className="lab-option"
            >
              <Markdown inline>{words}</Markdown>
            </button>
          ))}
        </div>
      ) : (
        <form
          className="mt-4 flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && text.trim() && !Number.isNaN(typed)) answer(typed);
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} readOnly={answered} inputMode="decimal" autoComplete="off" aria-label="Your prediction" placeholder="Your prediction" className="input !w-40" />
          <span className="text-muted">{question.unit}</span>
          {!answered && <button type="submit" disabled={!text.trim() || Number.isNaN(typed)} className="btn btn-primary min-h-[42px]">Check</button>}
        </form>
      )}
      {answered && (
        <div role="status" className="lab-verdict" data-good={good || undefined}>
          <p className="flex items-center gap-2 font-semibold">
            {good ? <Check size={18} strokeWidth={3} className="text-success" /> : <X size={18} strokeWidth={3} className="text-danger" />}
            {good ? "Right" : question.options ? "Not this time" : <>Not this time. It is {String(question.answer).replace("-", "−")} {question.unit}</>}
          </p>
          <div className="mt-1.5 text-[15px] text-muted"><Markdown>{question.why}</Markdown></div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={next} className="btn btn-primary">Next question <ArrowRight size={15} /></button>
            {question.setup && <button type="button" onClick={() => { apply(question.setup); onShow(); }} className="btn btn-secondary"><Play size={14} /> See it in the experiment</button>}
          </div>
        </div>
      )}
    </div>
  );
}
