import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import useProgress from "../../hooks/useProgress";
import Tabs from "../ui/Tabs";
import { GraphFigure, ThrowFigure, XenonFigure } from "./QuestionFigures";
import "./sample.css";

// Three questions for visitors who have no account yet. They are not stored on the server.
// `value` of an option is what the drawing shows for it.
const QUESTIONS = [
  {
    subject: "Physics",
    topic: "Projectile motion",
    Figure: ThrowFigure,
    text: "Two balls, same speed, same landing spot. One was thrown at 30°. At what angle was the other one thrown?",
    options: [["45°", 45], ["60°", 60], ["75°", 75], ["90°", 90]],
    answer: 1,
    why: "The range depends on sin 2θ, and sin 60° = sin 120°. So the two angles always add up to 90°.",
  },
  {
    subject: "Chemistry",
    topic: "Chemical bonding",
    Figure: XenonFigure,
    text: <>Xenon makes four bonds with fluorine in XeF<sub>4</sub>. What is the hybridisation of xenon?</>,
    options: [[<>sp<sup>3</sup></>, 4], [<>sp<sup>3</sup>d</>, 5], [<>sp<sup>3</sup>d<sup>2</sup></>, 6], [<>dsp<sup>2</sup></>, 4]],
    answer: 2,
    why: <>4 bond pairs and 2 lone pairs make 6, so it is sp<sup>3</sup>d<sup>2</sup>. The shape is square planar.</>,
  },
  {
    subject: "Maths",
    topic: "Quadratic equations",
    Figure: GraphFigure,
    text: <>The curve meets the x-axis where <span className="whitespace-nowrap">x<sup>2</sup> − 3|x| + 2 = 0</span>. How many real solutions are there?</>,
    options: [["1", 1], ["2", 2], ["3", 3], ["4", 4]],
    answer: 3,
    why: "The equation gives |x| = 1 or |x| = 2. Each one has a positive and a negative solution.",
  },
];
const [RIGHT, WRONG] = [4, -1]; // The marks of JEE Main
const MOST = QUESTIONS.length * RIGHT;
const SHADE = 0.34; // The share of the time in which the pencil fills the bubble. After that the drawing runs.
const signed = (marks) => (marks < 0 ? `−${-marks}` : `+${marks}`);

/** Lines of a pen or a pencil that are drawn one after the other. */
const Strokes = ({ lines, box, className }) => (
  <svg viewBox={box} fill="none" aria-hidden="true" className={`sq-strokes ${className}`}>{lines.map((d, i) => <path key={d} d={d} pathLength="1" style={{ "--i": i }} />)}</svg>
);
const PENCIL = ["M8 13L16 6L8 20L23 6L8 26L28 9L12 30L30 15L17 31L30 22L23 31"];
const TICK = ["M7 21L16 31C21 18 29 8 40 1"];
const CROSS = ["M5 6L33 32", "M33 5L6 33"];
const ROUND = ["M34 5C20 -2 3 6 4 21C5 38 27 42 37 32C45 23 40 7 24 4"];
const PLUS_FOUR = ["M56 7C34 -2 4 6 4 27C5 49 45 54 63 40C76 28 68 9 46 6", "M14 28L29 27", "M21 20L22 36", "M47 14L38 32L58 31", "M51 23L50 43"];
const MINUS_ONE = ["M56 7C34 -2 4 6 4 27C5 49 45 54 63 40C76 28 68 9 46 6", "M17 29L33 28", "M42 20L50 13L49 42"];

/** Shows after an answer whether it was right, next to the name of the subject. */
const Mark = (right) => function ResultMark() {
  return right
    ? <Check role="img" aria-label="Right" size={14} strokeWidth={3} className="text-success" />
    : <X role="img" aria-label="Wrong" size={14} strokeWidth={3} className="text-danger" />;
};
const MARKS = { true: Mark(true), false: Mark(false) };

