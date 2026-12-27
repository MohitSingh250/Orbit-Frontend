import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import Markdown from "../components/Markdown";
import QuestionBar from "../components/Workspace/QuestionBar";
import Bar from "../components/ui/Bar";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import { comesBack } from "../utils/cards";
import { subjectStyle } from "../utils/subjects";

const TYPING = "input, textarea, select, dialog, [role=dialog]";

/** Space turns the card. Then 1 or the left arrow says "forgot", and 2 or the right arrow "knew it". */
function useCardKeys({ turned, turn, answer, off }) {
  const latest = useRef({});
  useEffect(() => {
    latest.current = { turned, turn, answer, off };
  });
  useEffect(() => {
    const onKey = (e) => {
      const { turned, turn, answer, off } = latest.current;
      if (off || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.(TYPING) || document.querySelector("dialog[open]")) return;
      const knew = { 1: false, ArrowLeft: false, 2: true, ArrowRight: true }[e.key];
      // A button or link in focus keeps its own Space and Enter
      if (e.key === " " && !e.target.closest?.("a, button")) {
        e.preventDefault();
        turn();
      } else if (turned && knew !== undefined) {
        e.preventDefault();
        answer(knew);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

function Card({ card, again, turned, onTurn }) {
  const { chapter, front, back, note, isNew } = card;
  const sides = [useRef(null), useRef(null)];
  const side = sides[turned ? 1 : 0];
  useEffect(() => side.current.focus({ preventScroll: true }), [side]); // A screen reader reads the side that is up
  const head = (
    <span className="flex items-center gap-2 text-[13px] text-muted">
      <span aria-hidden="true" className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(chapter.subject).color }} />
      <span className="flex-1 min-w-0 truncate">{chapter.name}</span>
      {again ? "Once more" : isNew && "New"}
    </span>
  );
  // The button below does the same for the keyboard and for screen readers.
  return (
    <div className="flip animate-fade" data-turned={turned} onClick={onTurn}>
      <div className="flip-inner">
        <div ref={sides[0]} tabIndex={-1} className="flip-side card" inert={turned}>
          {head}
          <div className="flip-text text-[22px] sm:text-[26px] font-semibold leading-snug text-balance"><Markdown>{front}</Markdown></div>
        </div>
        <div ref={sides[1]} tabIndex={-1} className="flip-side flip-back card" inert={!turned}>
          {head}
          <div className="flip-text">
            <div className="text-sm text-muted"><Markdown>{front}</Markdown></div>
            <div className="mt-4 text-[19px] sm:text-[22px] leading-[1.75]"><Markdown>{back}</Markdown></div>
            {note && <div className="mt-5 text-[15px] text-muted text-pretty"><Markdown>{note}</Markdown></div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Summary({ round, forgotten, user }) {
  const { chapter, cards, more, ahead } = round;
  const known = cards.length - forgotten.length;
  const heading = useRef(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="animate-page">
      <h1 ref={heading} tabIndex={-1} className="text-[28px] sm:text-[34px] leading-tight outline-none">{forgotten.length ? `You knew ${known} of ${cards.length}` : cards.length === 1 ? "You knew it" : `You knew all ${cards.length}`}</h1>
      <p className="mt-2 text-muted text-pretty">
        {!user ? "Nothing was saved, because you are not signed in. With a free account, each card comes back on its day."
          : forgotten.length ? `${forgotten.length === 1 ? "The one below comes" : "The ones below come"} back tomorrow.`
            : ahead ? "These cards keep the days they already had." : "Each card comes back on its day."}
      </p>
      {forgotten.length > 0 && (
        <ul className="mt-6 card divide-y divide-line-soft">
          {forgotten.map(({ id, front, back }) => (
            <li key={id} className="px-4 sm:px-5 py-4">
              <div className="text-sm text-muted"><Markdown>{front}</Markdown></div>
              <div className="mt-1 overflow-x-auto overflow-y-hidden"><Markdown>{back}</Markdown></div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-7 flex flex-wrap gap-2">
        {!user && <Link to="/signup" state={{ from: "/cards" }} className="btn btn-primary min-h-[44px]">Create free account</Link>}
        {more > 0 && <Link to="/cards/today" className="btn btn-primary min-h-[44px]">Go on, {more} left <ArrowRight size={16} /></Link>}
        {chapter && <Link to={`/syllabus/${chapter.id}`} className={`btn min-h-[44px] ${user ? "btn-primary" : "btn-secondary"}`}>Questions of this chapter</Link>}
        <Link to={chapter ? `/cards?subject=${chapter.subject.toLowerCase()}` : "/cards"} className={`btn min-h-[44px] ${user && !more && !chapter ? "btn-primary" : "btn-secondary"}`}>All cards</Link>
      </div>
    </div>
  );
}

function Round({ round, user, bar }) {
  const { cards, ahead } = round;
  const [queue, setQueue] = useState(cards);
  const [forgotten, setForgotten] = useState([]);
  const [turned, setTurned] = useState(false);
  const firsts = useRef(new Map()); // Only the first answer to a card decides when it comes back
  const saved = useRef(new Set());
  const card = queue[0];
  const again = forgotten.includes(card);

  const answer = async (knew) => {
    if (!turned) return;
    const first = firsts.current.get(card.id) ?? knew;
    firsts.current.set(card.id, first);
    setTurned(false);
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), card]);
    if (!knew && !again) setForgotten([...forgotten, card]);
    if (!user || saved.current.has(card.id)) return;
    saved.current.add(card.id);
    try {
      await api.post("/cards/answers", { card: card.id, knew: first });
    } catch {
      // It is asked again at the end, and then saved
      saved.current.delete(card.id);
      setQueue((old) => (old.includes(card) ? old : [...old, card]));
      toast.error("Your last answer was not saved. The card comes once more.", { id: "card" });
    }
  };
  const turn = () => setTurned(!turned);
  useCardKeys({ turned, turn, answer, off: !card });

  if (!card) return <>{bar()}<main className="question-sheet"><Summary round={round} forgotten={forgotten} user={user} /></main></>;
  const left = new Set(queue).size;
  return (
    <div className="flex-1 flex flex-col">
      {bar(`${left} left`)}
      <main className="question-sheet !max-w-[688px] flex flex-col">
        <h1 className="sr-only">{round.chapter?.name || "Cards of today"}</h1>
        <Bar value={(cards.length - left) / cards.length} label={`${cards.length - left} of ${cards.length} cards done`} />
        {ahead && <p className="mt-4 text-sm text-muted text-pretty">None of these is due today. You can still go through them: only a forgotten card changes its day.</p>}
        <div className="mt-5 sm:mt-7"><Card key={`${card.id} ${queue.length} ${again}`} card={card} again={again} turned={turned} onTurn={turn} /></div>
        <p className="mt-4 text-center text-[13px] text-faint max-sm:hidden">{turned ? "Press 1 if you forgot it, 2 if you knew it" : "Say the answer first. Then press Space to turn the card"}</p>
      </main>
      <footer className="sticky bottom-0 z-10 bg-canvas border-t border-line">
        <div className="max-w-[688px] mx-auto grid grid-cols-2 gap-2 px-4 sm:px-6 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          {turned ? (
            <>
              <button type="button" onClick={() => answer(false)} className="btn btn-secondary min-h-[56px] flex-col !gap-0"><span className="flex items-center gap-2"><RotateCcw size={16} /> Forgot</span>{user && !again && <span className="text-xs font-normal text-muted">tomorrow</span>}</button>
              <button type="button" onClick={() => answer(true)} className="btn btn-primary min-h-[56px] flex-col !gap-0"><span className="flex items-center gap-2"><Check size={17} strokeWidth={3} /> Knew it</span>{user && !again && !ahead && <span className="text-xs font-normal">{comesBack(card.days)}</span>}</button>
            </>
          ) : <button type="button" onClick={turn} className="btn btn-primary min-h-[56px] col-span-2">Turn the card</button>}
        </div>
      </footer>
    </div>
  );
}

function CardRound() {
  const { chapter } = useParams();
  const { user, loading } = useContext(AuthContext);
  const today = chapter === "today";
  const { data, error } = useLoaded(today ? "/cards/round" : `/cards/round?chapter=${encodeURIComponent(chapter)}`);
  const subject = data?.chapter?.subject;
  const back = { to: subject ? `/cards?subject=${subject.toLowerCase()}` : "/cards", label: "Cards" };
  const place = data && (data.chapter?.name || "Today");
  const bar = (left) => <QuestionBar back={back} place={place}>{left && <span className="px-2 text-sm text-muted tabular-nums">{left}</span>}</QuestionBar>;
  const all = <Link to="/cards" className="btn btn-primary">All cards</Link>;

  if (error) return <>{bar()}<EmptyState title="These cards did not open" text={error}>{all}</EmptyState></>;
  if (!data || loading) return <>{bar()}<main role="status" aria-label="Loading" className="question-sheet !max-w-[688px]"><div className="skeleton h-1.5" /><div className="skeleton mt-7 h-[340px] !rounded-card" /></main></>;
  if (!data.cards.length) return <>{bar()}<EmptyState title={user ? "Nothing more for today" : "Your cards of today"} text={user ? "Begin another chapter, or come back tomorrow." : "Sign in to see which cards are due, or try the cards of any chapter."}>{all}</EmptyState></>;
  return <Round round={data} user={user} bar={bar} />;
}

/** Every visit starts a new round, also from the link at the end of the last one. */
export default function CardRoundPage() {
  const { key } = useLocation();
  return <CardRound key={key} />;
}
