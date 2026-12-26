import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, Eye, Lock, RotateCcw, XCircle } from "lucide-react";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import Stopwatch from "./Stopwatch";

const VERDICTS = {
  success: [CheckCircle2, "notice-success"],
  error: [XCircle, "notice-error"],
  info: [Clock3, "notice-info"],
};
// Keys must not answer while the student types a note or a dialog is open.
const isBusyWith = (target) =>
  target.closest("textarea, select, button, a, summary, [contenteditable=true], input:not([type=radio], [type=checkbox])") || document.querySelector("[role=dialog]");

const HEADINGS = {
  mcq_single: "Choose one answer",
  mcq_multi: "Choose every correct answer",
  numeric: "Enter a number",
  expression: "Enter an expression",
  manual: "Write your solution",
};

/**
 * The answer sheet. Quests move on with `nextProblemId` and `onNextProblem`; the library links to `nextProblem`.
 * `onReveal` is there when the student may give up and see the answer.
 */
export default function ProblemEditor({ problem, answer, setAnswer, submit, submitting, msg, startedAt, nextProblemId, onNextProblem, nextProblem, onOpenSolutions, onReveal }) {
  const [checked, setChecked] = useState(null); // The answer the last verdict is about
  const onKey = useRef(null);
  useEffect(() => {
    const listen = (e) => onKey.current?.(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  onKey.current = null;
  if (!problem) return null;
  if (problem.locked) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-sm text-muted text-center">
        <Lock size={22} className="text-brand-text" /> You can answer this problem with Orbit Premium.
      </div>
    );
  }

  const { inputType, options = [] } = problem;
  const multi = inputType === "mcq_multi";
  const chosen = multi ? String(answer || "").split(",").filter(Boolean) : [answer];
  const choose = (id) => setAnswer(!multi ? id : (chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]).sort().join(","));
  const send = () => {
    setChecked(answer);
    submit();
  };

  const verdict = msg && checked === answer ? msg : null;
  const solvedNow = verdict?.type === "success";
  const stateOf = (id) => {
    if (!chosen.includes(id)) return undefined;
    if (solvedNow) return "right";
    return verdict?.type === "error" && problem.attempted ? "wrong" : "chosen";
  };
  const [Icon, tone] = VERDICTS[verdict?.type] || [];
  const byKeys = inputType?.startsWith("mcq") && options.length > 0;
  onKey.current = byKeys && ((e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || isBusyWith(e.target)) return;
    if (e.key === "Enter" && answer && !verdict && !submitting) return send();
    const option = options.find((o, i) => String(o.id).toLowerCase() === e.key.toLowerCase() || String(i + 1) === e.key);
    if (option) choose(option.id);
  });
  const onEnter = (e) => e.key === "Enter" && send();

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center h-12 shrink-0 px-4 sm:px-6 border-b border-line">
        <h2 className="text-sm">{HEADINGS[inputType] || "Your answer"}</h2>
        {startedAt && <span className="ml-auto"><Stopwatch since={startedAt} /></span>}
      </div>

      <div className="flex-1 min-h-0 p-4 sm:p-6 lg:overflow-y-auto">
        {inputType?.startsWith("mcq") && (
          <div className="space-y-2.5" role={multi ? "group" : "radiogroup"} aria-label={HEADINGS[inputType]}>
            {options.length === 0 && <EmptyState compact title="No options yet" text="The options of this question are missing." />}
            {options.map((o) => (
              <label key={o.id} className="option" data-state={stateOf(o.id)}>
                <input type={multi ? "checkbox" : "radio"} name="opt" value={o.id} checked={chosen.includes(o.id)} onChange={() => choose(o.id)} className="sr-only" />
                <span className="bubble" aria-hidden="true">{o.id}</span>
                <span className="min-w-0 break-words"><span className="sr-only">{o.id}. </span><Markdown inline>{o.text}</Markdown></span>
              </label>
            ))}
          </div>
        )}
        {inputType === "numeric" && (
          <input type="number" step="any" aria-label="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter} placeholder="For example: 9.8" className="input !min-h-[52px] !text-lg tabular-nums" />
        )}
        {inputType === "expression" && (
          <input aria-label="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter} placeholder="For example: 2x + 3" spellCheck="false" className="input !min-h-[52px] !text-lg" />
        )}
        {inputType === "manual" && (
          <textarea aria-label="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Explain every step. This answer is checked by hand." spellCheck="false" className="input min-h-[220px] lg:min-h-[320px] resize-y" />
        )}

        {verdict && (
          <div role="status" className={`animate-pop notice ${tone} mt-4 flex items-start gap-3 font-medium`}>
            <Icon size={19} className="shrink-0 mt-px" />
            <span>
              {verdict.text}
              {verdict.wrong && (
                <span className="block mt-0.5 font-normal text-ink">
                  Check your steps and try again. This problem comes back in your <Link to="/revision" className="underline underline-offset-3">revision</Link> tomorrow.
                </span>
              )}
            </span>
          </div>
        )}
        {verdict?.wrong && onReveal && <button type="button" onClick={onReveal} className="lg:hidden btn btn-ghost btn-sm mt-2 -ml-2"><Eye size={15} /> Show answer and solution</button>}
        {byKeys && !verdict && <p className="hidden lg:block mt-4 hint">Press {String(options[0].id).toUpperCase()} to {String(options.at(-1).id).toUpperCase()} to choose and Enter to submit.</p>}
      </div>

      <div className="sticky bottom-0 lg:static flex items-center gap-2 px-4 sm:px-6 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:pb-3 bg-canvas border-t border-line">
        <button type="button" onClick={() => setAnswer("")} disabled={!answer} className="btn btn-ghost -ml-3"><RotateCcw size={15} /> Clear</button>
        <span className="ml-auto" />
        {solvedNow && onOpenSolutions && <button type="button" onClick={onOpenSolutions} className="btn btn-secondary">See solutions</button>}
        {solvedNow && nextProblemId ? (
          <button type="button" onClick={onNextProblem} className="btn btn-primary">Next problem <ArrowRight size={16} /></button>
        ) : solvedNow && nextProblem ? (
          <Link to={`/problems/${nextProblem._id}`} className="btn btn-primary">Next problem <ArrowRight size={16} /></Link>
        ) : (
          <button type="button" onClick={send} disabled={submitting} className="btn btn-primary min-w-[104px]">{submitting ? "Checking…" : "Submit"}</button>
        )}
      </div>
    </div>
  );
}
