import { useState } from "react";
import { shortTime } from "../../utils/day";

const WORDS = { correct: "right", wrong: "wrong", skipped: "skipped" };

/** How long every question of a set took, against the `pace` of the exam in seconds. A click opens the question. */
export default function SetTimes({ questions, pace, onOpen }) {
  const [near, setNear] = useState(null);
  const times = questions.map((q) => (q.result === "skipped" ? 0 : q.seconds));
  const most = Math.max(pace * 1.5, ...times) * 1.08;
  const slow = times.filter((t) => t > pace).length;
  const q = questions[near];

  return (
    <div>
      <div className="overflow-x-auto no-scrollbar -mx-2 px-2">
        <ol aria-label="Time per question" className="set-times" style={{ minWidth: questions.length * 30 }} onPointerLeave={() => setNear(null)}>
          <li aria-hidden="true" className="set-pace" style={{ bottom: `${(pace / most) * 100}%` }} />
          {questions.map(({ _id, result }, i) => (
            <li key={_id} className="relative flex-1">
              <button
                type="button" onClick={() => onOpen(i)} onPointerEnter={() => setNear(i)} onFocus={() => setNear(i)} onBlur={() => setNear(null)} data-result={result}
                aria-label={`Question ${i + 1}, ${WORDS[result]}${times[i] ? `, ${shortTime(times[i] * 1000)}` : ""}`} className="set-time" style={{ "--height": `${(times[i] / most) * 100}%`, animationDelay: `${i * 30}ms` }}
              >
                <span className="set-stop" data-result={result}>{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p aria-live="polite" className="mt-3 max-sm:min-h-[42px] text-sm text-muted sm:truncate">
        {q ? <><b className="font-semibold text-ink">{near + 1}. {q.title}</b> {WORDS[q.result]}{times[near] > 0 && `, ${shortTime(times[near] * 1000)}`}</> : slow ? `${slow === 1 ? "One question" : `${slow} questions`} took longer than the exam gives you.` : "No question took longer than the exam gives you."}
      </p>
    </div>
  );
}
