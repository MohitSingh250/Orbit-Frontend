import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Gift, Sparkles, Star } from "lucide-react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { shake } from "../../utils/motion";
import { distances, layoutMap } from "../../utils/questMap";
import { isGift, levelTitle } from "../../utils/quests";
import { scatter } from "../../utils/stars";
import Ship from "./Ship";

const STARS = scatter(130);
const STATE_TEXT = { done: "done", open: "you are here", locked: "locked" };
const seenKey = (id) => `orbit-quest-${id}`;

/** One short arc per problem around a level; the solved ones are bright. */
function Problems({ solved }) {
  const step = 360 / solved.length;
  const space = solved.length > 1 ? Math.min(14, step * 0.3) : 0;
  return (
    <svg viewBox="-38 -38 76 76" fill="none" aria-hidden="true" className="absolute -inset-2 w-[76px] h-[76px] -rotate-90">
      {solved.map((done, i) => (
        <circle key={i} r="35" pathLength="360" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${step - space} 360`} transform={`rotate(${i * step + space / 2})`} className={done ? "stroke-(--quest)" : "stroke-line"} />
      ))}
    </svg>
  );
}

function Stop({ stop, state, solved, order, onOpen, onNear }) {
  const { level, x, y, gap } = stop;
  const gift = isGift(level);
  const title = levelTitle(level);
  const count = solved.filter(Boolean).length;
  const Icon = level.type === "mystery" ? Sparkles : Gift;
  const note = gift ? (state === "open" ? "Open it" : "") : state === "open" ? `${count} of ${solved.length} solved` : "";
  return (
    <button
      type="button" data-state={state} aria-label={`${title}, ${STATE_TEXT[state]}`} aria-current={state === "open" ? "step" : undefined} className="stop group"
      style={{ left: x, top: y, "--wide": `${Math.min(158, gap - 10)}px`, animationDelay: `${Math.min(order, 26) * 28}ms` }}
      onPointerEnter={() => onNear(true)} onPointerLeave={() => onNear(false)} onFocus={() => onNear(true)} onBlur={() => onNear(false)}
      onClick={(e) => {
        if (state === "locked") shake(e.currentTarget);
        onOpen(level);
      }}
    >
      <span className="stop-body">
        {!gift && solved.length > 0 && <Problems solved={solved} />}
        <span className={gift ? "stop-gift" : "stop-planet"}>
          {gift ? <span className="-rotate-45">{state === "done" ? <Star size={20} className="fill-current" /> : <Icon size={21} />}</span> : state === "done" ? <Check size={24} strokeWidth={3} /> : order + 1}
        </span>
      </span>
      <span className="stop-words">
        <span className="line-clamp-3">{title}</span>
        {note && <span className="block pt-px text-xs font-medium text-brand-text">{note}</span>}
      </span>
    </button>
  );
}

/**
 * The levels of a quest as a map of stars. A ship goes round the level that is open and flies to every level that is pointed at,
 * as far as the way is known. After a finished level it starts where it was last seen. `row` comes from `standing`.
 */
export default function QuestMap({ quest, row, solvedProblems, color, onOpen }) {
  const frame = useRef(null);
  const way = useRef(null);
  const lit = useRef(null);
  const ship = useRef(null);
  const sky = useRef(null);
  const flight = useRef(null);
  const width = useWidth(frame);
  const [near, setNear] = useState(null); // The level that is pointed at, while `here` was the open one

  const { levels, isDone, next } = row;
  const here = next ? levels.indexOf(next) : levels.length - 1;
  const map = useMemo(() => {
    const made = layoutMap(quest.sections, width || 1000);
    return { ...made, way: made.start + made.steps.join(""), at: distances(made) };
  }, [quest, width]);
  const goal = near?.here === here ? near.stop : here;
  const [seen] = useState(() => {
    const last = sessionStorage.getItem(seenKey(quest._id));
    return last === null ? Math.max(0, here - 1) : Math.min(Number(last), here);
  });

  useEffect(() => {
    sessionStorage.setItem(seenKey(quest._id), here);
  }, [quest._id, here]);

  // On small screens the open level can be far down.
  useEffect(() => {
    const stop = frame.current.querySelector('[aria-current="step"]');
    const box = stop?.getBoundingClientRect();
    if (box && box.bottom > window.innerHeight - 90) stop.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [here, width]);

  useFrame(frame, ({ time, passed, still }) => {
    if (!width) return;
    if (flight.current?.map !== map) {
      const from = flight.current ? here : seen;
      flight.current = { map, at: map.at[from], lit: map.at[from], angle: 0, wait: flight.current ? 0 : 0.7 };
    }
    const now = flight.current;
    now.wait -= passed;
    const left = still ? 0 : map.at[goal] - now.at;
    if (still) now.at = map.at[goal];
    else if (now.wait <= 0) now.at += Math.sign(left) * Math.min(Math.abs(left), Math.min(1100, 70 + Math.abs(left) * 2.4) * passed);
    now.lit = still ? map.at[here] : Math.max(now.lit, Math.min(now.at, map.at[here]));
    lit.current.setAttribute("stroke-dasharray", `${now.lit.toFixed(1)} 99999`);

    // Near its goal the ship leaves the way and goes round the level, behind it and in front of it.
    const round = still ? 1 : Math.max(0, 1 - Math.abs(left) / 80) ** 1.5;
    const turn = still ? -0.9 : time * 1.7;
    const [rx, ry, slant] = [57, 24, -0.34];
    const [ox, oy] = [rx * Math.cos(turn), ry * Math.sin(turn)];
    const place = way.current.getPointAtLength(now.at);
    const x = place.x + round * (ox * Math.cos(slant) - oy * Math.sin(slant));
    const y = place.y + round * (ox * Math.sin(slant) + oy * Math.cos(slant));
    const moved = now.x === undefined ? 0 : Math.hypot(x - now.x, y - now.y);
    if (moved > 0.15) {
      const wanted = Math.atan2(y - now.y, x - now.x);
      now.angle += Math.atan2(Math.sin(wanted - now.angle), Math.cos(wanted - now.angle)) * Math.min(1, passed * 11);
    }
    Object.assign(now, { x, y });
    const depth = round * Math.sin(turn);
    ship.current.style.zIndex = depth < 0 ? 0 : 3;
    ship.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(now.angle * 180) / Math.PI}deg) scale(${(1 + depth * 0.16).toFixed(3)})`;
    ship.current.style.setProperty("--fire", Math.min(1, 0.3 + (still ? 0 : (1 - round) * 0.9)).toFixed(2));
  });

  const lean = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    sky.current.style.setProperty("--sky-x", `${((0.5 - (e.clientX - box.left) / box.width) * 26).toFixed(1)}px`);
    sky.current.style.setProperty("--sky-y", `${((0.5 - (e.clientY - box.top) / box.height) * 26).toFixed(1)}px`);
  };

  return (
    <div className="quest-map card" style={{ "--quest": color }} onPointerMove={lean}>
      <svg ref={sky} aria-hidden="true" className="quest-sky">
        {[0, 1].map((layer) => <g key={layer}>{STARS.filter((_, i) => (i % 3 === 0) === (layer === 1)).map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r * (1 + layer * 0.5)} />)}</g>)}
      </svg>
      <div ref={frame} className="relative" style={{ height: map.height }}>
        {width > 0 && (
          <>
            <svg width={width} height={map.height} fill="none" aria-hidden="true" className="absolute inset-0 pointer-events-none">
              <path ref={way} d={map.way} stroke="var(--text-tertiary)" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" />
              <path ref={lit} d={map.way} stroke="var(--quest)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0 99999" />
            </svg>
            {map.heads.map(({ section, y, right }) => {
              const done = section.nodes.filter(isDone).length;
              return (
                <h2 key={section.id} className={`absolute flex items-baseline gap-2 text-[17px] ${right ? "right-0" : "left-0"}`} style={{ top: y }}>
                  {section.title}
                  <span className={`text-[13px] font-medium tracking-normal ${done === section.nodes.length ? "text-success" : "text-faint"}`}>{done === section.nodes.length ? "Finished" : `${done} of ${section.nodes.length}`}</span>
                </h2>
              );
            })}
            {map.stops.map((stop, i) => {
              const state = isDone(stop.level) ? "done" : i === here ? "open" : "locked";
              return (
                <Stop
                  key={stop.level.id} stop={stop} order={i} state={state} onOpen={onOpen} onNear={(on) => setNear(on && i <= here ? { stop: i, here } : null)}
                  solved={(stop.level.problemIds || []).map((id) => state === "done" || solvedProblems.includes(id))}
                />
              );
            })}
            <span ref={ship} aria-hidden="true" className="absolute left-0 top-0 w-0 h-0 pointer-events-none"><Ship /></span>
          </>
        )}
      </div>
    </div>
  );
}