/** One sheet of the paper. The answer is final when the bubble is filled, as in the exam. */
function Sheet({ number, question, place, leaving, answer, total, next, onChoose, onDone, onNext, onPoint }) {
  const { Figure, topic, text, options, why } = question;
  const { choice, done } = answer || {};
  const chosen = choice !== undefined;
  const front = place === 0;
  const [started, setStarted] = useState(false);
  const progress = useProgress(started, 2100, onDone);
  const nextButton = useRef(null);
  const right = choice === question.answer;

  // The options cannot be used any more after the result, so the keyboard continues at the button that comes then.
  useEffect(() => {
    if (started && done && front) nextButton.current?.focus({ preventScroll: true });
  }, [started, done, front]);

  const choose = (i, e) => {
    setStarted(true);
    onPoint(e.currentTarget, true);
    onChoose(i);
  };

  return (
    <article data-theme="light" data-place={place} data-leaving={leaving || undefined} inert={!front} role="tabpanel" aria-label={question.subject} className="sq-sheet">
      <header className="flex items-baseline justify-between gap-4 pb-2 border-b border-line text-[13px] text-muted">
        <span>{topic}</span>
        <span className={`transition-opacity duration-200 ${done ? "opacity-0" : ""}`}>{signed(RIGHT)} right, {signed(WRONG)} wrong</span>
      </header>
      {done && <Strokes lines={right ? PLUS_FOUR : MINUS_ONE} box="0 0 74 54" className={`sq-marks ${right ? "text-success" : "text-danger"}`} />}

      <p className="mt-3 flex gap-3 min-h-[78px] sm:min-h-[52px] text-base leading-[1.6] font-medium text-pretty"><b className="text-[22px] leading-[1.15] font-bold">{number}</b> <span>{text}</span></p>
      <div className="sq-figure"><Figure chosen={chosen ? { value: options[choice][1] } : null} right={right} t={done ? 1 : Math.max(0, (progress - SHADE) / (1 - SHADE))} /></div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-1" onPointerLeave={() => !chosen && onPoint(null)}>
        {options.map(([label], i) => {
          const mine = choice === i;
          return (
            <button key={i} type="button" disabled={chosen} aria-pressed={mine} onClick={(e) => choose(i, e)} onPointerEnter={(e) => e.pointerType === "mouse" && !chosen && onPoint(e.currentTarget)} className="sq-option">
              <span className="sq-bubble">
                {"ABCD"[i]}
                {mine && <Strokes lines={PENCIL} box="0 0 36 36" className="sq-shade" />}
                {done && mine && <Strokes lines={right ? TICK : CROSS} box="0 0 38 38" className={`sq-pen ${right ? "text-success" : "text-danger"}`} />}
                {done && !right && i === question.answer && <Strokes lines={ROUND} box="0 0 42 40" className="sq-pen sq-round text-success" />}
              </span>
              <span className="text-[17px] font-semibold">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="sq-foot" aria-live="polite">
        {done ? (
          <div className="animate-fade grid sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3">
            <p className="text-sm leading-[1.55] text-pretty"><b className={`font-semibold ${right ? "text-success" : "text-danger"}`}>{right ? "Right." : "Not this one."}</b> {why}</p>
            {next
              ? <button ref={nextButton} type="button" onClick={onNext} className="btn sq-next">{next} <ArrowRight size={16} /></button>
              : <Link ref={nextButton} to="/signup" className="btn btn-primary">Create free account</Link>}
          </div>
        ) : <p className={`text-sm text-muted transition-opacity ${chosen ? "opacity-0" : ""}`}>Fill a bubble to answer. You can try all three without an account.</p>}
      </div>
      <p className="mt-auto pt-2.5 border-t border-line flex justify-between gap-4 text-[13px] text-muted">
        <span>{next || !done ? `Sheet ${number} of ${QUESTIONS.length}` : total === MOST ? "Full marks" : "On Orbit, the wrong ones come back tomorrow"}</span>
        <span>Marks <b className="ml-1 font-semibold text-ink">{String(total).replace("-", "−")}</b> of {MOST}</span>
      </p>
    </article>
  );
}

/** Three sheets of an exam paper that a visitor can answer on the home page. A pencil fills the bubble, then the drawing shows if the answer works. */
export default function SampleQuestion() {
  const [index, setIndex] = useState(0);
  const [last, setLast] = useState(null); // The sheet that is on its way to the back of the pile
  const [answers, setAnswers] = useState({}); // question index -> { choice, done }
  const [pencil, setPencil] = useState(null); // Where the tip of the pencil is; null is its place beside the paper
  const box = useRef(null);
  const save = (i, change) => setAnswers((all) => ({ ...all, [i]: { ...all[i], ...change } }));

  const done = QUESTIONS.map((_, i) => i).filter((i) => answers[i]?.done);
  const total = done.reduce((sum, i) => sum + (answers[i].choice === QUESTIONS[i].answer ? RIGHT : WRONG), 0);
  const nextIndex = [1, 2].map((step) => (index + step) % QUESTIONS.length).find((i) => !answers[i]?.done);
  const tabs = QUESTIONS.map(({ subject, answer }, i) => [i, subject, answers[i]?.done && MARKS[answers[i].choice === answer]]);

  const open = (i) => {
    if (i === index) return;
    setLast(index);
    setIndex(i);
    setPencil(null);
  };
  // The "Next" button goes to the back with its sheet, so the keyboard continues at the tab of the new one.
  const openNext = () => {
    open(nextIndex);
    box.current.querySelectorAll("[role=tab]")[nextIndex].focus({ preventScroll: true });
  };
  const point = (option, writing = false) => {
    if (!option) return setPencil(null);
    const area = box.current.getBoundingClientRect();
    const bubble = option.querySelector(".sq-bubble").getBoundingClientRect();
    setPencil({ x: bubble.left + bubble.width / 2 - area.left, y: bubble.top + bubble.height / 2 - area.top, writing });
  };

  // The pencil goes back to its place when the bubble is full.
  const writing = pencil?.writing;
  useLayoutEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => setPencil(null), 2100 * SHADE);
    return () => clearTimeout(timer);
  }, [writing]);

  return (
    <section ref={box} aria-label="Sample question" className="sq">
      <Tabs tabs={tabs} active={index} onChange={open} label="Subject" className="sq-tabs" />
      <div className="sq-pile">
        {QUESTIONS.map((question, i) => (
          <Sheet
            key={question.subject} number={i + 1} question={question} place={(i - index + QUESTIONS.length) % QUESTIONS.length} leaving={last === i} answer={answers[i]} total={total}
            next={QUESTIONS[nextIndex]?.subject} onChoose={(choice) => save(i, { choice })} onDone={() => save(i, { done: true })} onNext={openNext} onPoint={point}
          />
        ))}
      </div>
      <span aria-hidden="true" className="sq-pencil" data-writing={writing || undefined} data-away={!pencil || undefined} style={pencil ? { translate: `${pencil.x}px ${pencil.y}px` } : undefined}><img src="/space/pencil.webp" alt="" width="143" height="260" draggable="false" /></span>
    </section>
  );
}
