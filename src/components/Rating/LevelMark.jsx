import { LEVELS, levelOf } from "../../utils/rating";
import LevelMedal from "./LevelMedal";

const SMALL = 28; // Below this a medal has too many lines, so a plain hexagon with a planet stands for it

/** The sign of a rating level: its medal, or a small hexagon beside a name. The name of the level should stand beside it, or in `title`. */
export default function LevelMark({ level, rating, size = 18, title, alive, className = "" }) {
  const shown = level || levelOf(rating);
  if (size >= SMALL) return <span className={`inline-flex shrink-0 ${alive ? "is-alive" : ""} ${className}`}><LevelMedal level={shown} size={size} title={title ? shown.name : undefined} /></span>;
  const place = LEVELS.indexOf(shown);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ color: shown.color }} className={`shrink-0 ${className}`} {...(title ? { role: "img", "aria-label": shown.name } : { "aria-hidden": true })}>
      {title && <title>{shown.name}</title>}
      <path d="M10.6 1.4a2.8 2.8 0 0 1 2.8 0l6.9 4a2.8 2.8 0 0 1 1.4 2.4v8.4a2.8 2.8 0 0 1-1.4 2.4l-6.9 4a2.8 2.8 0 0 1-2.8 0l-6.9-4a2.8 2.8 0 0 1-1.4-2.4V7.8a2.8 2.8 0 0 1 1.4-2.4Z" fill="currentColor" />
      <circle cx="12" cy="12" r="4.3" fill="var(--bg-secondary)" />
      {place > 1 && <ellipse cx="12" cy="12" rx="8" ry="2.6" transform="rotate(-24 12 12)" stroke="var(--bg-secondary)" strokeWidth="1.5" />}
    </svg>
  );
}
