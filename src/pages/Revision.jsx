import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import ComingUp from "../components/Revision/ComingUp";
import FirstTime from "../components/Revision/FirstTime";
import { comeBack, lastVisit, rememberVisit } from "../components/Revision/memory";
import Pile, { Cleared } from "../components/Revision/Pile";
import RoundPath from "../components/Revision/RoundPath";
import { bySubject, comesBack, daysLeft, idOf, mostStrips, nextStrips, onDay, pileHeight, ROUND_DAYS, smallPlanet, STRIP, subjectOf } from "../components/Revision/rows";
import Unsolved from "../components/Revision/Unsolved";
import EmptyState from "../components/EmptyState";
import Count from "../components/ui/Count";
import Page from "../components/ui/Page";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import useMediaQuery from "../hooks/useMediaQuery";
import useStartPractice from "../hooks/useStartPractice";
import { plural } from "../utils/format";
import { lessMotion } from "../utils/motion";
import { subjectName } from "../utils/subjects";
import "../components/Revision/revision.css";

const AWAY_MS = 5000;
const [READ_MS, NEXT_MS, FLY_MS] = [1100, 450, 750]; // what the first answered card says, the pause before each other one, and the way to its day
const FLIGHTS = 4; // more answered cards than that go to their days at once

const Head = ({ children, text }) => (
  <header className="rv-head">
    <div>
      <h1 className="text-[26px] md:text-[32px] leading-[1.15]">Revision</h1>
      {text || <p>A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, often with new numbers. Answer it correctly each time and it leaves the list.</p>}
    </div>
    {children}
  </header>
);

/** The formula cards of today: a second, smaller pile. New ones are shown when none is due. */
function FormulaCards({ cards, alone }) {
  const kind = cards.due > 0 ? "due" : "fresh";
  const waiting = (cards.chapters || []).filter((chapter) => chapter[kind] > 0).sort((a, b) => b[kind] - a[kind]);
  const count = cards[kind];
  return (
    <Link to="/cards/today" className="rv-cards">
      <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
      <span className="rv-cards-front">
        <b>{count}</b>
        {kind === "due" ? <span>{count === 1 ? "formula card is" : "formula cards are"} due{!alone && " too"}</span> : <span>new {count === 1 ? "formula card" : "formula cards"} for today</span>}
        <ArrowRight size={16} aria-hidden="true" />
        <span className="rv-cards-chapters" aria-hidden="true">{waiting.map((chapter) => <span key={chapter.id}><s style={{ backgroundImage: `url(${smallPlanet(chapter.subject)})` }} />{chapter.name}</span>)}</span>
      </span>
    </Link>
  );
}

/** The card gets smaller on its way over the page, until it is the planet on its new day. */
function fly(card, goal) {
  const [from, to] = [card.getBoundingClientRect(), goal.getBoundingClientRect()];
  const dx = to.x + to.width / 2 - from.x - from.width / 2;
  const dy = to.y + to.height / 2 - from.y - from.height / 2;
  const lift = Math.min(110, 40 + Math.abs(dx) * 0.15);
  const frames = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return { transform: `translate(${dx * t}px, ${dy * t - lift * 4 * t * (1 - t)}px) scale(${1 - 0.96 * (1 - (1 - t) ** 2)})`, opacity: t < 0.8 ? 1 : 1 - (t - 0.8) * 4 };
  });
  return card.animate(frames, { duration: FLY_MS, easing: "cubic-bezier(0.5, 0, 0.4, 1)", fill: "forwards" });
}

/** The problems of the next day that has any. */
function soonest(upcoming) {
  const days = upcoming.map(daysLeft);
  const first = Math.min(...days);
  return upcoming.filter((_, i) => days[i] === first);
}

/** What the page starts with: the order of the pile, and the cards that were answered since the last visit. */
function begin(data, userId) {
  const { order, answered: all } = comeBack(data, lastVisit(userId));
  const answered = lessMotion() ? [] : all.slice(-FLIGHTS);
  return {
    data,
    order: [...answered.map((a) => idOf(a.row)), ...order],
    answered,
    landed: all.slice(0, all.length - answered.length).map((a) => idOf(a.row)),
    cards: data.due.length + answered.length,
  };
}

