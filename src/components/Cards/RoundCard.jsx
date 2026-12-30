import { useEffect, useLayoutEffect, useRef } from "react";
import { RotateCw } from "lucide-react";
import Markdown from "../Markdown";
import { lessMotion } from "../../utils/motion";
import { subjectStyle } from "../../utils/subjects";
import Fit from "./Fit";
import Known from "./Known";

const FLY = { duration: 420, easing: "cubic-bezier(0.4, 0, 0.5, 1)", fill: "forwards" };

function Head({ card, again }) {
  const { Icon, color } = subjectStyle(card.chapter.subject);
  return (
    <span className="fc-big-head">
      <Icon size={18} strokeWidth={2.1} style={{ color }} aria-hidden="true" />
      <span>{card.chapter.name}</span>
      {again ? <b>Once more</b> : card.isNew ? <b>New</b> : <Known days={card.days} />}
    </span>
  );
}

function Back({ card, again }) {
  return (
    <>
      <Head card={card} again={again} />
      <div className="fc-big-front"><Markdown inline>{card.front}</Markdown></div>
      <Fit className="fc-formula" from={34} to={15}>{card.back}</Fit>
      {card.note && <div className="fc-big-note"><Markdown inline>{card.note}</Markdown></div>}
    </>
  );
}

/** The card on top of the pile. A click anywhere on it turns it, and turns it back. */
export default function RoundCard({ card, again, turned, onTurn }) {
  const front = useRef(null);
  const back = useRef(null);
  // A screen reader reads the side that is up. The button below does the same as the click.
  useEffect(() => (turned ? back : front).current.focus({ preventScroll: true }), [turned]);
  return (
    <div className="fc-big" data-theme="light" data-turned={turned || undefined} onClick={onTurn}>
      <div className="fc-inner">
        <div ref={front} tabIndex={-1} className="fc-big-side fc-paper" inert={turned}>
          <Head card={card} again={again} />
          <Fit className="fc-big-ask" from={28} to={16}>{card.front}</Fit>
          <p className="fc-big-hint"><RotateCw size={14} aria-hidden="true" /> Say the answer first, then turn the card</p>
        </div>
        <div ref={back} tabIndex={-1} className="fc-big-side fc-big-back fc-paper" inert={!turned}><Back card={card} again={again} /></div>
      </div>
    </div>
  );
}

/** An answered card on its way to the pile `goal`. */
export function Leaving({ card, again, goal, onEnd }) {
  const box = useRef(null);
  const end = useRef(onEnd);
  useLayoutEffect(() => {
    const el = box.current;
    if (lessMotion() || !goal.current) return end.current();
    const [from, to] = [el.getBoundingClientRect(), goal.current.getBoundingClientRect()];
    const [dx, dy] = [to.x + to.width / 2 - from.x - from.width / 2, to.y + to.height / 2 - from.y - from.height / 2];
    const way = el.animate([
      { transform: "none", opacity: 1 },
      { opacity: 1, offset: 0.75 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${dx > 0 ? 10 : -10}deg) scale(${to.width / from.width}, ${(to.width / from.width) * 0.35})`, opacity: 0 },
    ], FLY);
    way.onfinish = () => end.current();
    return () => way.cancel();
  }, [goal]);
  return (
    <div ref={box} className="fc-big fc-leaving" data-theme="light" aria-hidden="true" inert>
      <div className="fc-big-side fc-paper"><Back card={card} again={again} /></div>
    </div>
  );
}
