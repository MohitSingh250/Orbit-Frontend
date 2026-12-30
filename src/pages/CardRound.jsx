import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, RotateCcw } from "lucide-react";
import api from "../api";
import { Pile } from "../components/Cards/Pile";
import RoundCard, { Leaving } from "../components/Cards/RoundCard";
import RoundEnd from "../components/Cards/RoundEnd";
import EmptyState from "../components/EmptyState";
import QuestionBar from "../components/Workspace/QuestionBar";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useTitle from "../hooks/useTitle";
import { comesBack } from "../utils/cards";
import "../components/Cards/cards.css";

const TYPING = "input, textarea, select, dialog, [role=dialog]";
const MOST_UNDER = 19; // cards that are drawn under the first one
const DOUBLE = 250; // milliseconds in which a second click belongs to the first one
const inDays = (days) => new Date(Date.now() + days * 864e5).toISOString();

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

/** The pile: one card, and the lower edges of those under it. */
const Stack = ({ under, children }) => (
  <div className="fc-stack" style={{ "--under": under }}>
    {Array.from({ length: under }, (_, i) => <i key={i} aria-hidden="true" style={{ "--k": i + 1, "--off": ((i * 7) % 3) - 1 }} />)}
    {children}
  </div>
);

function Round({ round, user, bar }) {
  const { cards, ahead } = round;
  const [queue, setQueue] = useState(cards);
  const [forgotten, setForgotten] = useState([]);
  const [turned, setTurned] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [days, setDays] = useState(() => new Map()); // of every answered card, when it comes back
  const firsts = useRef(new Map()); // Only the first answer to a card decides when it comes back
  const saved = useRef(new Set());
  const [known, later] = [useRef(null), useRef(null)]; // the two piles beside the card
  const moved = useRef(0);
  const card = queue[0];
  const again = forgotten.includes(card);

  // The buttons change under the pointer, so a double click on "Turn the card" would also be an answer
  const isDouble = () => {
    if (Date.now() - moved.current < DOUBLE) return true;
    moved.current = Date.now();
    return false;
  };
  const answer = async (knew) => {
    if (!turned || isDouble()) return;
    const first = firsts.current.get(card.id) ?? knew;
    firsts.current.set(card.id, first);
    setTurned(false);
    setLeaving({ card, again, knew, key: Date.now() });
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), card]);
    if (!knew && !again) setForgotten([...forgotten, card]);
    if (!user || saved.current.has(card.id)) return;
    saved.current.add(card.id);
    const comes = (date) => setDays((old) => new Map(old).set(card.id, date));
    comes(first ? card.days && inDays(card.days) : inDays(1)); // The answer of the server says it exactly
    try {
      const { data } = await api.post("/cards/answers", { card: card.id, knew: first });
      comes(data.dueAt);
    } catch {
      // It is asked again at the end, and then saved
      saved.current.delete(card.id);
      setQueue((old) => (old.includes(card) ? old : [...old, card]));
      toast.error("Your last answer was not saved. The card comes once more.", { id: "card" });
    }
  };
  const turn = () => {
    if (!isDouble()) setTurned(!turned);
  };
  useCardKeys({ turned, turn, answer, off: !card });

  if (!card) return <>{bar()}<RoundEnd round={round} forgotten={forgotten} days={days} user={user} /></>;
  const left = new Set(queue).size;
  const waiting = again ? 0 : queue.filter((c) => forgotten.includes(c)).length; // Forgotten cards wait until all others were asked
  const done = cards.length - left;
  const under = Math.min(MOST_UNDER, left - waiting - 1);
  return (
    <div className="flex-1 flex flex-col">
      {bar(`${left} left`)}
      <main className="fc fc-round">
        <h1 className="sr-only">{round.chapter?.name || "Cards of today"}</h1>
        {ahead && <p className="fc-note">None of these is due today. You can still go through them: only a forgotten card changes its day.</p>}
        <div className="fc-desk">
          <div className="fc-beside" data-empty={!waiting || undefined}><span ref={later}><Pile large counts={{ due: waiting }} /></span><p><b>{waiting}</b> once more</p></div>
          <Stack under={under}>
            <RoundCard key={`${card.id} ${queue.length} ${again}`} card={card} again={again} turned={turned} onTurn={turn} />
            {leaving && <Leaving key={leaving.key} card={leaving.card} again={leaving.again} goal={leaving.knew ? known : later} onEnd={() => setLeaving(null)} />}
          </Stack>
          <div className="fc-beside" data-empty={!done || undefined}><span ref={known}><Pile large counts={{ later: done }} /></span><p><b>{done}</b> known</p></div>
        </div>
      </main>
      <footer className="sticky bottom-0 z-10 bg-canvas border-t border-line">
        <div className="max-w-[688px] mx-auto grid grid-cols-2 gap-2 px-4 sm:px-6 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
          {turned ? (
            <>
              <button type="button" onClick={() => answer(false)} className="btn btn-secondary min-h-[56px] flex-col !gap-0"><span className="flex items-center gap-2"><RotateCcw size={16} aria-hidden="true" /> I forgot</span>{user && !again && <span className="text-xs font-normal text-muted">tomorrow</span>}</button>
              <button type="button" onClick={() => answer(true)} className="btn btn-primary min-h-[56px] flex-col !gap-0"><span className="flex items-center gap-2"><Check size={17} strokeWidth={3} aria-hidden="true" /> I knew it</span>{user && !again && !ahead && <span className="text-xs font-normal">{comesBack(card.days)}</span>}</button>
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
  const { data, error, reload } = useLoaded(today ? "/cards/round" : `/cards/round?chapter=${encodeURIComponent(chapter)}`);
  const subject = data?.chapter?.subject;
  const back = { to: subject ? `/cards?subject=${subject.toLowerCase()}` : "/cards", label: "Cards" };
  const place = data && (data.chapter?.name || "Today");
  useTitle(data && `${data.chapter?.name || "Today"}, formula cards`);
  const bar = (left) => <QuestionBar back={back} place={place}>{left && <span className="px-2 text-sm text-muted tabular-nums">{left}</span>}</QuestionBar>;
  const all = (look) => <Link to="/cards" className={`btn ${look}`}>All cards</Link>;

  if (error) return <>{bar()}<EmptyState title="These cards did not open" text={error}><button type="button" onClick={reload} className="btn btn-primary">Try again</button>{all("btn-secondary")}</EmptyState></>;
  if (!data || loading) {
    return (
      <>
        {bar()}
        <main role="status" aria-label="Loading" className="fc fc-round">
          <div className="fc-desk"><div className="fc-beside" /><Stack under={9}><div className="fc-big"><div className="fc-big-side fc-paper" /></div></Stack><div className="fc-beside" /></div>
        </main>
      </>
    );
  }
  if (!data.cards.length) return <>{bar()}<EmptyState title={user ? "Nothing more for today" : "Your cards of today"} text={user ? "Begin another chapter, or come back tomorrow." : "Sign in to see which cards are due, or try the cards of any chapter."}>{all("btn-primary")}</EmptyState></>;
  return <Round round={data} user={user} bar={bar} />;
}

/** Every visit starts a new round, also from the link at the end of the last one. */
export default function CardRoundPage() {
  const { key } = useLocation();
  return <CardRound key={key} />;
}
