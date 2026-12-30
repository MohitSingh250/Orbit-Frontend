import { useEffect, useRef } from "react";
import useFrame from "../../hooks/useFrame";
import { lessMotion } from "../../utils/motion";
import { EDGE, startPlanet } from "./planet";

const STEP = 1 / 31; // Not more than 30 pictures in a second

/**
 * One of the three planets, `r` large, with its middle at `x`, `y`. It is a picture at first. With `turns` it gets a real surface when it comes
 * near the window: then it turns slowly and can be spun by hand. Far from the window, without WebGL and with less motion it is a picture again.
 */
export default function Globe({ name, x, y, r, speed = 0.05, turns, className = "", children }) {
  const box = useRef(null);
  const place = useRef(null); // Holds the canvas
  const planet = useRef(null);
  const begin = useRef(null);
  const spin = useRef({ turn: 0, time: 0, wait: 0, speed, hand: null }).current;
  const side = Math.round(r * 2 * EDGE);

  useEffect(() => {
    if (!turns || lessMotion()) return undefined;
    const world = box.current;
    let near = false;
    let gone = false;
    let busy = false; // On its way, or not possible at all
    const stop = () => {
      if (!planet.current) return;
      delete world.dataset.turns;
      planet.current.canvas.remove();
      planet.current.end();
      planet.current = null;
      spin.hand = null;
    };
    const start = async () => {
      if (busy || planet.current) return;
      busy = true;
      const made = await startPlanet(name, Math.round(side * Math.min(1.5, window.devicePixelRatio || 1)));
      busy = made === null;
      if (!made) return;
      if (gone || !near) {
        made.end();
        return;
      }
      planet.current = made;
      spin.wait = 0;
      made.canvas.addEventListener("webglcontextlost", () => planet.current === made && stop());
      made.draw(spin.turn, spin.time);
      place.current.append(made.canvas);
      world.dataset.turns = "";
    };
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) start();
      else stop();
    }, { rootMargin: "400px 0px" });
    observer.observe(world);
    begin.current = start;
    return () => {
      gone = true;
      begin.current = null;
      observer.disconnect();
      stop();
    };
  }, [name, side, turns, spin]);

  useFrame(box, ({ passed }) => {
    spin.wait += passed;
    if (!planet.current) {
      if (spin.wait < 1) return;
      spin.wait = 0;
      begin.current?.(); // Two other planets were turning before
      return;
    }
    if (spin.wait < STEP) return;
    if (!spin.hand) {
      spin.speed += (speed - spin.speed) * Math.min(1, spin.wait * 0.9); // A push dies away slowly
      spin.turn -= spin.speed * spin.wait;
    }
    spin.time += spin.wait;
    spin.wait = 0;
    const left = box.current.parentElement.getBoundingClientRect().left + x - side / 2;
    const share = (at) => Math.min(1, Math.max(0, (at - left) / side));
    planet.current.draw(spin.turn, spin.time, share(0), share(window.innerWidth));
  });

  const hand = {
    onPointerDown: (e) => {
      if (!planet.current) return;
      e.stopPropagation(); // The ring of Maths has its own hand
      e.currentTarget.setPointerCapture(e.pointerId);
      spin.hand = { x: e.clientX, time: e.timeStamp };
    },
    onPointerMove: (e) => {
      if (!spin.hand) return;
      const by = (e.clientX - spin.hand.x) / r;
      const time = Math.max(1, e.timeStamp - spin.hand.time) / 1000;
      spin.turn -= by;
      spin.speed = Math.max(-5, Math.min(5, spin.speed * 0.6 + (by / time) * 0.4));
      spin.hand = { x: e.clientX, time: e.timeStamp };
    },
    onPointerUp: () => {
      spin.hand = null;
    },
    onPointerCancel: () => {
      spin.hand = null;
    },
  };

  return (
    <div ref={box} aria-hidden="true" className={`fp-planet ${className}`} style={{ left: x - side / 2, top: y - side / 2, width: side, height: side }}>
      <img src={`/space/fp-${name}.webp`} alt="" loading="lazy" draggable="false" />
      <span ref={place} />
      {children}
      {turns && <span className="fp-hand" {...hand} />}
    </div>
  );
}
