import { memo } from "react";
import { medalOf } from "../../utils/medals";
import "./medal.css";

/** The medal of a rating level. One that is not `won` has lost its light. It needs a name beside it, or in `title`. */
function LevelMedal({ level, size = 80, won = true, title = "", className = "" }) {
  const { small } = medalOf(level);
  return (
    <span data-won={won || undefined} className={`level-medal ${className}`} style={{ width: size, height: size, "--medal": `url(${small})` }}>
      <img src={small} alt={title} title={title || undefined} width={size} height={size} draggable="false" />
    </span>
  );
}
export default memo(LevelMedal);
