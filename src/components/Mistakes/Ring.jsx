import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import useWidth from "../../hooks/useWidth";
import { lessMotion } from "../../utils/motion";
import { drawnNames } from "./drawn";
import DrawnRing from "./DrawnRing";
import { LINES } from "./log";
import makeRing from "./makeRing";

const HEART = 0.783; // The width of the hole, when the middle line of the ring is 1

const middleOf = (box, hole) => {
  const [b, h] = [box, hole].map((el) => el.getBoundingClientRect());
  return { x: h.left + h.width / 2 - b.left, y: h.top + h.height / 2 - b.top, radius: h.width / 2 / HEART };
};
/** The side of the ring where the list is: right, or below it. */
const faceOf = (box) => (getComputedStyle(box).getPropertyValue("--mk-face").trim() === "down" ? -Math.PI / 2 : 0);

/** Puts the names at their places, without covering each other or leaving the box. `far` keeps how far each one was pushed. True while they still move. */
function putNames(places, names, far, w, h, still) {
  const boxes = places.filter(({ id }) => names[id] && !names[id].dataset.chosen).map(({ id, x, y, side, up }) => {
    const [bw, bh] = [names[id].offsetWidth, names[id].offsetHeight];
    const [right, above] = [side, up].map((v) => Math.min(1, Math.max(-1, v * 1.4)));
    return { id, bw, bh, x: x + (right * bw) / 2, y: y - (above * bh) / 2, dx: 0, dy: 0 };
  });
  for (let round = 0; round < 12; round++) {
    for (const [i, a] of boxes.entries()) {
      for (const b of boxes.slice(i + 1)) {
        const [x, y] = [a.x + a.dx - b.x - b.dx, a.y + a.dy - b.y - b.dy];
        const [px, py] = [(a.bw + b.bw) / 2 + 10 - Math.abs(x), (a.bh + b.bh) / 2 + 4 - Math.abs(y)];
        if (px <= 0 || py <= 0) continue;
        const [key, push] = px < py ? ["dx", (Math.sign(x) || 1) * px] : ["dy", (Math.sign(y) || 1) * py];
        a[key] += push / 2;
        b[key] -= push / 2;
      }
    }
    for (const b of boxes) {
      b.dx = Math.min(w - b.bw / 2, Math.max(b.bw / 2, b.x + b.dx)) - b.x;
      b.dy = Math.min(h - b.bh / 2, Math.max(b.bh / 2, b.y + b.dy)) - b.y;
    }
  }
  let moving = false;
  for (const { id, bw, bh, x, y, dx, dy } of boxes) {
    const old = far[id] || [dx, dy];
    far[id] = still ? [dx, dy] : [old[0] + (dx - old[0]) * 0.2, old[1] + (dy - old[1]) * 0.2];
    if (Math.hypot(dx - far[id][0], dy - far[id][1]) > 0.3) moving = true;
    names[id].style.transform = `translate(${(x + far[id][0] - bw / 2).toFixed(1)}px, ${(y + far[id][1] - bh / 2).toFixed(1)}px)`;
  }
  return moving;
}

/**
 * The ring of stones. `parts` are the reasons round it, against the clock, so that the list goes round with it. `chosen` is the orange one. A click on a part or on its name picks it, and so does
 * a turn by hand. `children` stand in the middle. The list of reasons beside it does the same for the keyboard.
 */
export default function Ring({ parts, notes, chosen, sorting, near, mend, toss, onNear, onPick, children }) {
  const { theme } = useContext(ThemeContext);
  const space = useRef(null);
  const heart = useRef(null);
  const names = useRef({});
  const far = useRef({});
  const ring = useRef(null);
  const pull = useRef(null);
  const [tries, setTries] = useState(0); // The browser can take the graphics card away. One new try, then the drawing.
  const [flat, setFlat] = useState(false);
  const width = useWidth(space);

  useEffect(() => {
    const [box, hole, still] = [space.current, heart.current, lessMotion()];
    let made = null;
    try {
      made = tries < 2 && makeRing(box, { still, middle: () => middleOf(box, hole), face: () => faceOf(box), onLost: () => setTries((n) => n + 1), onMove: (places, w, h) => putNames(places, names.current, far.current, w, h, still) });
    } catch (err) {
      console.warn("The ring is drawn without 3D", err);
    }
    ring.current = made || null;
    setFlat(!made);
    return () => made?.stop?.();
  }, [tries]);

  const groups = JSON.stringify(parts);
  useEffect(() => {
    ring.current?.show({ groups, chosen: sorting ? null : chosen, near, sorting, mend, toss, light: theme === "light" });
  }, [groups, chosen, near, sorting, mend, toss, theme, tries]);
  useLayoutEffect(() => {
    if (!flat || !width) return;
    const box = space.current;
    const { x, y, radius } = middleOf(box, heart.current);
    const places = drawnNames(JSON.parse(groups), sorting ? null : chosen, faceOf(box)).map((p) => ({ ...p, x: x + p.x * radius, y: y + p.y * radius }));
    putNames(places, names.current, far.current, box.clientWidth, box.clientHeight, true);
  }, [flat, width, groups, chosen, sorting]);

  const at = (e) => {
    const box = space.current.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const byHand = !flat && {
    onPointerDown: (e) => {
      if (e.button || !ring.current) return;
      pull.current = { x: e.clientX, y: e.clientY, moved: false, id: ring.current.partAt(...at(e)) };
      ring.current.hold(...at(e));
    },
    onPointerMove: (e) => {
      const p = pull.current;
      if (!p) return e.pointerType === "mouse" && onNear(ring.current?.partAt(...at(e)) || null);
      if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) {
        p.moved = true;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* The finger is gone already */ }
      }
      return p.moved && ring.current?.drag(...at(e));
    },
    onPointerUp: () => {
      const p = pull.current;
      pull.current = null;
      if (!p?.moved) return p?.id && onPick(p.id);
      const id = ring.current?.drop();
      if (sorting || !id || id === chosen) return ring.current?.back();
      return onPick(id);
    },
    // The page scrolls under this finger
    onPointerCancel: () => {
      if (pull.current?.moved) ring.current?.back();
      pull.current = null;
    },
    onPointerLeave: () => !pull.current && onNear(null),
  };

  return (
    <div className="mk-ring" data-sorting={sorting || undefined}>
      <div ref={space} className="mk-space" data-near={near || undefined} aria-hidden="true" {...byHand}>
        {flat && <DrawnRing parts={parts} chosen={chosen} near={near} sorting={sorting} face={faceOf(space.current)} onNear={onNear} onPick={onPick} />}
      </div>
      <div ref={heart} className="mk-heart">{children}</div>
      <ul className="mk-names" aria-label="Parts of the ring">
        {parts.map(({ id, on }) => {
          const { Icon, label } = LINES[id];
          return (
            <li key={id} ref={(el) => { names.current[id] = el; }} data-chosen={(!sorting && chosen === id) || undefined} data-near={near === id || undefined}>
              <button type="button" tabIndex={-1} disabled={!on} title={label} onClick={() => onPick(id)} onPointerEnter={() => onNear(id)} onPointerLeave={() => onNear(null)}>
                <Icon size={17} aria-hidden="true" /><b>{label}</b>{notes[id] && <span>{notes[id]}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {!flat && <p className="mk-hint">Drag to turn the ring</p>}
    </div>
  );
}
