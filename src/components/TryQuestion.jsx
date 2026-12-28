import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Markdown from "./Markdown";

const QUESTIONS = [
  { ask: "A ball is thrown straight up at 20 m/s. How high does it go? Take $g = 10$ m/s².", options: ["10 m", "20 m", "30 m", "40 m"], right: 1, why: "$h = \\dfrac{v^2}{2g} = \\dfrac{400}{20} = 20$ m" },
  { ask: "How many moles are there in 36 g of water?", options: ["1", "18", "2", "3"], right: 2, why: "One mole of water is 18 g, and $36 \\div 18 = 2$." },
  { ask: "What is the slope of $y = x^2$ at $x = 3$?", options: ["6", "9", "3", "12"], right: 0, why: "$\\dfrac{dy}{dx} = 2x$, which is 6 at $x = 3$." },
];

/** Three short questions to answer beside the sign-in form, one from each subject. Nothing is sent or saved. */
export default function TryQuestion() {
  const [index, setIndex] = useState(0);
  const [tried, setTried] = useState([]); // The options that were pressed
  const [solved, setSolved] = useState([]);
  const { ask, options, right, why } = QUESTIONS[index];
  const done = tried.includes(right);

  const press = (i) => {
    if (done || tried.includes(i)) return;
    setTried([...tried, i]);
    if (i === right) setSolved([...solved, index]);
  };
  const open = (i) => {
    setIndex(i);
    setTried([]);
    setSolved(solved.filter((n) => n !== i));
  };
  const stateOf = (i) => (!tried.includes(i) ? undefined : i === right ? "right" : "wrong");

  return (
    <section aria-label="Try a question" className="w-full max-w-[440px]">
      <ol aria-label="Questions" className="set-path !mb-6">
        {QUESTIONS.map((q, i) => (
          <li key={q.ask} data-done={solved.includes(i) || undefined}>
            <button type="button" onClick={() => open(i)} data-result={solved.includes(i) ? "correct" : undefined} aria-current={i === index ? "step" : undefined} aria-label={`Question ${i + 1}`} className="set-stop">
              {solved.includes(i) ? <Check size={14} strokeWidth={3.2} className="animate-pop" /> : i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div key={index} className="animate-fade">
        <h2 className="min-h-[3.6em] text-xl font-semibold leading-snug"><Markdown inline>{ask}</Markdown></h2>
        <div role="group" aria-label="Options" className="answers-live mt-4 grid grid-cols-2 gap-2.5">
          {options.map((text, i) => (
            <button key={text} type="button" onClick={() => press(i)} data-state={stateOf(i)} aria-label={`${"ABCD"[i]}. ${text}${stateOf(i) ? `, ${stateOf(i)}` : ""}`} className="option text-left [&:not([data-state])]:!bg-canvas">
              <span className="bubble" aria-hidden="true">{"ABCD"[i]}</span><span className="font-medium">{text}</span>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-5 min-h-[84px] text-[15px]">
          {done ? (
            <div className="animate-pop flex items-center justify-between gap-4">
              <div className="min-w-0"><b className="font-semibold text-success">Right.</b> <Markdown inline>{why}</Markdown></div>
              {solved.length < QUESTIONS.length
                ? <button type="button" onClick={() => open(QUESTIONS.findIndex((_, i) => !solved.includes(i)))} className="btn btn-secondary shrink-0">Next <ArrowRight size={16} /></button>
                : <p className="shrink-0 font-semibold">All three right!</p>}
            </div>
          ) : tried.length > 0 ? <p key={tried.length} className="animate-pop text-muted">Not that one. Try again.</p> : <p className="text-muted">Try one while you are here.</p>}
        </div>
      </div>
    </section>
  );
}
