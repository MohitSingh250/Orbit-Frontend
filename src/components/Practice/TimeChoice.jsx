import { Minus, Plus } from "lucide-react";
import PremiumTag from "../Premium/PremiumTag";
import { LEAST, MOST, TIMES, minutesFor, questionsIn, withinSet } from "../../utils/practice";
import { plural } from "../../utils/format";

/** How much time a student has. Each time holds some questions, and the two buttons below change the set by one question. */
export default function TimeChoice({ size, free = MOST, onChange }) {
  const button = (by, label, Icon) => (
    <button type="button" onClick={() => onChange(withinSet(size + by))} disabled={withinSet(size + by) === size} aria-label={label} className="icon-btn icon-btn-outline"><Icon size={16} /></button>
  );
  return (
    <fieldset className="practice-time">
      <legend className="sr-only">How much time do you have?</legend>
      <div className="practice-times">
        {TIMES.map((minutes) => {
          const questions = questionsIn(minutes);
          return (
            <button key={minutes} type="button" aria-pressed={questions === size} onClick={() => onChange(questions)}>
              <b>{minutes}</b> <span>minutes</span>
              <small>{questions > free && <PremiumTag open className="mr-2" />}{questions} questions</small>
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3">
        {button(-1, "One question less", Minus)}
        <p aria-live="polite" className="min-w-[138px] text-center text-sm leading-snug text-muted"><b className="block text-[17px] font-semibold text-ink tabular-nums">{plural(size, "question")}</b>About {minutesFor(size)} minutes</p>
        {button(1, "One question more", Plus)}
      </div>
      <span className="sr-only">A set has {LEAST} to {MOST} questions.</span>
    </fieldset>
  );
}
