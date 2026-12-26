import { useState } from "react";
import { Check, X } from "lucide-react";
import { subjectStyle } from "../../utils/subjects";

// Small questions for visitors who have no account yet. They are not stored on the server.
const QUESTIONS = [
  {
    subject: "Physics",
    text: "Two balls are thrown from the ground with the same speed and land at the same place. One is thrown at 30° to the ground. What is the angle of the other?",
    options: ["45°", "60°", "75°", "90°"],
    answer: 1,
    why: "The range depends on sin 2θ, and sin 60° = sin 120°. So the two angles add up to 90°.",
  },
  {
    subject: "Chemistry",
    text: <>What is the hybridisation of xenon in XeF<sub>4</sub>?</>,
    options: [<>sp<sup>3</sup></>, <>sp<sup>3</sup>d</>, <>sp<sup>3</sup>d<sup>2</sup></>, <>dsp<sup>2</sup></>],
    answer: 2,
    why: <>Xenon has 4 bond pairs and 2 lone pairs. Six electron pairs need sp<sup>3</sup>d<sup>2</sup>, and the molecule is square planar.</>,
  },
  {
    subject: "Maths",
    text: <>How many real solutions does x<sup>2</sup> − 3|x| + 2 = 0 have?</>,
    options: ["1", "2", "3", "4"],
    answer: 3,
    why: "The equation gives |x| = 1 or |x| = 2, so x can be 1, −1, 2 or −2.",
  },
];

/** A question that a visitor can answer on the home page. */
export default function SampleQuestion() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState({}); // question index -> option index
  const [checked, setChecked] = useState({});
  const question = QUESTIONS[index];
  const choice = chosen[index];
  const isChecked = checked[index];
  const isRight = choice === question.answer;

  const optionState = (i) => {
    if (!isChecked) return choice === i ? "chosen" : undefined;
    if (i === question.answer) return "right";
    return choice === i ? "wrong" : undefined;
  };

  return (
    <section aria-label="Sample question" className="card shadow-modal w-full max-w-[480px] overflow-hidden">
      <div className="flex items-center border-b border-line px-2">
        <div role="tablist" aria-label="Subject" className="flex">
          {QUESTIONS.map(({ subject }, i) => (
            <button key={subject} type="button" role="tab" aria-selected={i === index} onClick={() => setIndex(i)} className="tab px-2.5 sm:px-3">{subject}</button>
          ))}
        </div>
        <span className="ml-auto pr-3 text-[13px] text-faint max-[420px]:hidden">Try one</span>
      </div>

      <div key={index} role="tabpanel" className="p-4 sm:p-5 animate-fade">
        <p className="min-h-[72px] text-[15px] sm:text-base leading-relaxed">{question.text}</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {question.options.map((option, i) => (
            <button
              key={i}
              type="button"
              disabled={isChecked}
              aria-pressed={choice === i}
              data-state={optionState(i)}
              onClick={() => setChosen((all) => ({ ...all, [index]: i }))}
              className="option"
            >
              <span className="bubble">{"ABCD"[i]}</span>
              <span className="font-medium">{option}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 min-h-[88px] flex flex-col justify-center" aria-live="polite">
          {isChecked ? (
            <div className="animate-pop">
              <p className={`flex items-center gap-1.5 font-semibold ${isRight ? "text-success" : "text-danger"}`}>
                {isRight ? <Check size={17} strokeWidth={3} /> : <X size={17} strokeWidth={3} />} {isRight ? "Correct" : "Not this one"}
              </p>
              <p className="mt-1 text-sm text-muted">{question.why}</p>
            </div>
          ) : (
            <button
              type="button"
              disabled={choice === undefined}
              onClick={() => setChecked((all) => ({ ...all, [index]: true }))}
              className="btn btn-secondary w-full min-h-[44px]"
            >
              {choice === undefined ? "Choose an answer" : "Check answer"}
            </button>
          )}
        </div>

        {isChecked && index < QUESTIONS.length - 1 && (
          <button type="button" onClick={() => setIndex(index + 1)} className="link mt-1 text-sm" style={{ color: subjectStyle(QUESTIONS[index + 1].subject).color }}>
            Try {QUESTIONS[index + 1].subject}
          </button>
        )}
      </div>
    </section>
  );
}
