import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, Star } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { scatter } from "../../utils/stars";
import { BESIDE, linkOf, NEAR, pathOf, SCENE, slotsOf, trailOf, UNIT } from "./islandsMap";
import { isFinished, pointAt } from "./questLevels";
import "./islands.css";

const LAYERS = [[], []]; // Far and near stars
scatter(230).forEach((star, i) => LAYERS[i % 3 ? 0 : 1].push(star));
const LAMP = { done: "on", open: "open", locked: "off" };
const STATE = { done: "done", open: "you are here", locked: "locked" };
const SPARKS = Array.from({ length: 9 }, (_, n) => {
  const angle = Math.PI * (1.04 + n * 0.115);
  return { size: n % 3 ? 11 : 16, x: Math.round(118 * Math.cos(angle)), y: Math.round((n % 2 ? 128 : 92) * Math.sin(angle)) - 24, wait: (n % 4) * 45 };
});

export function Sky() {
  return (
    <svg aria-hidden="true" className="qs-sky">
      {LAYERS.map((stars, layer) => <g key={layer}>{stars.map(([x, y, r], i) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r * (i % 7 ? 1 : 1.5)} opacity={0.25 + (i % 4) * 0.17} />)}</g>)}
    </svg>
  );
}

/** One level on its island: a lamp with its number, or a chest. With `up` its name is above it, because the next lamp is close below. */
function Lamp({ level, x, y, up, at, near, balloon, sparks, onNear, onChoose }) {
  const { i, title, state, gift } = level;
  const opened = state === "done";
  return (
    <button
      type="button" data-state={state} data-gift={gift || undefined} data-near={near === i || undefined} aria-current={i === at ? "true" : undefined} aria-label={`Level ${i + 1}, ${title}, ${STATE[state]}`}
      className="qs-lamp" style={{ left: x * UNIT, top: y * UNIT, "--z": Math.round(y), "--side": Math.min(0, (x - 500) / 1000).toFixed(2) }}
      onClick={() => onChoose(i)} {...pointAt(i, onNear)}
    >
      {state !== "locked" && <i className="qs-shine" />}
      {gift ? <img key={opened} src={`/space/quest-chest${opened ? "-open" : ""}.webp`} width="200" height={opened ? 278 : 217} alt="" draggable="false" data-open={opened || undefined} className="qs-chest" /> : (
        <>
          <img src={`/space/quest-${LAMP[state]}.webp`} width="132" height="214" alt="" draggable="false" className="qs-ball" />
          <b>{state === "done" ? <Check size={17} strokeWidth={3.4} /> : i + 1}</b>
        </>
      )}
      {sparks && SPARKS.map((spark, n) => <Star key={n} size={spark.size} className="qs-spark" style={{ "--x": `${spark.x}px`, "--y": `${spark.y}px`, animationDelay: `${spark.wait}ms` }} />)}
      <span data-up={up || undefined} data-balloon={balloon === i || undefined} className="qs-tag">{title}</span>
    </button>
  );
}

/** One floating island. The near one carries a lamp for each level, joined by a path of light. */
function Island({ section, order, slot, isNear, load, at, here, balloon, near, sparks, onLoad, onNear, onChoose, onVisit }) {
  const { title, levels, first, done, island } = section;
  const { line, stops } = useMemo(() => trailOf(island, levels.length), [island, levels.length]);
  const [shown, setShown] = useState(false);
  const scale = slot.w / NEAR.w;
  const finished = done === levels.length;
  const reached = levels.some(({ state }) => state !== "locked");
  const lit = finished ? levels.length - 1 : here - first;
  const way = lit > 0 && lit < levels.length ? pathOf(line.slice(0, stops[lit].at + 1)) : null;
  const ground = { left: -island.cx * UNIT, top: -island.cy * UNIT, width: NEAR.w, height: island.h * UNIT };
  return (
    <div data-near={isNear || undefined} data-reached={reached || undefined} className="qs-island" style={{ transform: `translate(${slot.x}px, ${slot.y}px) scale(${scale})`, "--k": scale, zIndex: isNear ? 40 : Math.round(slot.w / 10) }}>
      <div className="qs-float" style={{ animationDelay: `${order * -2.3}s` }}>
        {isNear ? <span className="qs-body" /> : <button type="button" onClick={onVisit} aria-label={`Fly to ${title}`} className="qs-body" />}
        {load && (
          <img
            src={island.src} width="1000" height={island.h} style={ground} alt="" draggable="false" fetchPriority={isNear ? "high" : "low"} data-shown={shown || undefined} className="qs-land"
            onLoad={() => { setShown(true); onLoad(); }} onError={onLoad}
          />
        )}
        <div className="qs-lamps" style={ground}>
          <svg viewBox={`0 0 1000 ${island.h}`} fill="none" aria-hidden="true" className="qs-trail">
            <path d={pathOf(line)} className="qs-way" />
            {way && <><path d={way} className="qs-lit-glow" /><path d={way} className="qs-lit" /></>}
          </svg>
          {levels.map((level, n) => {
            const { x, y } = stops[n];
            const next = stops[n + 1];
            return <Lamp key={level.id} level={level} x={x} y={y} up={next && next.y - y > 40 && next.x - x < 170} at={at} near={near} balloon={balloon} sparks={sparks === level.i} onNear={onNear} onChoose={onChoose} />;
          })}
        </div>
      </div>
      {!isNear && (
        <p className="qs-label" style={{ top: -island.cy * UNIT - 14 / scale }}>
          <b>{title}</b><span>{finished ? "Finished" : done ? `${done} of ${levels.length}` : plural(levels.length, "level")}</span>
        </p>
      )}
    </div>
  );
}

