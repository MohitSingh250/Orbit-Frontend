import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, RotateCcw, Strikethrough, XCircle } from "lucide-react";
import useAnswerKeys from "../../hooks/useAnswerKeys";
import { shortTime } from "../../utils/day";
import { optionColumns } from "../../utils/options";
import EmptyState from "../EmptyState";
import Markdown from "../Markdown";
import ReasonPicker from "../ReasonPicker";

const ICONS = { success: CheckCircle2, error: XCircle, info: Clock3 };
const HEADINGS = {
  mcq_single: "Choose one answer",
  mcq_multi: "Choose every correct answer",
  numeric: "Enter a number",
  expression: "Enter an expression",
  manual: "Write your solution",
};

/**
 * Where a question is answered. The dock holds the buttons, the field for a short answer and the verdict, and stays in sight
 * while the question is longer than the screen.
 * `active` is false while another tab is open, and `next` is { to, label } for the way on after a right answer.
 */
export default function ProblemEditor({ problem, answer, setAnswer, submit, submitting, msg, startedAt, active = true, next, onOpenSolutions }) {
  const [checked, setChecked] = useState(null); // The answer the last verdict is about
  const [spent, setSpent] = useState(0);
  const [ruledOut, setRuledOut] = useState([]);
  const nextLink = useRef(null);
  const list = useRef(null);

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
  const field = { "aria-label": "Your answer", value: answer, onChange: (e) => setAnswer(e.target.value) };
  const line = {
    numeric: { type: "number", step: "any", placeholder: "Type a number" },
    expression: { placeholder: "For example 2x + 3", spellCheck: "false" },
  }[inputType];
  if (retired && !mcq) return null;

  return (
    <section aria-label="Your answer" className="mt-7 lg:mt-0">
      <h2 className="mb-3 text-sm font-medium text-muted tracking-normal">{retired ? "Options" : HEADINGS[inputType] || "Your answer"}</h2>

      <div className={retired ? "" : "answers-live"}>
        {mcq && options.length === 0 && <EmptyState compact title="No options yet" text="The options of this question are missing." />}
        {mcq && (
          <div ref={list} className={`grid gap-2.5 ${optionColumns(options)} lg:grid-cols-1`} role={multi ? "group" : "radiogroup"} aria-label={HEADINGS[inputType]}>
            {options.map((o) => (
              <div key={o.id} className="group/option relative flex">
                <label className={`option !min-h-[58px] !pr-13 ${retired ? "!cursor-default" : ""} ${ruledOut.includes(o.id) ? "option-ruled-out" : ""}`} data-state={stateOf(o.id)}>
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
        {inputType === "manual" && <textarea {...field} placeholder="Explain every step. This answer is checked by hand." spellCheck="false" className="input min-h-[220px] resize-y" />}
      </div>

      {!retired && (
        <div className="answer-dock answers-live" data-tone={verdict?.type}>
          {!verdict && mcq && options.length > 0 && (
            <p className="text-[13px] text-faint">
              <span className="lg:[@media(hover:hover)]:hidden">{answer ? `Your answer: ${chosen.join(", ")}` : "Choose an option"}</span>
              <span className="hidden lg:[@media(hover:hover)]:flex items-center gap-1.5"><kbd className="tag font-sans">{options[0].id}</kbd> to <kbd className="tag font-sans">{options.at(-1).id}</kbd> then <kbd className="tag font-sans">Enter</kbd></span>
            </p>
          )}
          <div role="status" className={!verdict ? "sr-only" : line ? "basis-full" : "min-w-0"}>
            {verdict && (
              <p key={verdict.text} className="animate-pop flex items-start gap-2.5 text-[15px] font-semibold">
                <Icon size={20} className="shrink-0 mt-px" />
                <span>{verdict.text}{solvedNow && <span className="block text-[13px] font-normal text-muted">Your time: {shortTime(spent)}</span>}</span>
              </p>
            )}
          </div>
          {line && (
            <input
              {...line} {...field} aria-invalid={wrong || undefined} onKeyDown={(e) => e.key === "Enter" && !solvedNow && send()} autoComplete="off"
              className="input flex-1 basis-[150px] !w-0 !min-h-[46px] !text-lg"
            />
          )}
          <div className="flex items-center gap-1.5 ml-auto">
            {answer && !solvedNow && !line && <button type="button" onClick={() => setAnswer("")} className="btn btn-ghost"><RotateCcw size={15} /> Clear</button>}
            {solvedNow && onOpenSolutions && <button type="button" onClick={onOpenSolutions} className="btn btn-ghost">See solutions</button>}
            {solvedNow && next
              ? <Link ref={nextLink} to={next.to} className="btn btn-primary min-h-[44px]">{next.label} <ArrowRight size={16} /></Link>
              : <button type="button" onClick={send} disabled={submitting} className="btn btn-primary min-h-[44px] min-w-[116px]">{submitting ? "Checking…" : "Submit"}</button>}
          </div>
        </div>
      )}
      {wrong && <ReasonPicker problemId={problem._id} className="animate-fade mt-6" />}
    </section>
  );
}
