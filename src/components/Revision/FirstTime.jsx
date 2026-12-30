import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";
import { plural } from "../../utils/format";
import { HopLine } from "./RoundPath";
import { LANDINGS, ROUND_DAYS } from "./rows";

const STOPS = [["The next day", "Physics"], ["3 days later", "Chemistry"], ["7 days later", "Maths"], ["15 days later", "Physics"], ["30 days later", "Chemistry"]];

/** For a student without a wrong answer: the five rounds as one large drawing, and where to begin. */
export default function FirstTime() {
  return (
    <section className="rv-first" aria-labelledby="rv-first">
      <img src="/space/revision-moon.webp" alt="" width="640" height="636" className="rv-first-moon" />
      <div className="rv-first-way">
        <HopLine height={120} />
        <span className="rv-first-stop" style={{ left: 0 }}><b className="rv-start"><X size={15} strokeWidth={3.5} aria-hidden="true" /></b><span data-wide>Wrong answer</span></span>
        {STOPS.map(([when, subject], i) => (
          <span key={when} className="rv-first-stop" style={{ left: `${LANDINGS[i] * 100}%`, "--i": i }}><img src={`/planets/${subject.toLowerCase()}.webp`} alt="" width="34" height="34" /><span data-wide>{when}</span><span data-phone>{plural(ROUND_DAYS[i], "day")}</span></span>
        ))}
        <span className="rv-out"><Check size={15} strokeWidth={3} aria-hidden="true" /><span>Off the list</span></span>
      </div>
      <div className="rv-first-words">
        <h2 id="rv-first">Nothing to revise yet</h2>
        <p>Solve as usual. When an answer is wrong, the problem joins this page by itself and waits for you the next day. After five right answers it leaves.</p>
        <Link to="/problems" className="btn btn-primary">Solve a problem <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}