/** The balloon over one lamp. It rises, drifts to the next lamp with the basket behind it, and sinks again. */
function Balloon({ x, y, scale, gift, behind }) {
  const body = useRef(null);
  const last = useRef({ x, y });
  useEffect(() => {
    const [dx, dy] = [x - last.current.x, y - last.current.y];
    last.current = { x, y };
    const far = Math.hypot(dx, dy);
    if (far < 12 || lessMotion()) return undefined;
    const flight = body.current.animate(
      [{ rotate: "0deg", translate: "0 0" }, { rotate: `${Math.max(-15, Math.min(15, dx * 0.07))}deg`, translate: `0 ${-Math.min(64, far * 0.2)}px`, offset: 0.42 }, { rotate: "0deg", translate: "0 0" }],
      { duration: 900, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
    );
    return () => flight.cancel();
  }, [x, y]);
  return (
    <span aria-hidden="true" className="qs-balloon" style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, zIndex: behind ? Math.round(scale * NEAR.w / 10) + 1 : 41 }}>
      <span className="qs-balloon-size"><span ref={body} data-gift={gift || undefined} className="qs-balloon-body"><img src="/space/quest-balloon.webp" width="176" height="258" alt="" draggable="false" /></span></span>
    </span>
  );
}

/**
 * The parts of a quest as floating islands in space. `focus` is the part that is near, `at` the level that is open in the list,
 * `balloon` the level where the balloon is, `here` how far the way is known, and `sparks` a chest that was opened just now.
 */
export default function Islands({ quest, focus, at, here, balloon, near, sparks, onNear, onChoose, onVisit }) {
  const { sections } = quest;
  const view = useRef(null);
  const stage = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const slots = useMemo(() => slotsOf(sections.map(({ island }) => island), focus), [sections, focus]);
  const nearScale = slots[focus].w / NEAR.w;
  const top = Math.min(...slots.map(({ y, w }, i) => y - sections[i].island.cy * UNIT * (w / NEAR.w)));

  // The size is set without React, so the scene follows smoothly while the side panel opens or closes.
  useLayoutEffect(() => {
    const box = view.current;
    const page = box.closest("main");
    const fit = () => {
      const [w, h] = [box.clientWidth, box.clientHeight];
      let scale = Math.min(1.22, w / SCENE.w, h / SCENE.h);
      let [x, y] = [(w - SCENE.w * scale) * 0.6, (h - SCENE.h * scale) * 0.4];
      if (page.clientWidth < BESIDE) {
        // The scene is cut off below the lamps, and on small screens it has no names.
        const [from, to] = w < 600 ? [top - 14, 690] : [top - 90, 745];
        scale = Math.min(w / 770, h / (to - from));
        [x, y] = [w / 2 - 480 * scale, -from * scale];
      }
      const lamp = Math.max(1, (w < 600 ? 34 : 40) / (46 * scale * nearScale));
      stage.current.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      box.style.setProperty("--lamp", lamp);
      box.style.setProperty("--text", 1 / scale);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  }, [top, nearScale]);

  const balloonSection = sections.findIndex(({ first, levels }) => balloon >= first && balloon < first + levels.length);
  const land = sections[balloonSection];
  const stop = useMemo(() => trailOf(land.island, land.levels.length).stops[balloon - land.first], [land, balloon]);
  const slot = slots[balloonSection];
  const balloonScale = slot.w / NEAR.w;
  const place = { x: slot.x + (stop.x - land.island.cx) * UNIT * balloonScale, y: slot.y + (stop.y - land.island.cy) * UNIT * balloonScale };

  const lean = (e) => {
    if (e.pointerType !== "mouse" || lessMotion()) return;
    const area = view.current.getBoundingClientRect();
    view.current.style.setProperty("--mx", ((e.clientX - area.left) / area.width - 0.5).toFixed(3));
    view.current.style.setProperty("--my", ((e.clientY - area.top) / area.height - 0.5).toFixed(3));
  };

  return (
    <div className="qs-scene" onPointerMove={lean}>
      <div ref={view} role="group" aria-label="Map of the quest" className="qs-view" data-pointing={near === null ? undefined : ""}>
        <Sky />
        <div ref={stage} className="qs-stage">
          <svg key={focus} viewBox={`0 0 ${SCENE.w} ${SCENE.h}`} fill="none" aria-hidden="true" className="qs-links">
            {sections.slice(1).map((section, i) => <path key={section.id} d={linkOf(slots[i], slots[i + 1], i - focus)} data-done={isFinished(sections[i]) || undefined} />)}
          </svg>
          {sections.map((section, i) => (
            <Island
              key={section.id} section={section} order={i} slot={slots[i]} isNear={i === focus} load={loaded || i === focus} at={at} here={here} balloon={balloon} near={near} sparks={sparks}
              onLoad={() => setLoaded(true)} onNear={onNear} onChoose={onChoose} onVisit={() => onVisit(i)}
            />
          ))}
          <Balloon {...place} scale={balloonScale} gift={land.levels[balloon - land.first].gift} behind={balloonSection !== focus} />
        </div>
      </div>
    </div>
  );
}
