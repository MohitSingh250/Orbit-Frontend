import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { lessMotion } from "../../utils/motion";

const PEEK = 0.16; // how far a page is lifted while the pointer is on its edge

/**
 * Turns the pages. A place is where one can be in the book; `place` is the open one, `pageOf(place)` its page and
 * `placeOf(page)` the first place of a page. `onArrive(place)` is called when the page has landed.
 * `moving` is the page in the air: { from, to, place }. `draw` is for the Leaf, `edge(way)` and `swipe` are for the hands.
 */
export default function useTurn({ pages, single, place, pageOf, placeOf, onArrive }) {
  const [turn, setTurn] = useState(null);
  const at = useRef(0); // how far the page is turned, from 0 (lies on the right) to 1 (lies on the left)
  const draw = useRef(null);
  const frame = useRef(0);
  const next = useRef(null); // the place that was asked for while a page was in the air
  const grip = useRef(null);

  const first = single ? -1 : 0;
  const last = pages ? pages.length - 1 : first;
  const page = pages ? pageOf(place) : first;
  // New pages (another width, a deleted note) end a turn at once.
  const moving = turn && turn.pages === pages && turn.single === single ? turn : null;
  const onward = moving && moving.to > moving.from;

  const put = useCallback((p) => {
    at.current = Math.min(1, Math.max(0, p));
    draw.current?.(at.current);
  }, []);
  const run = useCallback((to, time, done) => {
    cancelAnimationFrame(frame.current);
    const from = at.current;
    let start;
    const step = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / time);
      put(from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
      if (t < 1) frame.current = requestAnimationFrame(step);
      else done?.();
    };
    frame.current = requestAnimationFrame(step);
  }, [put]);
  /** Lets the page fall: to the other side, or back to where it was. */
  const land = useCallback((go, time) => {
    run(go === turn.to > turn.from ? 1 : 0, time, () => {
      if (go) onArrive(turn.place);
      setTurn(null);
    });
  }, [turn, run, onArrive]);

  const open = (there) => {
    const to = pageOf(there);
    if (moving && !moving.hand) {
      next.current = there;
      land(true, 140);
    } else if (to === page || lessMotion()) {
      setTurn(null);
      onArrive(there);
    } else {
      if (moving?.to !== to) at.current = to > page ? 0 : 1;
      setTurn({ pages, single, from: page, to, place: there });
    }
  };
  const openPage = (to) => {
    if (pages && to >= first && to <= last) open(placeOf(to));
  };
  const lift = (way, hand) => {
    const to = page + way;
    if (moving || lessMotion() || to < first || to > last) return;
    at.current = way > 0 ? 0 : 1;
    setTurn({ pages, single, from: page, to, place: placeOf(to), hand });
  };
  /** The hand lets go of the page. */
  const drop = (way, go) => {
    if (moving) setTurn({ ...moving, hand: go ? null : "back" });
    else {
      setTurn(null);
      if (go) openPage(page + way);
    }
  };

  // The page moves as soon as it is there. What the hand does with it: "peek" lifts it a little, "held" follows the finger, "back" lets it fall back.
  useLayoutEffect(() => {
    if (!moving) return undefined;
    put(at.current);
    if (moving.hand === "peek") run(moving.to > moving.from ? PEEK : 1 - PEEK, 240);
    else if (moving.hand === "back") land(false, 260);
    else if (!moving.hand) land(true, 260 + 380 * Math.abs((moving.to > moving.from ? 1 : 0) - at.current));
    return () => cancelAnimationFrame(frame.current);
  }, [moving, put, run, land]);
  useEffect(() => {
    if (!turn || moving) return;
    if (!turn.hand) onArrive(turn.place);
    setTurn(null);
  }, [turn, moving, onArrive]);

  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    if (turn || !next.current) return;
    const there = next.current;
    next.current = null;
    latest.current(there);
  }, [turn]);

  /** The outer edge of a page: it lifts under the mouse, a click turns it, and it can be drawn over by hand. */
  const edge = (way) => ({
    onPointerEnter: (e) => { if (e.pointerType === "mouse") lift(way, "peek"); },
    onPointerLeave: () => { if (moving?.hand === "peek" && !grip.current) drop(way, false); },
    onPointerDown: (e) => {
      if (e.pointerType !== "mouse" || e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      grip.current = { x: e.clientX, from: at.current, moved: false };
      if (moving) cancelAnimationFrame(frame.current);
      else lift(way, "peek");
    },
    onPointerMove: (e) => {
      if (!grip.current || moving?.hand !== "peek") return;
      const far = (grip.current.x - e.clientX) / (2 * e.currentTarget.parentElement.offsetWidth * 0.45);
      if (Math.abs(far) > 0.01) grip.current.moved = true;
      if (grip.current.moved) {
        cancelAnimationFrame(frame.current);
        put(grip.current.from + far);
      }
    },
    onPointerUp: () => {
      if (!grip.current) return;
      const { moved } = grip.current;
      grip.current = null;
      drop(way, !moved || (way > 0 ? at.current > 0.38 : at.current < 0.62));
    },
    onPointerCancel: () => {
      if (grip.current) drop(way, false);
      grip.current = null;
    },
  });

  /** On a touch screen the page follows the finger. */
  const scrolls = (target) => {
    const box = target.closest(".nb-table, [data-wide]");
    return box && box.scrollWidth > box.clientWidth + 1;
  };
  const swipe = {
    onPointerDown: (e) => {
      if (e.pointerType === "mouse" || !e.isPrimary || moving || e.target.closest("input, textarea") || scrolls(e.target)) return;
      grip.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, way: 0 };
    },
    onPointerMove: (e) => {
      const hold = grip.current;
      if (!hold || e.pointerType === "mouse") return;
      const [x, y] = [e.clientX - hold.x, e.clientY - hold.y];
      if (!hold.way) {
        if (Math.abs(x) < 10 && Math.abs(y) < 10) return;
        const way = x < 0 ? 1 : -1;
        if (Math.abs(y) > Math.abs(x) || page + way < first || page + way > last) {
          grip.current = null;
          return;
        }
        hold.way = way;
        e.currentTarget.setPointerCapture(e.pointerId);
        lift(way, "held");
      }
      hold.far = Math.max(0, -x * hold.way) / (e.currentTarget.offsetWidth * (single ? 1.1 : 0.9));
      put(hold.way > 0 ? hold.far : 1 - hold.far);
    },
    onPointerUp: (e) => {
      const hold = grip.current;
      if (!hold || e.pointerType === "mouse") return;
      grip.current = null;
      if (hold.way) drop(hold.way, hold.far > 0.3 || (hold.far > 0.06 && e.timeStamp - hold.time < 350));
    },
    onPointerCancel: (e) => {
      const hold = grip.current;
      if (!hold || e.pointerType === "mouse") return;
      grip.current = null;
      if (hold.way) drop(hold.way, false);
    },
  };

  return { page, first, last, moving, onward, draw, open, openPage, edge, swipe };
}
