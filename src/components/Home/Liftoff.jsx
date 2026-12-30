import { useRef } from "react";
import { Link } from "react-router-dom";
import { WIDE } from "./look";
import useArrive from "./useArrive";
import usePublic from "./usePublic";

const number = (n) => n.toLocaleString("en-IN");

/** The start of the way: a balloon that rises over the horizon of a planet. */
export default function Liftoff({ stats }) {
  const room = useRef(null);
  const { data: daily } = usePublic("/problems/daily-problem");
  useArrive(room, 380);
  // Numbers of people and answers only once they are big enough to say something.
  const { totalProblems = 0, totalSubmissions = 0, totalUsers = 0 } = stats || {};
  const facts = [
    totalProblems > 0 && `${number(totalProblems)} problems to choose from.`,
    totalSubmissions >= 100 && `${number(totalSubmissions)} answers checked so far.`,
    totalUsers >= 100 && `${number(totalUsers)} students.`,
  ].filter(Boolean);
  return (
    <section ref={room} data-theme="dark" aria-labelledby="start" className="fp-liftoff">
      <img src="/space/fp-horizon.webp" alt="" aria-hidden="true" loading="lazy" className="fp-horizon" />
      <div className={`${WIDE} relative h-full`}>
        <div className="relative z-10 max-w-[560px] pt-12">
          <h2 id="start" className="text-[36px] sm:text-[56px] leading-[1.02] font-bold tracking-[-0.045em]">Start with one problem today.</h2>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ink/85">An account is free. It keeps your progress, your notes and your revision list.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/signup" className="btn btn-lg btn-primary max-sm:w-full">Create free account</Link>
            <Link to="/problems" className="btn btn-lg btn-secondary max-sm:w-full">Browse problems</Link>
          </div>
          <p className="mt-6 text-[15px] text-ink/85">
            {daily?.title ? "Today's problem: " : ""}<Link to="/daily" className="font-semibold text-ink underline underline-offset-4 decoration-ink/35 hover:decoration-ink transition-colors">{daily?.title || "Solve today's problem"}</Link>
          </p>
          <p className="mt-2 min-h-[22px] text-[14px] text-ink/80">{facts.join(" ")}</p>
        </div>
        <svg aria-hidden="true" viewBox="0 0 1096 500" fill="none" className="fp-climb"><path d="M430 474C640 474 792 402 878 292" /></svg>
        <span aria-hidden="true" className="fp-balloon"><img src="/space/balloon.webp" alt="" width="440" height="646" loading="lazy" /></span>
      </div>
    </section>
  );
}
