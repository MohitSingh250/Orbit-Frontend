import { useContext, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import AllCards, { Pile } from "../components/Cards/Pile";
import Hand from "../components/Cards/Hand";
import useHand from "../components/Cards/useHand";
import EmptyState from "../components/EmptyState";
import Page from "../components/ui/Page";
import Skeleton from "../components/ui/Skeleton";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useMediaQuery from "../hooks/useMediaQuery";
import { cardCounts, inWords } from "../utils/cards";
import { daysUntil } from "../utils/day";
import { plural } from "../utils/format";
import { lessMotion } from "../utils/motion";
import { subjectStyle } from "../utils/subjects";
import "../components/Cards/cards.css";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const ROUND = 20; // cards in one round of today
const byRank = (chapters) => new Map(chapters.map((c, i) => [c.id, SUBJECTS.indexOf(c.subject) * 1000 + i])); // like the suits of playing cards
const sum = (chapters, name) => chapters.reduce((total, c) => total + c[name], 0);
const roundOf = (chapter) => `/cards/round?chapter=${chapter.id}`;

/** What the hand at the top shows and what is said about it: the chosen chapter, the cards of today, or what to begin with. */
function viewOf({ due, fresh, nextAt, chapters }, user, chapter) {
  if (chapter) {
    const next = chapter.due + chapter.fresh;
    return {
      cards: `/cards/chapters/${chapter.id}`, title: chapter.name, label: `Cards of ${chapter.name}`,
      text: user ? inWords(chapter) : plural(chapter.total, "card"),
      start: [`/cards/${chapter.id}`, next ? `Start ${plural(next, "card")}` : "Go through them again"],
    };
  }
  if (!user) return { cards: roundOf(chapters[0]), plain: true, title: "Try any chapter now", label: `Cards of ${chapters[0].name}`, text: "With a free account, Orbit remembers which cards you knew and brings each one back on its day." };
  const waiting = due + fresh;
  if (waiting) {
    const subjects = SUBJECTS.map((name) => [name, sum(chapters.filter((c) => c.subject === name), "due")]).filter(([, count]) => count);
    const all = !due ? (fresh === 1 ? "A new one from a chapter you have begun" : "New ones from the chapters you have begun")
      : fresh ? `${due} due, ${fresh} new` : subjects.map(([name, count]) => `${count} ${name}`).join(", ");
    return { cards: "/cards/round", title: `${plural(waiting, "card")} for today`, label: "Cards of today", text: waiting > ROUND ? `${all}\nOne round has ${ROUND} of them, the oldest first.` : all, start: ["/cards/today", "Start"] };
  }
  const begun = chapters.some((c) => c.fresh < c.total);
  const next = chapters.find((c) => c.fresh && c.fresh < c.total) || chapters.find((c) => c.fresh);
  const back = nextAt && `The next ones come back ${daysUntil(nextAt).toLowerCase()}.`;
  if (!begun) return { cards: roundOf(next), plain: true, title: `Begin with ${next.name}`, label: `Cards of ${next.name}`, text: "Read the front, say the formula, and turn the card. Each card comes back on the day you need it again.", start: [`/cards/${next.id}`, "Start"] };
  if (next) return { cards: roundOf(next), title: "Nothing more for today", label: `Cards of ${next.name}`, text: `${back ? `${back}\n` : ""}You can go on with ${next.name}.`, start: [`/cards/${next.id}`, `Start ${plural(next.fresh, "card")}`] };
  return { cards: null, title: back ? "Nothing more for today" : "You have learned every card", label: "Your cards", text: `${back ? `${back}\n` : ""}You can go through any chapter again.` };
}

function Deck({ chapter, user, picked, replace }) {
  const { id, name, total } = chapter;
  const text = user ? inWords(chapter) : plural(total, "card");
  return (
    <li className="fc-deck">
      <Link to={`/cards?chapter=${id}`} replace={replace} aria-current={picked || undefined} aria-label={`${name}. ${text}`} title={text} onClick={() => window.scrollTo({ top: 0, behavior: lessMotion() ? "auto" : "smooth" })}>
        <span className="fc-name" data-long={name.length > 32 || undefined}>{name}</span>
        <Pile counts={cardCounts(chapter)} />
        <b>{total}</b>
      </Link>
    </li>
  );
}

/** The chapters of one subject. On a phone the subject opens and closes. */
function Subject({ name, chapters, user, picked, folds, open, onOpen }) {
  const { Icon, color } = subjectStyle(name);
  const due = sum(chapters, "due");
  const head = (
    <>
      <Icon size={17} style={{ color }} aria-hidden="true" /> {name}
      <span>{due > 0 && <b>{due} due</b>} {plural(sum(chapters, "total"), "card")}</span>
    </>
  );
  return (
    <section aria-label={name}>
      <h2>{folds ? <button type="button" aria-expanded={open} onClick={onOpen}>{head}<ChevronDown size={18} aria-hidden="true" /></button> : head}</h2>
      <ul hidden={folds && !open} style={{ "--rows": Math.ceil(chapters.length / 2) }}>{chapters.map((chapter) => <Deck key={chapter.id} chapter={chapter} user={user} picked={chapter === picked} replace={Boolean(picked)} />)}</ul>
    </section>
  );
}

/** Closed cards, when there is nothing to read on them. Those of a chapter still show where they stand. */
function closedCards(chapter) {
  const states = chapter ? Object.entries(cardCounts(chapter)).reverse().flatMap(([state, count]) => Array(count).fill(state)) : Array(12).fill("later");
  return states.map((state, i) => ({ id: i, rank: i, state }));
}

const Waiting = ({ folds }) => (
  <div className="fc-table" aria-hidden="true">
    {[20, 20, 14].map((rows, i) => (
      <div key={i} className="fc-column">
        <h2><Skeleton className="h-4 w-24" /></h2>
        <ul hidden={folds && i > 0} style={{ "--rows": 7 }}>{Array.from({ length: rows }, (_, k) => <li key={k} className="fc-deck"><span><Skeleton className={`h-3.5 ${["w-32", "w-44", "w-36"][k % 3]}`} /></span></li>)}</ul>
      </div>
    ))}
  </div>
);

/** Formula cards: the cards of today in one hand, and a pile for every chapter. */
export default function Cards() {
  const { user, loading } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const [closed, setClosed] = useState(false);
  const folds = useMediaQuery("(max-width: 747px)");
  const { data: loaded, error, reload } = useLoaded("/cards");
  const data = loading ? null : loaded;

  const chapter = data?.chapters.find((c) => c.id === params.get("chapter"));
  const view = data && viewOf(data, user, chapter);
  const { cards, failed, unknown, retry } = useHand(view?.cards);
  const plain = view?.plain;
  const hand = useMemo(() => {
    if (!cards) return null;
    const rank = byRank(data.chapters);
    return cards.map((card) => ({ ...card, rank: rank.get(card.chapter.id), state: plain ? undefined : card.state }));
  }, [data, cards, plain]);

  if (error) {
    return (
      <EmptyState title="The cards did not load" text={error}>
        <button type="button" onClick={reload} className="btn btn-primary">Try again</button>
      </EmptyState>
    );
  }
  if (chapter && unknown) return <Navigate to={`/cards/${chapter.id}`} replace />; // This server cannot show the cards of a chapter yet

  const [total, learned] = data ? [sum(data.chapters, "total"), sum(data.chapters, "learned")] : [0, 0];
  const asked = SUBJECTS.find((name) => name.toLowerCase() === params.get("subject"));
  const open = !closed && (asked || chapter?.subject || SUBJECTS[0]);
  const openSubject = (name) => {
    setClosed(open === name);
    if (open !== name) setParams((old) => ({ ...Object.fromEntries(old), subject: name.toLowerCase() }), { replace: true });
  };
  const from = { from: "/cards" };
  return (
    <Page width="wide" className="!pt-7">
      <div className="fc">
        <header className="fc-title">
          <h1>Formula cards</h1>
          {learned > 0 && <p><b>{learned}</b> of {total} learned</p>}
        </header>
        <div className="fc-hero">
          <Hand key={chapter?.id || "start"} cards={hand || (view && (failed || !view.cards) ? closedCards(chapter) : null)} states={Boolean(chapter)} label={view?.label} />
          {view ? (
            <div className="fc-call" aria-live="polite">
              <h2 style={{ "--long": view.title.length }}>{view.title}</h2>
              <p>{failed ? <>The cards did not load. <button type="button" onClick={retry} className="link">Try again</button></> : view.text}</p>
              <div className="fc-buttons">
                {view.start && <Link to={view.start[0]} className="btn btn-primary">{view.start[1]} <ArrowRight size={16} aria-hidden="true" /></Link>}
                {chapter && <Link to="/cards" className="btn btn-ghost">{user ? "Back to today" : "Back"}</Link>}
                {!user && !chapter && <><Link to="/signup" state={from} className="btn btn-primary">Create free account</Link><Link to="/login" state={from} className="btn btn-secondary">Sign in</Link></>}
              </div>
            </div>
          ) : (
            <div className="fc-call" role="status">
              <span className="sr-only">Loading</span>
              <Skeleton className="h-7 w-64 mt-0.5" /><Skeleton className="h-4 w-44 mt-3" /><Skeleton className="h-11 w-28 mt-4 !rounded-[10px]" />
            </div>
          )}
        </div>
        {data ? (
          <div className="fc-table">
            {SUBJECTS.map((name) => (
              <div key={name} className="fc-column">
                <Subject name={name} chapters={data.chapters.filter((c) => c.subject === name)} user={user} picked={chapter} folds={folds} open={open === name} onOpen={() => openSubject(name)} />
                {name === SUBJECTS.at(-1) && <AllCards total={total} learned={learned} due={sum(data.chapters, "due")} fresh={sum(data.chapters, "fresh")} />}
              </div>
            ))}
          </div>
        ) : <Waiting folds={folds} />}
      </div>
    </Page>
  );
}
