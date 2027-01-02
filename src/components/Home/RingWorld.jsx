import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { CHAPTERS, chapterLink, weight } from "./chapters";
import Globe from "./Globe";
import { SLOPE } from "./ring";
import { Stage, Title } from "./WorldParts";
import "./worlds.css";

const LEAN = SLOPE * 0.7;
const PULL = 58; // pixels of a swipe from one chapter to the next
const FLICK = 4; // Not more chapters than this when the finger lets go
const TOUCH = 30; // A touch so near to a moon is meant for it
const START = 3; // The ring comes in from so many chapters before the first one

/**
 * A subject in a narrow window: its chapters are moons on a ring, which turns under the finger. The one in front is open, and is marked in
 * the colour `tone`. `groups` are the parts of the subject, if it has some: { id of the chapter: word }.
 */
export default function RingWorld({ name, first, tone, groups, info, count }) {
  const box = useRef(null);
  const ring = useRef(null);
  const width = useWidth(box);
  const chapters = CHAPTERS[name];
  const n = chapters.length;
  const [at, setAt] = useState(() => chapters.findIndex((c) => c.id === first));
  const turn = useRef({ now: at - START, goal: at, hand: null, moved: false }).current; // In chapters, and it goes on after the last one
  const chapterAt = (k) => chapters[(((at + k) % n) + n) % n];
  const open = chapterAt(0);

  const reach = Math.min(300, width / 2 - 22);
  const [r, rise] = [reach * 0.475, reach * 0.31];
  const placeOf = (i) => {
    const a = Math.PI / 2 - ((i - turn.now) * 2 * Math.PI) / n;
    const [x, y] = [reach * Math.cos(a), rise * Math.sin(a)];
    return { x: x * Math.cos(LEAN) - y * Math.sin(LEAN), y: x * Math.sin(LEAN) + y * Math.cos(LEAN), near: (Math.sin(a) + 1) / 2 };
  };

  useFrame(box, ({ passed, still }) => {
    if (!ring.current) return;
    turn.now += (turn.goal - turn.now) * (still ? 1 : Math.min(1, passed * (turn.hand ? 20 : 6)));
    ring.current.querySelectorAll("[data-moon]").forEach((moon, i) => {
      const { x, y, near } = placeOf(i);
      moon.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((i * 53) % 44) - 22}deg) scale(${(0.5 + 0.75 * near ** 2).toFixed(3)})`;
      moon.style.zIndex = near > 0.5 ? 3 : 0;
      moon.style.filter = `brightness(${(0.4 + 0.6 * near).toFixed(2)})`;
    });
  });

  const go = (goal) => {
    turn.goal = goal;
    setAt(((Math.round(goal) % n) + n) % n);
  };
  const step = (by) => go(Math.round(turn.goal) + by);
  const letGo = () => {
    if (turn.hand && turn.moved) go(Math.round(turn.goal + Math.max(-FLICK, Math.min(FLICK, turn.hand.speed * 0.15))));
    turn.hand = null;
  };
  const hand = {
    onPointerDown: (e) => {
      turn.moved = false;
      if (e.button === 0) turn.hand = { x: e.clientX, from: turn.goal, last: e.clientX, time: e.timeStamp, speed: 0 };
    },
    onPointerMove: (e) => {
      const { hand: held } = turn;
      if (!held) return;
      if (!turn.moved && Math.abs(e.clientX - held.x) < 7) return;
      if (!turn.moved) e.currentTarget.setPointerCapture(e.pointerId);
      turn.moved = true;
      held.speed = ((held.last - e.clientX) / PULL / Math.max(1, e.timeStamp - held.time)) * 1000; // In chapters a second
      [held.last, held.time] = [e.clientX, e.timeStamp];
      go(held.from - (e.clientX - held.x) / PULL);
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
    onClickCapture: (e) => {
      if (turn.moved) {
        e.preventDefault(); // The end of a swipe is not a click
        e.stopPropagation();
      }
      turn.moved = false;
    },
  };
  /** A touch on a moon brings it to the front. */
  const onRing = (e) => {
    const area = ring.current.getBoundingClientRect();
    const near = chapters
      .map((_, i) => {
        const { x, y, near: front } = placeOf(i);
        const covered = front < 0.5 && Math.hypot(x, y) < r;
        return { i, away: covered ? Infinity : Math.hypot(e.clientX - area.left - x, e.clientY - area.top - y) };
      })
      .sort((a, b) => a.away - b.away)[0];
    if (near.away > TOUCH) return;
    const way = (((near.i - at) % n) + n) % n;
    step(way > n / 2 ? way - n : way);
  };

  return (
    <section aria-labelledby={name.toLowerCase()} className="fp-world fp-narrow" style={{ "--tone": tone }}>
      <div className="px-4 sm:px-6">
        <Title name={name} count={count} chapters={chapters} />
        <div className="fp-wheel" {...hand}>
          <div ref={box} style={{ height: 2 * r + 26 }} onClick={onRing}>
            {width > 0 && (
              <div ref={ring} aria-hidden="true" className="fp-wheel-ring" style={{ top: r + 8 }}>
                <svg viewBox="-320 -160 640 320" width="640" height="320" fill="none"><path d={`M${-reach} 0A${reach} ${rise} 0 0 1 ${reach} 0`} transform={`rotate(${(LEAN * 180) / Math.PI})`} /></svg>
                <Globe name={name.toLowerCase()} x={0} y={0} r={r} turns />
                <svg viewBox="-320 -160 640 320" width="640" height="320" fill="none" data-front><path d={`M${-reach} 0A${reach} ${rise} 0 0 0 ${reach} 0`} transform={`rotate(${(LEAN * 180) / Math.PI})`} /></svg>
                {chapters.map((c) => <img key={c.id} data-moon src="/space/fp-moon.webp" alt="" draggable="false" data-on={c === open || undefined} />)}
              </div>
            )}
          </div>
          <div role="group" aria-label={`Chapters of ${name}`} className="fp-wheel-names">
            <button type="button" onClick={() => step(-1)}>{chapterAt(-1).name}</button>
            <p aria-live="polite">{open.name}</p>
            <button type="button" onClick={() => step(1)}>{chapterAt(1).name}</button>
          </div>
          <p className="fp-wheel-weight">{[groups?.[open.id], weight(info[open.id])].filter(Boolean).join(". ")}</p>
        </div>
        <Stage chapter={open} />
        <Link to={chapterLink(open.id)} className="btn btn-secondary fp-wheel-open">Open {open.name} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
