import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, Lock, RotateCcw, Strikethrough, XCircle } from "lucide-react";
import EmptyState from "../EmptyState";
import { shortTime } from "../../utils/day";
import Markdown from "../Markdown";
import Stopwatch from "./Stopwatch";

const VERDICTS = {
  success: [CheckCircle2, "notice-success"],
  error: [XCircle, "notice-error"],
  info: [Clock3, "notice-info"],
};
const HEADINGS = {
  mcq_single: "Choose one answer",
  mcq_multi: "Choose every correct answer",
  numeric: "Enter a number",
  expression: "Enter an expression",
  manual: "Write your solution",
};

const TYPING = 'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"]';

/** Letters or numbers choose an option and Enter submits, unless the student is typing or a dialog is open. `list` holds the options. */
function useAnswerKeys(list, options, choose, send) {
  const latest = useRef({});
  useEffect(() => {
    latest.current = { options, choose, send };
  });
  useEffect(() => {
    const onKey = (e) => {
      const { options, choose, send } = latest.current;
      if (!options.length || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.(TYPING) || document.querySelector('dialog[open], [role="dialog"]')) return;
      if (e.key === "Enter") {
        if (send && !e.target.closest?.("a, button, summary")) send();
        return;
      }
      const index = /^[1-9]$/.test(e.key) ? e.key - 1 : options.findIndex((o) => String(o.id).toLowerCase() === e.key.toLowerCase());
      if (!options[index]) return;
      choose(options[index].id);
      list.current?.querySelectorAll("input")[index]?.focus({ preventScroll: true }); // So Enter does not press an old button
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [list]);
}

/** The answer sheet. Quests move on with `nextProblemId` and `onNextProblem`; the library links to `nextProblem`. */
export default function ProblemEditor({ problem, answer, setAnswer, submit, submitting, msg, startedAt, nextProblemId, onNextProblem, nextProblem, onOpenSolutions }) {
  const [checked, setChecked] = useState(null); // The answer the last verdict is about
  const [spent, setSpent] = useState(0);
  const [ruledOut, setRuledOut] = useState([]);
  const next = useRef(null);
  const list = useRef(null);

  const { inputType, options = [] } = problem || {};
  const mcq = Boolean(inputType?.startsWith("mcq"));
  const multi = inputType === "mcq_multi";
  const chosen = multi ? String(answer || "").split(",").filter(Boolean) : [answer];
  const verdict = msg && checked === answer ? msg : null;
  const solvedNow = verdict?.type === "success";

  const choose = (id) => {
    setRuledOut((ids) => ids.filter((x) => x !== id));
    setAnswer(!multi ? id : (chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]).sort().join(","));
  };
  const ruleOut = (id) => {
    if (ruledOut.includes(id)) return setRuledOut(ruledOut.filter((x) => x !== id));
    setRuledOut([...ruledOut, id]);
    if (chosen.includes(id)) setAnswer(multi ? chosen.filter((c) => c !== id).join(",") : "");
  };
  const send = () => {
    setChecked(answer);
    setSpent(Date.now() - startedAt);
    submit();
  };
  useAnswerKeys(list, mcq && !problem?.locked ? options : [], choose, answer && !submitting && !solvedNow ? send : null);

  // The submit button is gone now, so the keyboard goes on from the next problem.
  useEffect(() => {
    if (solvedNow) next.current?.focus({ preventScroll: true });
  }, [solvedNow]);

  if (!problem) return null;
  if (problem.locked) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-sm text-muted text-center">
        <Lock size={22} className="text-brand-text" /> You can answer this problem with Orbit Premium.
      </div>
    );
  }

  const wrong = verdict?.type === "error" && problem.attempted;
  const stateOf = (id) => {
    if (!chosen.includes(id)) return undefined;
    if (solvedNow) return "right";
    return wrong ? "wrong" : "chosen";
  };
  const [Icon, tone] = VERDICTS[verdict?.type] || [];
  const onEnter = (e) => e.key === "Enter" && send();

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center h-12 shrink-0 px-4 sm:px-6 border-b border-line">
        <h2 className="text-sm">{HEADINGS[inputType] || "Your answer"}</h2>
        {startedAt && <span className="ml-auto"><Stopwatch since={startedAt} running={!solvedNow} /></span>}
      </div>

      <div className="answers-live flex-1 min-h-0 p-4 sm:p-6 lg:overflow-y-auto">
        {mcq && (
          <div ref={list} className="space-y-2.5" role={multi ? "group" : "radiogroup"} aria-label={HEADINGS[inputType]}>
            {options.length === 0 && <EmptyState compact title="No options yet" text="The options of this question are missing." />}
            {options.map((o) => (
              <div key={o.id} className="group/option relative">
                <label className={`option !pr-14 ${ruledOut.includes(o.id) ? "option-ruled-out" : ""}`} data-state={stateOf(o.id)}>
                  <input type={multi ? "checkbox" : "radio"} name="opt" value={o.id} checked={chosen.includes(o.id)} onChange={() => choose(o.id)} className="sr-only" />
                  <span className="bubble" aria-hidden="true">{o.id}</span>
                  <span className="min-w-0 break-words transition-opacity"><span className="sr-only">{o.id}. </span><Markdown inline>{o.text}</Markdown></span>
                </label>
                {!solvedNow && (
                  <button
                    type="button" onClick={() => ruleOut(o.id)} aria-pressed={ruledOut.includes(o.id)} aria-label={`Rule out option ${o.id}`} title={ruledOut.includes(o.id) ? "Bring it back" : "Rule it out"}
                    className="icon-btn absolute right-2.5 top-1/2 -translate-y-1/2 !text-faint hover:!text-ink aria-pressed:!text-ink transition-opacity [@media(hover:hover)]:opacity-0 group-hover/option:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100"
                  >
                    <Strikethrough size={16} />
                  </button>
                )}
              </div>
            ))}
            {options.length > 0 && !solvedNow && (
              <p className="hidden lg:[@media(hover:hover)]:flex items-center gap-1.5 pt-1.5 text-[13px] text-faint">
                <kbd className="tag font-sans">{options[0].id}</kbd> to <kbd className="tag font-sans">{options.at(-1).id}</kbd> to choose, <kbd className="tag font-sans">Enter</kbd> to submit
              </p>
            )}
          </div>
        )}
        {inputType === "numeric" && (
          <input type="number" step="any" aria-label="Your answer" aria-invalid={wrong || undefined} value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter} placeholder="For example: 9.8" className="input !min-h-[52px] !text-lg tabular-nums" />
        )}
        {inputType === "expression" && (
          <input aria-label="Your answer" aria-invalid={wrong || undefined} value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={onEnter} placeholder="For example: 2x + 3" spellCheck="false" className="input !min-h-[52px] !text-lg" />
        )}
        {inputType === "manual" && (
          <textarea aria-label="Your answer" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Explain every step. This answer is checked by hand." spellCheck="false" className="input min-h-[220px] lg:min-h-[320px] resize-y" />
        )}

        {verdict && (
          <div role="status" className={`animate-pop notice ${tone} mt-4 flex items-start gap-3 font-medium`}>
            <Icon size={19} className="shrink-0 mt-px" />
            <span>{verdict.text}{solvedNow && <span className="block font-normal text-muted">Your time: {shortTime(spent)}</span>}</span>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 lg:static flex items-center gap-2 px-4 sm:px-6 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:pb-3 bg-canvas border-t border-line">
        <button type="button" onClick={() => setAnswer("")} disabled={!answer} className="btn btn-ghost -ml-3"><RotateCcw size={15} /> Clear</button>
        <span className="ml-auto" />
        {solvedNow && onOpenSolutions && <button type="button" onClick={onOpenSolutions} className="btn btn-secondary">See solutions</button>}
        {solvedNow && nextProblemId ? (
          <button ref={next} type="button" onClick={onNextProblem} className="btn btn-primary">Next problem <ArrowRight size={16} /></button>
        ) : solvedNow && nextProblem ? (
          <Link ref={next} to={`/problems/${nextProblem._id}`} className="btn btn-primary">Next problem <ArrowRight size={16} /></Link>
        ) : (
          <button type="button" onClick={send} disabled={submitting} className="btn btn-primary min-w-[104px]">{submitting ? "Checking…" : "Submit"}</button>
        )}
      </div>
    </div>
  );
}
