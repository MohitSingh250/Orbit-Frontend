import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Markdown from "../Markdown";
import { daysUntil } from "../../utils/day";
import { plural } from "../../utils/format";
import Hand from "./Hand";
import { Pile } from "./Pile";

/** The answered cards by the day on which they come back. `days` has the date of every card, or null when it is learned. */
function byDay(days) {
  const groups = new Map();
  [...days.values()].sort((a, b) => (a ? new Date(a) : Infinity) - (b ? new Date(b) : Infinity)).forEach((date) => {
    const label = date ? daysUntil(date) : "Learned";
    groups.set(label, (groups.get(label) || 0) + 1);
  });
  return [...groups];
}

/** The end of a round: how many cards were known, when they come back, and those that were forgotten. */
export default function RoundEnd({ round, forgotten, days, user }) {
  const { chapter, cards, more } = round;
  const known = cards.length - forgotten.length;
  const heading = useRef(null);
  useEffect(() => heading.current.focus({ preventScroll: true }), []);
  const hand = useMemo(() => cards.map((card, rank) => {
    const [forgot, date] = [forgotten.includes(card), days.get(card.id)];
    const foot = !user ? (forgot ? "Forgot" : "Known") : date ? daysUntil(date) : "Learned";
    return { ...card, rank, foot, state: forgot ? "due" : foot === "Learned" ? "learned" : "later" };
  }), [cards, forgotten, days, user]);
  return (
    <main className="fc fc-end animate-page">
      <Hand cards={hand} label="The cards of this round" states />
      <h1 ref={heading} tabIndex={-1}>{forgotten.length ? `You knew ${known} of ${cards.length}` : cards.length === 1 ? "You knew it" : `You knew all ${cards.length}`}</h1>
      {user ? (
        <ul className="fc-days" aria-label="When these cards come back">
          {byDay(days).map(([label, count]) => (
            <li key={label}>
              <Pile large counts={{ [label === "Learned" ? "learned" : label === "Tomorrow" ? "due" : "later"]: count }} />
              <b>{label}</b>
              <span>{plural(count, "card")}</span>
            </li>
          ))}
        </ul>
      ) : <p>Nothing was saved, because you are not signed in. With a free account, each card comes back on its day.</p>}
      <div className="fc-buttons">
        {!user && <Link to="/signup" state={{ from: "/cards" }} className="btn btn-primary">Create free account</Link>}
        {more > 0 && <Link to="/cards/today" className="btn btn-primary">Go on, {more} left <ArrowRight size={16} aria-hidden="true" /></Link>}
        {chapter && <Link to={`/syllabus/${chapter.id}`} className={`btn ${user ? "btn-primary" : "btn-secondary"}`}>Questions of this chapter</Link>}
        <Link to={chapter ? `/cards?subject=${chapter.subject.toLowerCase()}` : "/cards"} className={`btn ${user && !more && !chapter ? "btn-primary" : "btn-secondary"}`}>All cards</Link>
      </div>
      {forgotten.length > 0 && (
        <section aria-labelledby="forgotten">
          <h2 id="forgotten">{forgotten.length === 1 ? "The one you forgot" : `The ${forgotten.length} you forgot`}</h2>
          <ul className="fc-again" data-theme="light">
            {forgotten.map(({ id, front, back }) => (
              <li key={id} className="fc-paper">
                <div className="fc-big-front"><Markdown inline>{front}</Markdown></div>
                <div className="fc-again-back"><Markdown inline>{back}</Markdown></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
