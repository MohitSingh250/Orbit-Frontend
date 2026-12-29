import { useCallback, useEffect, useRef } from "react";
import { artOf, FRONT, VIEWS } from "../../utils/store";
import { lessMotion } from "../../utils/motion";

const clamp = (view) => Math.min(VIEWS - 1, Math.max(0, view));

/**
 * An item on its colour that can be seen from 21 sides. The item follows the mouse; with `drag` it is turned by hand
 * or with the arrow keys. The sheet with all sides is loaded when it is needed for the first time.
 * `art` holds other pictures than those of the store: { still, turn }.
 */
export default function TurnPicture({ item, art, drag = false, className = "", children }) {
  const { still, turn, tone } = art || artOf(item);
  const box = useRef(null);
  const sheet = useRef(null);
  const move = useRef({ now: FRONT, to: FRONT, frame: 0, ready: false, from: null }).current;

  const draw = useCallback(() => {
    move.frame = 0;
    if (!sheet.current) return;
    const gap = move.to - move.now;
    move.now = Math.abs(gap) < 0.4 || lessMotion() ? move.to : move.now + gap * 0.2;
    const view = Math.round(move.now);
    sheet.current.style.backgroundPosition = `${((view % 7) / 6) * 100}% ${Math.floor(view / 7) * 50}%`;
    box.current.dataset.turned = move.ready && view !== FRONT;
    if (drag) {
      box.current.setAttribute("aria-valuenow", view + 1);
    }
    if (move.now !== move.to) move.frame = requestAnimationFrame(draw);
  }, [move, drag]);

  const turnTo = useCallback((view) => {
    move.to = clamp(view);
    if (!move.frame) move.frame = requestAnimationFrame(draw);
  }, [move, draw]);

  const load = useCallback(() => {
    if (!turn || move.asked) return;
    move.asked = true;
    const image = new Image();
    image.onload = () => {
      if (!sheet.current) return;
      sheet.current.style.backgroundImage = `url(${turn})`;
      move.ready = true;
      draw();
      // A short look to both sides shows that the item can be turned
      if (drag && !lessMotion()) [[80, 15], [520, 5], [1050, FRONT]].forEach(([wait, view]) => setTimeout(() => move.from === null && !move.touched && turnTo(view), wait));
    };
    image.src = turn;
  }, [turn, move, draw, drag, turnTo]);

  useEffect(() => {
    if (drag) load();
    return () => cancelAnimationFrame(move.frame);
  }, [drag, load, move]);

  const width = () => box.current.getBoundingClientRect();
  const hover = {
    onPointerEnter: (e) => e.pointerType === "mouse" && load(),
    onPointerMove: (e) => {
      if (e.pointerType !== "mouse") return;
      const { left, width: w } = width();
      turnTo(((e.clientX - left) / w) * (VIEWS - 1));
    },
    onPointerLeave: () => turnTo(FRONT),
  };
  const release = () => { move.from = null; };
  const hand = {
    role: "slider", tabIndex: 0, "aria-label": `Turn ${item.name}`, "aria-valuemin": 1, "aria-valuemax": VIEWS, "aria-valuenow": FRONT + 1,
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      move.touched = true;
      move.from = [e.clientX, move.to];
    },
    onPointerMove: (e) => move.from && turnTo(move.from[1] + ((e.clientX - move.from[0]) / width().width) * (VIEWS + 4)),
    onPointerUp: release, onPointerCancel: release,
    onKeyDown: (e) => {
      const step = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, Home: -VIEWS, End: VIEWS }[e.key];
      if (!step) return;
      e.preventDefault();
      move.touched = true;
      turnTo(move.to + step);
    },
  };

  return (
    <span ref={box} data-tone={tone} {...(drag ? hand : hover)} className={`turn-picture ${drag ? "turn-by-hand" : ""} ${className}`}>
      <img src={still} alt="" loading={drag ? "eager" : "lazy"} draggable="false" />
      <span ref={sheet} className="turn-sheet" />
      {children}
    </span>
  );
}