function Board({ data, cards, userId, most }) {
  const { due, upcoming, mistakes } = data;
  const main = useRef(null);
  const [state, setState] = useState(() => begin(data, userId));
  const [round, setRound] = useState(null);
  const [subject, setSubject] = useState("");
  const { start, starting } = useStartPractice();
  if (state.data !== data) setState(begin(data, userId));
  const { order, answered, landed } = state;

  useEffect(() => rememberVisit(userId, due, order), [userId, due, order]);

  const land = useCallback((count) => setState((old) => {
    const ids = old.answered.slice(0, count).map((a) => idOf(a.row));
    return { ...old, answered: old.answered.slice(count), landed: [...old.landed, ...ids], order: old.order.filter((id) => !ids.includes(id)) };
  }), []);
  const flown = useRef(0);
  useEffect(() => {
    if (!answered.length) return undefined;
    let flight;
    const timer = setTimeout(() => {
      flown.current++;
      const { row, next } = answered[0];
      const card = main.current.querySelector(`[data-id="${idOf(row)}"].rv-card`);
      const goal = main.current.querySelector(next ? `[data-goal="${idOf(row)}"]` : "[data-goal=off]") || main.current.querySelector("[data-goal=later]");
      if (!card || !goal) return land(1);
      flight = fly(card, goal);
      flight.onfinish = () => land(1);
      return undefined;
    }, flown.current ? NEXT_MS : READ_MS);
    return () => {
      clearTimeout(timer);
      flight?.cancel();
    };
  }, [answered, land]);

  const everything = [...answered.map((a) => a.row), ...due];
  const coming = answered.filter((a) => a.next).map((a) => idOf(a.row));
  const pick = (change) => {
    land(answered.length);
    setSubject("");
    setRound(null);
    change();
  };
  const pickRound = (next) => pick(() => setRound(next));
  const allRounds = () => {
    main.current.querySelector(".rv-rounds [aria-pressed=true]")?.focus(); // The button that was used goes away.
    pickRound(null);
  };
  const inRound = (rows) => (round === null ? rows : rows.filter((row) => row.stage === round));
  const [dueNow, later] = [inRound(everything), inRound(upcoming)];
  const byId = new Map(dueNow.filter((row) => !subject || subjectOf(row) === subject).map((row) => [idOf(row), row]));
  const pile = order.filter((id) => byId.has(id)).map((id) => byId.get(id));
  const then = soonest(upcoming);
  // The page has the same height before and after the cards fly away, also when that was the last one.
  const height = pileHeight(due.length ? state.cards : Math.max(state.cards, 1 + nextStrips(then.length, most)), most);
  const subjects = bySubject(everything.length ? everything : then).filter(([name]) => name !== "Unknown");
  const next = soonest(later);
  const reorder = (change) => setState((old) => ({ ...old, order: change(old.order) }));

  return (
    <div ref={main}>
      <Head
        text={round !== null && (
          <p className="animate-fade"><b>Round {round + 1}</b>, after {plural(ROUND_DAYS[round], "day")}: {plural(dueNow.length, "problem")} due now, {later.length} coming up.
            <button type="button" onClick={allRounds}><X size={14} aria-hidden="true" /> Show all rounds</button>
          </p>
        )}
      >
        <RoundPath rows={[...everything, ...upcoming.filter((row) => !coming.includes(idOf(row)))]} round={round} onPick={pickRound} />
      </Head>
      <div className="rv-main" style={{ "--h": `${height}px` }}>
        <aside className="rv-left" aria-label="Today">
          <p className="rv-today"><b><Count value={everything.length} /></b> left for today</p>
          {!everything.length && subjects.length > 0 && <p className="rv-then">Then {onDay(daysLeft(then[0]), "short")}</p>}
          {subjects.length > 0 && (
            <ul>
              {subjects.map(([name, rows]) => (
                <li key={name}>
                  <button type="button" disabled={!everything.length || subjects.length === 1} aria-pressed={subject === name} onClick={() => pick(() => setSubject(subject === name ? "" : name))}>
                    <img src={smallPlanet(name)} alt="" width="20" height="20" /><span>{subjectName(name)}</span><i aria-hidden="true" /><b>{rows.length}</b>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {(cards?.due > 0 || cards?.fresh > 0) && <FormulaCards cards={cards} alone={!everything.length} />}
        </aside>
        {pile.length > 0 ? <Pile key={`${round} ${subject}`} rows={pile} height={height} most={most} answered={answered} onOrder={reorder} /> : (
          <Cleared
            next={next} height={height} most={most}
            title={round !== null ? "None of this round today" : next.length ? "Nothing left for today" : "Nothing is planned"}
            text={next.length ? comesBack(next) : "Get a problem wrong, and it comes back here the next day."}
          >
            {round !== null ? <button type="button" className="btn btn-secondary" onClick={allRounds}>Show all rounds</button>
              : mistakes.length > 0 ? <button type="button" className="btn btn-primary" disabled={starting} onClick={() => start({ source: "mistakes" })}>Practise unsolved ones <ArrowRight size={16} /></button>
                : <Link to="/problems" className="btn btn-primary">Solve a problem <ArrowRight size={16} /></Link>}
          </Cleared>
        )}
        <ComingUp rows={later} height={height} coming={coming} landed={landed} front={round === null ? pile[0] : null} note={round === null ? "No revision is planned yet." : "None of this round is planned."} />
      </div>
      <Unsolved rows={mistakes} />
      <p role="status" className="sr-only">{landed.map((id) => upcoming.find((row) => idOf(row) === id)).filter(Boolean).map((row) => `${row.problem.title} comes back ${onDay(daysLeft(row))}.`).join(" ")}</p>
    </div>
  );
}

/** The page in grey, as high as it was the last time. */
function Waiting({ userId, most }) {
  const [cards] = useState(() => lastVisit(userId)?.due.length ?? 5);
  const [height, strips] = [pileHeight(cards, most), Math.min(3, most)];
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <Head><RoundPath round={null} /></Head>
      <div className="rv-main" style={{ "--h": `${height}px` }} aria-hidden="true">
        <div className="rv-left rv-wait-left"><p className="skeleton" /><p className="skeleton" /><p className="skeleton" /><p className="skeleton" /><p className="rv-wait-cards" /></div>
        <div className="rv-pile rv-wait">{[3, 2, 1, 0].map((k) => k <= strips && <span key={k} className="rv-card" style={{ "--k": k, "--strip": `${STRIP}px`, "--front": `${height - strips * STRIP}px` }} />)}</div>
        <div className="rv-coming rv-wait-days" style={{ height }}>{Array.from({ length: 17 }, (_, i) => <span key={i} className="skeleton" />)}</div>
      </div>
    </div>
  );
}

export default function Revision() {
  const { user } = useContext(AuthContext);
  const { data, error, reload } = useLoaded("/users/me/reviews");
  const { data: cards } = useLoaded("/cards");
  const most = mostStrips(useMediaQuery("(max-width: 639px)"));

  // A problem may have been solved in another tab.
  useEffect(() => {
    let since = Date.now();
    const look = () => {
      if (document.hidden) since = Date.now();
      else if (Date.now() - since > AWAY_MS) reload();
    };
    document.addEventListener("visibilitychange", look);
    return () => document.removeEventListener("visibilitychange", look);
  }, [reload]);

  if (error) {
    return (
      <EmptyState title="Revision unavailable" text={error}>
        <button type="button" onClick={reload} className="btn btn-secondary">Try again</button>
      </EmptyState>
    );
  }
  const first = data && !data.due.length && !data.upcoming.length && !data.mistakes.length;
  return (
    <Page width="wide">
      <div className="rv">
        {!data ? <Waiting userId={user._id} most={most} /> : first ? <><Head /><FirstTime /></> : <Board data={data} cards={cards} userId={user._id} most={most} />}
      </div>
    </Page>
  );
}
