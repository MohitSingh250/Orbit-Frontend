import { useEffect, useState } from "react";
import { LEVELS, levelOf, nextLevel, points, toNext, wayThrough } from "../../utils/rating";
import "./rating.css";

/** All six levels in one line, filled up to this rating. Below it stands how far the next level is. */
export default function LevelScale({ rating, names = true, className = "" }) {
  const level = levelOf(rating);
  const next = nextLevel(rating);
  const place = LEVELS.indexOf(level);
  const share = wayThrough(rating, level);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className={className}>
      <p className="mb-2 flex justify-between gap-3 text-[13px]">
        <span className="text-muted">{toNext(rating)}</span>
        {next && <span className="text-faint">{points(rating)} / {points(next.from)}</span>}
      </p>
      <ol aria-label="Levels" className="level-scale">
        {LEVELS.map((l, i) => (
          <li key={l.id} aria-current={i === place || undefined} title={`${l.name}, ${i ? `from ${points(l.from)}` : `below ${points(LEVELS[1].from)}`}`} style={{ "--level": l.color }}>
            <span className="level-part"><i style={{ width: `${!shown || i > place ? 0 : i < place ? 100 : Math.max(6, share * 100)}%`, transitionDelay: `${i * 90}ms` }} /></span>
            {names && <span className={`mt-1.5 block truncate text-[11.5px] ${i === place ? "font-semibold text-ink" : "text-faint max-sm:sr-only"}`}>{l.name}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
