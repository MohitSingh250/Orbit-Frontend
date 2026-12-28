import { useRef } from "react";
import { Check } from "lucide-react";
import { LEVELS } from "../../utils/levels";

// The places of the six levels in percent of the picture. The way gets steeper towards the top.
const PLACES = LEVELS.map((_, i) => [((i + 0.5) / LEVELS.length) * 100, 66 - 42 * (i / (LEVELS.length - 1)) ** 1.25]);
const wayTo = (i) => {
  const [[x, y], [toX, toY]] = [PLACES[i - 1], PLACES[i]];
  const middle = (x + toX) / 2;
  return `M${x} ${y}C${middle} ${y} ${middle} ${toY} ${toX} ${toY}`;
};

/**
 * The six levels of a chapter as a climb from the first idea to the hardest question. `steps` holds { level, total, solved, cleared },
 * `next` is the level of the next question and `open` the one whose questions are on the page.
 */
export default function LevelClimb({ steps, next, open, onOpen }) {
  const row = useRef(null);
  const onKeyDown = (e) => {
    const to = { ArrowRight: open + 1, ArrowUp: open + 1, ArrowLeft: open - 1, ArrowDown: open - 1, Home: 1, End: LEVELS.length }[e.key];
    if (!to || to > LEVELS.length) return;
    e.preventDefault();
    onOpen(to);
    row.current.querySelector(`#level-${to}`).focus({ preventScroll: true });
  };
  return (
    <div className="climb">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 w-full h-full">
        {PLACES.slice(1).map(([x], i) => <path key={x} d={wayTo(i + 1)} vectorEffect="non-scaling-stroke" className="climb-way" data-done={(steps[i].total > 0 && steps[i].cleared) || undefined} />)}
      </svg>
      <div ref={row} role="tablist" aria-label="Levels" onKeyDown={onKeyDown}>
        {LEVELS.map(({ id, name }, i) => {
          const { total, solved, cleared } = steps[i];
          const done = total > 0 && cleared;
          return (
            <button
              key={id} type="button" role="tab" id={`level-${id}`} aria-controls="level-questions" aria-selected={open === id} tabIndex={open === id ? 0 : -1} title={name}
              aria-label={`${name}: ${solved} of ${total} solved${next === id ? ", next on your way" : ""}`} onClick={() => onOpen(id)}
              className="climb-stop" style={{ left: `${PLACES[i][0]}%`, top: `${PLACES[i][1]}%`, animationDelay: `${i * 45}ms` }}
            >
              <span className="climb-planet" data-done={done || undefined}>
                {!done && (
                  <svg viewBox="-22 -22 44 44" fill="none" aria-hidden="true" className="absolute inset-0 -rotate-90">
                    <circle r="19.5" stroke="var(--border-primary)" strokeWidth="1.5" />
                    {solved > 0 && <circle r="19.5" pathLength="100" stroke="var(--color-success)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(solved / total) * 100} 100`} />}
                  </svg>
                )}
                <span className="relative">{done ? <Check size={19} strokeWidth={3} /> : id}</span>
                {next === id && <span aria-hidden="true" className="climb-moon" />}
              </span>
              <span className="climb-name">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
