import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import useFrame from "../../hooks/useFrame";
import { artOf } from "../../utils/store";
import Coins from "../ui/Coins";

const around = (value, n) => ((value % n) + n) % n;

/** Items on an orbit. Drag it, use the arrows or choose an item, and it flies to the front. The front one opens. */
export default function StoreStage({ items, onOpen }) {
  const stage = useRef(null);
  const planets = useRef([]);
  const spin = useRef({ now: -1.6, to: 0, drawn: null, from: null, moved: false }).current;
  const [front, setFront] = useState(0);
  const count = items.length;
  const item = items[front];

  const go = (to) => {
    spin.to = Math.round(to);
    setFront(around(spin.to, count));
  };

  useFrame(stage, ({ passed, still }) => {
    spin.now = still ? spin.to : spin.now + (spin.to - spin.now) * Math.min(1, passed * 6.5);
    if (Math.abs(spin.to - spin.now) < 0.0004) spin.now = spin.to;
    if (spin.now === spin.drawn) return;
    spin.drawn = spin.now;
    planets.current.forEach((planet, i) => {
      if (!planet) return;
      const angle = ((i - spin.now) / count) * 2 * Math.PI;
      const near = (Math.cos(angle) + 1) / 2; // 1 in front, 0 behind
      planet.style.transform = `translate(-50%, -50%) translate(${Math.sin(angle) * 40}cqw, ${near * 34 - 28}cqh) scale(${0.22 + 0.78 * near ** 4})`;
      planet.style.zIndex = Math.round(near * 20);
      planet.style.opacity = 0.3 + 0.7 * near;
    });
  });

  // Turned by hand: the page still scrolls up and down
  useEffect(() => {
    const move = (e) => {
      if (spin.from === null) return;
      const way = e.clientX - spin.from;
      if (Math.abs(way) > 6) spin.moved = true;
      if (spin.moved) spin.to = spin.start - way / Math.max(110, stage.current.clientWidth / 5);
    };
    const end = () => {
      if (spin.from === null) return;
      spin.from = null;
      if (spin.moved) go(spin.to);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  });

  const choose = (e, i) => {
    if (spin.moved) return;
    if (i === front) {
      // The empty corners of the front picture lie over its neighbours. `detail` is 0 for the keyboard.
      const { left, width } = e.currentTarget.getBoundingClientRect();
      const side = (e.clientX - left) / width - 0.5;
      if (e.detail && count > 2 && Math.abs(side) > 0.3) go(spin.to + Math.sign(side));
      else onOpen(item);
      return;
    }
    const way = around(i - front + count / 2, count) - count / 2; // The short way round
    go(spin.to + way);
  };

  return (
    <section
      ref={stage} aria-label="New in the store" aria-roledescription="carousel" data-tone={artOf(item).tone} className="store-stage"
      onPointerDown={(e) => {
        if (e.button) return;
        Object.assign(spin, { from: e.clientX, start: spin.to, moved: false });
      }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (step) go(spin.to + step);
      }}
    >
      <div className="store-orbit">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true"><ellipse cx="50" cy="45" rx="40" ry="19" /><ellipse cx="50" cy="45" rx="26" ry="11.5" /></svg>
        {items.map((one, i) => (
          <button key={one.id} ref={(el) => { planets.current[i] = el; }} type="button" tabIndex={i === front ? 0 : -1} aria-label={i === front ? `Open ${one.name}` : one.name} onClick={(e) => choose(e, i)} className="store-planet">
            <img src={artOf(one).still} alt="" draggable="false" />
          </button>
        ))}
      </div>
      <div className="store-note">
        <p className="text-[13px] font-medium opacity-75">{item.isNew ? "New in the store" : "In the store"}</p>
        <div key={item.id} aria-live="polite" className="animate-fade">
          <h2 className="mt-1 !text-inherit text-[26px] sm:text-[30px] leading-[1.08]">{item.name}</h2>
          <p className="mt-2.5 text-sm leading-relaxed opacity-85 line-clamp-3 max-w-[34ch]">{item.description}</p>
          <Coins amount={item.price} from={item.price} size={20} className="mt-4 text-lg" />
        </div>
        <div className="mt-5 flex items-center gap-2">
          <button type="button" onClick={() => onOpen(item)} className="btn store-btn">See it <ArrowRight size={16} /></button>
          <button type="button" onClick={() => go(spin.to - 1)} aria-label="Item before" className="store-arrow"><ChevronLeft size={19} /></button>
          <button type="button" onClick={() => go(spin.to + 1)} aria-label="Next item" className="store-arrow"><ChevronRight size={19} /></button>
        </div>
      </div>
    </section>
  );
}
