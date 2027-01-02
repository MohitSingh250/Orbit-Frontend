import { memo, useEffect, useMemo, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import Markdown from "../Markdown";
import useWidth from "../../hooks/useWidth";
import { daysUntil } from "../../utils/day";
import { subjectStyle } from "../../utils/subjects";
import Fit from "./Fit";
import Known from "./Known";
import { CARD_HEIGHT, CARD_WIDTH, cardAt, handOf, mostCards, placeOf, READ_HEIGHT, READ_WIDTH } from "./places";

const SWIPE = 44; // pixels to the next card
const [DIVIDE, FOOTLESS] = [90, 66]; // On a strip of this width every word fits in one line, and on this one its foot has room
const FEET = { due: ["Due", "Due today"], new: ["New", "New"], later: ["Later", "Comes back later"], learned: ["Learned", "Learned"] };

/** Browsers never divide a word with a capital, so long ones get their places here: before a consonant between two vowels. */
const divided = (text) => text.split("$").map((part, i) => (i % 2 ? part : part.replace(/[A-Za-z]{9,}/g, (word) => word.replace(/([a-z]{3}[aeiouy])(?=[bcdfgklmnprstvz][aeiou][a-z]{2})/g, "$1\u00AD")))).join("$");

/** What stands at the foot of a card: its own text, its state, or in the hand of today how often it was known. */
function Foot({ card, whole, states }) {
  const { state, dueAt, days, foot } = card;
  if (foot) return <span className="fc-foot">{foot}</span>;
  if (states && state) return <span className="fc-foot">{!whole ? FEET[state][0] : state === "later" && dueAt ? `Comes back ${daysUntil(dueAt).toLowerCase()}` : FEET[state][1]}</span>;
  return (
    <span className="fc-foot">
      {whole && <span>{card.chapter.name}</span>}
      {state === "due" && <Known days={days} />}
      {state === "new" && <span>New</span>}
    </span>
  );
}

const Face = memo(function Face({ card, whole, states, divide }) {
  const { Icon, color } = subjectStyle(card.chapter.subject);
  return (
    <>
      <span className="fc-mark" style={{ color }}><Icon size={15} strokeWidth={2.1} aria-hidden="true" />{whole && <RotateCw size={13} aria-hidden="true" />}</span>
      {whole ? <Fit className="fc-front" from={15} to={11}>{card.front}</Fit> : <span className="fc-front"><Markdown inline>{divide ? divided(card.front) : card.front}</Markdown></span>}
      <Foot card={card} whole={whole} states={states} />
    </>
  );
});

/**
 * Cards held like a hand of playing cards. Pointing at a card raises it, and a click turns it. On a small page the hand
 * turns like a wheel under the finger. With `states` all cards are in it, in the colours of their states; without it only
 * as many as can be read well. `cards` is null while they are on their way.
 */
export default function Hand({ cards, label, states = false }) {
  const box = useRef(null);
  const press = useRef(null); // where the pointer went down, on which raised card, and whether it has moved since
  const width = useWidth(box);
  const [chosen, setChosen] = useState(null);
  const [turned, setTurned] = useState(false);
  const [open, setOpen] = useState(false); // The hand opens from one pile
  const ready = width > 0 && Boolean(cards);
  useEffect(() => {
    if (!ready) return undefined;
    const wait = setTimeout(() => setOpen(true), 60);
    return () => clearTimeout(wait);
  }, [ready]);

  // With a finger there is no way to point at something else, so a touch beside the turned card turns it back.
  useEffect(() => {
    if (!turned) return undefined;
    const onDown = (e) => e.pointerType !== "mouse" && !e.target.closest("[data-turned]") && setTurned(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [turned]);

  const most = states ? Infinity : mostCards(width);
  const shown = useMemo(() => (cards ? cards.slice(0, most).sort((a, b) => a.rank - b.rank) : Array.from({ length: 8 }, (_, id) => ({ id }))), [cards, most]);
  const count = shown.length;
  const hand = useMemo(() => handOf(count, width), [count, width]);
  const up = !open ? null : chosen !== null && chosen < count ? chosen : hand.rest;
  const [w, h] = [CARD_WIDTH * hand.size, CARD_HEIGHT * hand.size];
  const [middle, high] = [hand.above + h / 2, hand.above + h + hand.below]; // of the card in the middle, and of the whole hand

  const raise = (i) => {
    if (i === up && chosen !== null) return;
    if (i !== up) setTurned(false);
    setChosen(i);
  };
  const onPointerMove = (e) => {
    const held = e.buttons ? press.current : null;
    const moved = held && Math.abs(e.clientX - held.x) > 8;
    if (moved) held.moved = true;
    if (hand.wheel) {
      if (held?.moved) raise((((held.up + Math.round((held.x - e.clientX) / SWIPE)) % count) + count) % count);
      return;
    }
    if (e.pointerType !== "mouse" && !held?.moved) return;
    const area = box.current.getBoundingClientRect();
    const i = cardAt(hand, count, e.clientX - area.left - area.width / 2, middle + hand.radius - (e.clientY - area.top));
    // A turned card stays while the pointer is on it
    if ((i === null || turned) && e.target.closest("[data-up]")) return;
    raise(i);
  };
  const onCard = (i) => {
    const { moved, up: before } = press.current || { up };
    press.current = null;
    if (moved) return;
    if (i === up && before === up) setTurned(!turned);
    else raise(i);
  };
  const onKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const next = ((up ?? 0) + step + count) % count;
    raise(next);
    box.current.children[next].focus();
  };

  return (
    <div
      ref={box} role="group" aria-label={label} aria-busy={!cards || undefined} className="fc-hand" data-theme="light" data-open={open || undefined} data-signs={!hand.legible || undefined} data-footless={hand.strip < FOOTLESS || undefined}
      style={{ height: high, "--w": `${w}px`, "--h": `${h}px`, "--read-w": `${READ_WIDTH}px`, "--read-h": `${READ_HEIGHT}px`, "--back": w / READ_WIDTH, "--strip": `${Math.min(hand.strip, w) - 13}px` }}
      onPointerDown={(e) => { press.current = { x: e.clientX, up, moved: false }; }} onPointerMove={onPointerMove} onPointerLeave={(e) => e.pointerType === "mouse" && !hand.wheel && raise(null)}
      onKeyDown={onKeyDown} onBlur={(e) => !hand.wheel && !e.currentTarget.contains(e.relatedTarget) && raise(null)}
    >
      {width > 0 && shown.map((card, i) => {
        const { angle, hidden } = open ? placeOf(hand, count, i, up) : { angle: (i - count / 2) * 0.004 };
        const isUp = i === up;
        const isTurned = isUp && turned;
        const whole = isUp || (i === count - 1 && !hand.wheel);
        // A raised card comes a little out of the hand and stays on the page. A turned one is larger and ends just over the text below.
        const [lean, scale] = [angle * (isTurned ? 0.25 : isUp ? 0.45 : 1), isTurned ? (READ_WIDTH * hand.read) / w : isUp ? 1.2 : 1];
        const [cos, sin] = [Math.cos(lean), Math.abs(Math.sin(lean))];
        const [wide, tall] = [(scale * (w * cos + h * sin)) / 2, (scale * (h * cos + w * sin)) / 2]; // half of its sizes on the page
        const out = isTurned ? middle - (high - 6 - tall) : isUp ? 30 : 0;
        const place = width / 2 + (hand.radius + out) * Math.sin(angle);
        const x = isUp ? Math.min(width + 8 - wide, Math.max(wide - 8, place)) : place;
        const y = middle + hand.radius - (hand.radius + out) * Math.cos(angle);
        const style = { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${lean}rad) scale(${scale})`, zIndex: isUp ? 99 : i, "--i": i, "--shade": Math.min(1, Math.abs(angle) / 0.4) };
        if (!card.front) return <span key={card.id} className="fc-card" data-state={card.state} style={style}><span className="fc-inner"><span className="fc-side fc-paper fc-closed" /></span></span>;
        return (
          <button
            key={card.id} type="button" className="fc-card" data-theme={states && card.state === "new" ? "dark" : undefined} data-state={states ? card.state : undefined} data-up={isUp || undefined} data-whole={whole || undefined} data-hidden={hidden || undefined} data-turned={isTurned || undefined}
            aria-pressed={isTurned} tabIndex={i === (up ?? 0) ? 0 : -1} onFocus={(e) => e.currentTarget.matches(":focus-visible") && raise(i)} onClick={() => onCard(i)} style={style}
          >
            <span className="fc-inner">
              <span className="fc-side fc-paper" inert={isTurned}><Face card={card} whole={whole} states={states} divide={hand.strip < DIVIDE} /></span>
              {isUp && (
                <span className="fc-side fc-paper fc-back" inert={!turned}>
                  <small><Markdown inline>{card.front}</Markdown></small>
                  <Fit className="fc-formula" from={24} to={12}>{card.back}</Fit>
                  {card.note && <small><Markdown inline>{card.note}</Markdown></small>}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
