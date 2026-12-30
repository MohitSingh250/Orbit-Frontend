import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, RotateCcw, Strikethrough, XCircle } from "lucide-react";
import useAnswerKeys from "../../hooks/useAnswerKeys";
import { shortTime } from "../../utils/day";
import { optionColumns } from "../../utils/options";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import ReasonPicker from "../ReasonPicker";
import Earned from "../ui/Earned";

const ICONS = { success: CheckCircle2, error: XCircle, info: Clock3 };
const HEADINGS = {
  mcq_single: "Choose one answer",
  mcq_multi: "Choose every correct answer",
  numeric: "Enter a number",
  expression: "Enter an expression",
  manual: "Write your solution",
};

/**
 * Where a question is answered. The dock holds the verdict and the buttons, and on small screens it stays in sight.
 * `active` is false while another tab is open, and `next` is { to, label } for the way on after a right answer.
 */
export default function ProblemEditor({ problem, answer, setAnswer, submit, submitting, msg, startedAt, active = true, next, onOpenSolutions }) {
  const [checked, setChecked] = useState(null); // The answer the last verdict is about
  const [spent, setSpent] = useState(0);
  const [ruledOut, setRuledOut] = useState([]);
  const nextLink = useRef(null);
  const list = useRef(null);
  const line = useRef(null); // The field for a short answer

  const { inputType, options = [], retired } = problem;
  const mcq = Boolean(inputType?.startsWith("mcq"));
  const multi = inputType === "mcq_multi";
  const chosen = multi ? String(answer || "").split(",").filter(Boolean) : [answer];
  const verdict = msg && checked === answer ? msg : null;
  const solvedNow = verdict?.type === "success";
  const wrong = Boolean(verdict?.wrong);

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
  useAnswerKeys(list, mcq && active && !retired ? options : [], choose, answer && !submitting && !solvedNow ? send : null);

  // The submit button is gone now, so the keyboard goes on from the next problem.
  useEffect(() => {
    // A digit typed anywhere on the page goes into the field.
    const onKey = (e) => {
      if (!active || inputType !== "numeric" || !/^[-.\d]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.target.closest?.("input, textarea, select") && !document.querySelector('dialog[open], [role="dialog"]')) line.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, inputType]);
  useEffect(() => {
    if (solvedNow) nextLink.current?.focus({ preventScroll: true });
  }, [solvedNow]);

  const correct = retired ? String(problem.correctAnswer ?? "").toLowerCase().split(",").map((id) => id.trim()) : [];
  const stateOf = (id) => {
    if (retired) return correct.includes(String(id).toLowerCase()) ? "right" : undefined;
    if (!chosen.includes(id)) return undefined;
    if (solvedNow) return "right";
    return wrong ? "wrong" : "chosen";
  };
  const Icon = ICONS[verdict?.type];
  const ready = inputType === "numeric" ? Boolean(answer) && Number.isFinite(Number(answer)) : Boolean(String(answer).trim());
  const enter = () => ready && !submitting && !solvedNow && send();
  const field = { "aria-label": "Your answer", value: answer, onChange: (e) => setAnswer(e.target.value), spellCheck: "false" };
  if (retired && !mcq) return null;

  return (
    <section aria-label="Your answer">
      <div className="mb-4 min-h-8 flex items-center justify-between gap-3">
        <h2 className="text-[17px]">{retired ? "Options" : HEADINGS[inputType] || "Your answer"}</h2>
        {answer && !solvedNow && !retired && <button type="button" onClick={() => setAnswer("")} className="btn btn-ghost btn-sm animate-fade -mr-2"><RotateCcw size={14} /> Clear</button>}
      </div>

      <div className={retired ? "" : "answers-live"}>
        {mcq && options.length === 0 && <EmptyState compact title="No options yet" text="The options of this question are missing." />}
        {mcq && (
          <div ref={list} className={`grid gap-2.5 ${optionColumns(options)} lg:grid-cols-1`} role={multi ? "group" : "radiogroup"} aria-label={HEADINGS[inputType]}>
            {options.map((o) => (
              <div key={o.id} className="group/option relative flex">
                <label className={`option !min-h-[62px] !pr-13 ${retired ? "!cursor-default" : ""} ${ruledOut.includes(o.id) ? "option-ruled-out" : ""}`} data-state={stateOf(o.id)}>
                  <input type={multi ? "checkbox" : "radio"} name="opt" value={o.id} disabled={retired} checked={chosen.includes(o.id)} onChange={() => choose(o.id)} className="sr-only" />
                  <span className="bubble" aria-hidden="true">{o.id}</span>
                  <span className="min-w-0 break-words text-[16px] transition-opacity"><span className="sr-only">{o.id}. </span><Markdown inline>{o.text}</Markdown></span>
                </label>
                {!solvedNow && !retired && (
                  <button
                    type="button" onClick={() => ruleOut(o.id)} aria-pressed={ruledOut.includes(o.id)} aria-label={`Rule out option ${o.id}`} title={ruledOut.includes(o.id) ? "Bring it back" : "Rule it out"}
                    className="icon-btn absolute right-2 top-1/2 -translate-y-1/2 !text-faint hover:!text-ink aria-pressed:!text-ink transition-opacity [@media(hover:hover)]:opacity-0 group-hover/option:opacity-100 focus-visible:opacity-100 aria-pressed:opacity-100"
                  >
                    <Strikethrough size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {(inputType === "numeric" || inputType === "expression") && (
          <input
            ref={line} {...field} {...(inputType === "numeric" ? { type: "number", step: "any", placeholder: "Type a number" } : { placeholder: "For example 2x + 3" })}
            readOnly={solvedNow} aria-invalid={wrong || undefined} autoComplete="off" onWheel={(e) => e.currentTarget.blur()}
            onKeyDown={(e) => {
              if (e.key === "Enter") enter();
              if (inputType === "numeric" && /^Arrow(Up|Down)$/.test(e.key)) e.preventDefault(); // It would count the answer up or down
            }}
            className="input !min-h-[58px] !px-5 !text-[20px] font-semibold placeholder:!text-[16px] placeholder:font-normal"
          />
        )}
        {inputType === "manual" && <textarea {...field} placeholder="Explain every step. This answer is checked by hand." className="input min-h-[260px] resize-y" />}
      </div>

      {!retired && (
        <div className="answer-dock answers-live" data-tone={verdict?.type}>
          <div role="status" className={verdict ? "min-w-0" : "sr-only"}>
            {verdict && (
              <p key={verdict.text} className="animate-pop flex items-start gap-3 text-[16px] font-semibold">
                <Icon size={21} className="shrink-0 mt-0.5" />
                <span>{verdict.text}{solvedNow && <span className="block text-[13px] font-normal text-muted">Your time: {shortTime(spent)}</span>}<Earned coins={verdict.earned} className="mt-1" /></span>
              </p>
            )}
          </div>
          <div className="answer-actions">
            {solvedNow && onOpenSolutions && <button type="button" onClick={onOpenSolutions} className="btn btn-ghost">See solutions</button>}
            {solvedNow && next
              ? <Link ref={nextLink} to={next.to} className="btn btn-primary">{next.label} <ArrowRight size={17} /></Link>
              : <button type="button" onClick={send} disabled={submitting || !ready} className="btn btn-primary">{submitting ? "Checking…" : "Submit"}</button>}
          </div>
        </div>
      )}
      {wrong && <ReasonPicker problemId={problem._id} className="animate-fade mt-6" />}
    </section>
  );
}
