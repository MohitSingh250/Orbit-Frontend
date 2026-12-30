import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { lessMotion } from "../../utils/motion";
import { H2, WIDE } from "./look";

const TURN = 2 * Math.PI;
const DAY = 86400000;
const DAYS = [1, 3, 7, 15, 30];
const FROM_NOW = [1, 4, 11, 26, 56]; // Every step counts from the day of the answer before it
const ASK = 5.6; // Shortly before the near point, where the question is answered
const FLAT = 0.44;
// The place of the planet, the near point, the size of the planet, and how far each orbit reaches
const LARGEST = { left: 190, near: 88, ball: 104, shares: [0.158, 0.315, 0.505, 0.74, 1] };
const MIDDLE = { left: 120, near: 66, ball: 76, shares: [0.23, 0.39, 0.57, 0.78, 1] };
const SMALL = { left: 48, near: 40, ball: 46, shares: [0.27, 0.44, 0.62, 0.81, 1] };

/** An orbit with the planet in one focus. All of them come back to the same near point on the left, and each one reaches farther out. */
const orbit = (far, near) => ({ near, a: (near + far) / 2, b: Math.sqrt(near * far) * FLAT, middle: (far - near) / 2 });
const pointOn = ({ a, b, middle }, e) => [middle - a * Math.cos(e), -b * Math.sin(e)].map((v) => v.toFixed(1)).join(" ");

/** Kepler: fast near the planet, slow far out. Gives the angle on the orbit after the share `m` of a round. */
function kepler({ near, a }, m) {
  const flat = 1 - near / a;
  let e = m;
  for (let i = 0; i < 6; i++) e -= (e - flat * Math.sin(e) - m) / (1 - flat * Math.cos(e));
  return e;
}

/** The way of a mistake: it comes back on longer and longer orbits, and leaves after five right answers. The visitor can answer too. */
export default function Comeback() {
  const box = useRef(null);
  const drawing = useRef(null);
  const width = useWidth(box);
  const [stage, setStage] = useState(2);
  const [gone, setGone] = useState(false);
  const [byHand, setByHand] = useState(false);
  const [now] = useState(() => Date.now());
  const run = useRef({ m: 1.9, answer: null, rest: 0 }).current;
  const wide = width > 600;
  const { left, near, ball, shares } = width > 1000 ? LARGEST : wide ? MIDDLE : SMALL;
  const reach = Math.max(200, width - left - 16);
  const orbits = shares.map((share) => orbit(share * reach, near));
  const date = (step) => new Date(now + FROM_NOW[step] * DAY).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const stateOf = (i) => (i < stage || gone ? "past" : i === stage ? "now" : "later");

  /** At the near point: right leads to the next orbit, wrong back to the first one. */
  const answer = (right) => {
    if (!right) setStage(0);
    else if (stage < DAYS.length - 1) setStage(stage + 1);
    else {
      setGone(true);
      run.rest = 2.6;
    }
  };
  const startAgain = () => {
    setGone(false);
    setStage(0);
    run.m = 0;
    run.rest = 0;
  };

  useFrame(drawing, ({ passed, still }) => {
    if (!width) return;
    if (run.rest > 0) {
      run.rest -= passed;
      if (run.rest <= 0) startAgain();
      return;
    }
    if (!still) run.m += (passed * TURN) / (3.4 + stage * 0.9);
    if (run.m >= TURN) {
      run.m -= TURN;
      // By itself every answer is right. Once the visitor answers, the mistake waits on its orbit for the next answer.
      if (run.answer || !byHand) answer(run.answer !== "wrong");
      run.answer = null;
    }
    const e = kepler(orbits[stage], run.m);
    drawing.current.querySelector("[data-rock]").style.transform = `translate(${pointOn(orbits[stage], e).split(" ").map((v) => `${v}px`).join(",")})`;
    drawing.current.querySelector("[data-trail]").setAttribute("d", `M${Array.from({ length: 40 }, (_, i) => pointOn(orbits[stage], (e * i) / 39)).join("L")}`);
  });

  const say = (word) => {
    setByHand(true);
    if (gone) startAgain();
    if (lessMotion()) {
      if (!gone) answer(word === "right");
      return;
    }
    run.answer = word;
    run.m = Math.max(run.m, ASK);
  };

  return (
    <section aria-labelledby="again" className="relative">
      <div className={`${WIDE} pt-12 pb-4`}>
        <h2 id="again" className={H2}>A mistake comes back until you know it</h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-16 gap-y-5">
          <p className="max-w-[66ch] text-[15px] leading-relaxed text-muted">You see it again after 1 day. Right each time, and the way gets longer, until it leaves your list. Wrong, and it starts again. <Link to="/signup" className="link">Start your revision list</Link></p>
          <div className="flex items-center gap-2.5">
            <span className="max-[22.4rem]:hidden mr-1 text-[14px] text-muted">You answer</span>
            <button type="button" onClick={() => say("right")} className="btn btn-secondary"><Check size={16} strokeWidth={2.6} className="text-success" /> Right</button>
            <button type="button" onClick={() => say("wrong")} className="btn btn-secondary"><X size={16} strokeWidth={2.6} className="text-danger" /> Wrong</button>
          </div>
        </div>
        <div ref={box} className="mt-4">
          <div ref={drawing} role="img" aria-label="A wrong answer comes back after 1, 3, 7, 15 and 30 days" className="fp-orbits" data-gone={gone || undefined} style={{ "--left": `${left}px`, "--ball": `${ball}px` }}>
            <svg viewBox={`${-left} -140 ${width || 1} 280`} width={width} height="280" fill="none" aria-hidden="true">
              {width > 0 && orbits.map((o, i) => <ellipse key={i} cx={o.middle} rx={o.a} ry={o.b} data-is={stateOf(i)} />)}
              <path data-trail className="fp-trail" />
            </svg>
            <img src="/space/fp-small-maths.webp" alt="" className="fp-home" />
            {width > 0 && DAYS.map((days, i) => (
              <span key={days} data-is={stateOf(i)} className="fp-day" style={{ left: left + orbits[i].middle + orbits[i].a }}>
                <span><b>{days}</b>{wide && (days === 1 ? " day" : " days")}</span>
                <small>{date(i)}</small>
              </span>
            ))}
            <span data-rock className="fp-rock"><img src="/space/fp-rock.webp" alt="" /></span>
          </div>
          <p role="status" className="sr-only">{!byHand ? "" : gone ? "You know it. The mistake leaves the list." : `The mistake comes back after ${DAYS[stage]} ${DAYS[stage] === 1 ? "day" : "days"}.`}</p>
        </div>
      </div>
    </section>
  );
}
