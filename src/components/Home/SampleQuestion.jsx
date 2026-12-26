import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import useProgress from "../../hooks/useProgress";
import Tabs from "../ui/Tabs";
import { GraphFigure, ThrowFigure, XenonFigure } from "./QuestionFigures";

// Small questions for visitors who have no account yet. They are not stored on the server.
// `value` of an option is what the drawing shows for it.
const QUESTIONS = [
  {
    subject: "Physics",
    topic: "Projectile motion",
    Figure: ThrowFigure,
    text: "Two balls, same speed, same landing spot. One was thrown at 30°. At what angle was the other one thrown?",
    hint: "Choose an angle to aim the orange ball",
    options: [["45°", 45], ["60°", 60], ["75°", 75], ["90°", 90]],
    answer: 1,
    why: "The range depends on sin 2θ, and sin 60° = sin 120°. So the two angles always add up to 90°.",
  },
  {
    subject: "Chemistry",
    topic: "Chemical bonding",
    Figure: XenonFigure,
    text: <>Xenon makes four bonds with fluorine in XeF<sub>4</sub>. What is the hybridisation of xenon?</>,
    hint: "Choose one to see how many pairs it holds",
    options: [[<>sp<sup>3</sup></>, 4], [<>sp<sup>3</sup>d</>, 5], [<>sp<sup>3</sup>d<sup>2</sup></>, 6], [<>dsp<sup>2</sup></>, 4]],
    answer: 2,
    why: <>4 bond pairs and 2 lone pairs make 6, so it is sp<sup>3</sup>d<sup>2</sup>. The shape is square planar.</>,
  },
  {
    subject: "Maths",
    topic: "Quadratic equations",
    Figure: GraphFigure,
    text: <>The curve meets the x-axis where <span className="whitespace-nowrap">x<sup>2</sup> − 3|x| + 2 = 0</span>. How many real solutions are there?</>,
    hint: "Choose a number, then let the curve draw itself",
    options: [["1", 1], ["2", 2], ["3", 3], ["4", 4]],
    answer: 3,
    why: "The equation gives |x| = 1 or |x| = 2. Each one has a positive and a negative solution.",
  },
];

/** Shows after an answer whether it was right, next to the name of the subject. */
const Mark = (right) => function ResultMark() {
  return right
    ? <Check role="img" aria-label="Right" size={14} strokeWidth={3} className="text-success" />
    : <X role="img" aria-label="Wrong" size={14} strokeWidth={3} className="text-danger" />;
};
const MARKS = { true: Mark(true), false: Mark(false) };

function Question({ question, choice, checked, onChoose, onChecked, next, onNext }) {
  const { Figure, answer, options, text, hint, why } = question;
  // The drawing moves first. The result is there when the ball has landed.
  const [running, setRunning] = useState(false);
  const progress = useProgress(running, 1100, onChecked);
  const nextButton = useRef(null);
  const right = choice === answer;
  const busy = running && !checked;

  // "Check answer" is gone after the result, so the keyboard continues at the button that replaces it.
  useEffect(() => {
    if (running && checked) nextButton.current?.focus({ preventScroll: true });
  }, [running, checked]);

  const optionState = (i) => {
    if (!checked) return choice === i ? "chosen" : undefined;
    if (i === answer) return "right";
    return choice === i ? "wrong" : undefined;
  };

  return (
    <div role="tabpanel" aria-label={question.subject} className="animate-fade">
      <div className="bg-canvas border-b border-line px-3 py-3 overflow-hidden">
        <Figure chosen={choice === undefined ? null : { value: options[choice][1] }} right={right} t={checked ? 1 : progress} />
      </div>
      <div className="p-4 sm:p-5">
        <p className="min-h-[78px] sm:min-h-[52px] text-base leading-relaxed text-pretty">{text}</p>
        <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {options.map(([label], i) => (
            <button
              key={i} type="button" disabled={checked || busy} aria-pressed={choice === i} data-state={optionState(i)} onClick={() => onChoose(i)}
              className="option !gap-2.5 !px-3 sm:!px-2.5 !py-2.5"
            >
              <span className="bubble">{"ABCD"[i]}</span>
              <span className="font-semibold">{label}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 min-h-[92px]" aria-live="polite">
          {checked ? (
            <div className="animate-fade">
              <div className="flex items-center justify-between gap-3">
                <p className={`flex items-center gap-2 text-[17px] font-semibold ${right ? "text-success" : "text-danger"}`}>
                  {right ? <Check size={19} strokeWidth={3} /> : <X size={19} strokeWidth={3} />} {right ? "Correct" : "Not this one"}
                </p>
                {next
                  ? <button ref={nextButton} type="button" onClick={onNext} className="btn btn-secondary">Next: {next} <ArrowRight size={16} /></button>
                  : <Link ref={nextButton} to="/signup" className="btn btn-primary">Create free account</Link>}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{why}</p>
            </div>
          ) : (
            <>
              <button
                type="button" disabled={choice === undefined} aria-disabled={busy || undefined} onClick={() => setRunning(true)}
                className={`btn w-full !min-h-[48px] text-[15px] ${choice === undefined ? "btn-secondary !opacity-100 !text-muted" : "btn-primary !opacity-100"}`}
              >
                {choice === undefined ? hint : "Check answer"}
              </button>
              <p className="mt-3 text-center text-[13px] text-faint">You can try all three without an account</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** A question that a visitor can answer on the home page, with a drawing that shows if the answer works. */
export default function SampleQuestion() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // question index -> { choice, checked }
  const card = useRef(null);
  const { choice, checked } = answers[index] || {};
  const save = (change) => setAnswers((all) => ({ ...all, [index]: { ...all[index], ...change } }));

  const nextIndex = [1, 2].map((step) => (index + step) % QUESTIONS.length).find((i) => !answers[i]?.checked);
  const tabs = QUESTIONS.map(({ subject, answer }, i) => [i, subject, answers[i]?.checked && MARKS[answers[i].choice === answer]]);

  // The "Next" button goes away with its question, so the keyboard continues at the tab of the new one.
  const openNext = () => {
    setIndex(nextIndex);
    card.current.querySelectorAll("[role=tab]")[nextIndex].focus();
  };

  return (
    <section ref={card} aria-label="Sample question" className="card shadow-modal w-full lg:max-w-[520px] overflow-hidden">
      <div className="flex items-center justify-between border-b border-line pl-2 pr-5">
        <Tabs tabs={tabs} active={index} onChange={setIndex} label="Subject" />
        <span className="shrink-0 text-[13px] text-faint max-sm:hidden lg:max-xl:hidden">{QUESTIONS[index].topic}</span>
      </div>
      <Question
        key={index} question={QUESTIONS[index]} choice={choice} checked={!!checked}
        onChoose={(i) => save({ choice: i })} onChecked={() => save({ checked: true })}
        next={QUESTIONS[nextIndex]?.subject} onNext={openNext}
      />
    </section>
  );
}
