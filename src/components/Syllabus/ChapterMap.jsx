import { useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import useWidth from "../../hooks/useWidth";
import { layoutChapters, lineBetween } from "../../utils/chapterMap";
import { scatter } from "../../utils/stars";
import { isFinished, shortName, STAGES, weightText } from "../../utils/syllabus";

const STARS = scatter(90);
const sizeOf = ({ perPaper }) => 32 + Math.min(4, perPaper || 0) * 6;

/** One chapter as a planet: its size is how often it is asked, the arc is what is solved, and the colour inside is how far the student is. */
function Planet({ stop, place, room, state, chosen, next, onChoose, onNear }) {
  const { chapter, x, y } = stop;
  const { stage, solved, questions } = chapter;
  const size = sizeOf(chapter);
  const share = questions ? solved / questions : 0;
  return (
    <button
      type="button" aria-pressed={chosen} data-state={state} className="sky-stop" style={{ left: x, top: y, "--size": `${size}px`, "--room": `${room}px`, animationDelay: `${place * 22}ms` }}
      aria-label={`${chapter.name}, ${STAGES[stage].label.toLowerCase()}, ${weightText(chapter.perPaper).toLowerCase()}${next ? ", next on your path" : ""}`}
      onClick={onChoose} onPointerEnter={() => onNear(chapter.id)} onPointerLeave={() => onNear(null)} onFocus={() => onNear(chapter.id)} onBlur={() => onNear(null)}
    >
      <span className="sky-planet" style={isFinished(chapter) ? { backgroundColor: STAGES[stage].color, color: "var(--bg-primary)" } : undefined}>
        {!isFinished(chapter) && (
          <svg viewBox="-50 -50 100 100" fill="none" aria-hidden="true" className="absolute inset-0 -rotate-90">
            <circle r="47" strokeWidth="4" className="stroke-line" />
            {share > 0 && <circle r="47" pathLength="100" strokeWidth="6" strokeLinecap="round" stroke="var(--subject)" strokeDasharray={`${Math.max(4, share * 100)} 100`} />}
          </svg>
        )}
        {isFinished(chapter) ? <Check size={size * 0.42} strokeWidth={3.2} /> : place + 1}
        {stage === "learning" && <span className="absolute right-0 top-0 w-2.5 h-2.5 rounded-full border-2 border-surface" style={{ backgroundColor: STAGES.learning.color, boxSizing: "content-box" }} />}
        {next && <span aria-hidden="true" className="sky-moon" />}
      </span>
      <span className="sky-name">{shortName(chapter)}</span>
    </button>
  );
}

/**
 * All chapters of a subject as a map. The lines go from what comes first to what builds on it, and the way to the chapter that is
 * pointed at or chosen lights up. `chapters` are in learning order; `next` is the one the learning path has arrived at.
 */
export default function ChapterMap({ chapters, chosen, next, color, onChoose }) {
  const frame = useRef(null);
  const width = useWidth(frame);
  const [near, setNear] = useState(null);
  const map = useMemo(() => width > 0 && layoutChapters(chapters, width), [chapters, width]);
  const byId = map && new Map(map.stops.map((stop) => [stop.chapter.id, stop]));
  const focus = map && (byId.get(near) || byId.get(chosen));
  const stateOf = ({ chapter, lines }) => (focus.chapter.id === chapter.id ? "focus" : focus.before.has(chapter.id) ? "before" : lines.includes(focus.chapter.id) ? "after" : "rest");
  const lines = map ? map.stops.flatMap((to) => to.lines.map((id) => {
    const from = byId.get(id);
    const lit = to === focus || focus.before.has(to.chapter.id) ? "before" : from === focus ? "after" : undefined;
    return { id: `${id} ${to.chapter.id}`, way: lineBetween(from, to, map.upright), lit };
  })) : [];

  return (
    <div className="sky-map" style={{ "--subject": color }}>
      <svg aria-hidden="true" className="quest-sky">{STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} />)}</svg>
      <div ref={frame} className="relative" style={{ height: map ? map.height : 420 }}>
        {map && (
          <>
            <svg width={width} height={map.height} fill="none" aria-hidden="true" className="absolute inset-0 pointer-events-none">
              {lines.map(({ id, way }) => <path key={id} d={way} stroke="var(--border-primary)" strokeWidth="1.5" />)}
              {lines.filter(({ lit }) => lit).map(({ id, way, lit }) => <path key={id} d={way} data-lit={lit} className="sky-line" />)}
            </svg>
            {map.stops.map((stop, i) => (
              <Planet
                key={stop.chapter.id} stop={stop} place={i} room={map.room} state={stateOf(stop)} chosen={stop.chapter.id === chosen} next={stop.chapter.id === next}
                onChoose={() => onChoose(stop.chapter.id)} onNear={setNear}
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
