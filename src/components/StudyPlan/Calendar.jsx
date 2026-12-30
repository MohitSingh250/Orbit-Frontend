import { useRef, useState } from "react";
import useWidth from "../../hooks/useWidth";

const [WIDE, HIGH] = [400, 440]; // The size of the front page before it is laid on the picture
const CORNERS = [[0.24437, 0.26827], [0.69408, 0.26541], [0.72623, 0.74347], [0.26879, 0.77167]]; // Its corners, as shares of the picture

/** The css matrix that lays the front page over its four corners in a picture of `size` pixels. */
function laidOn(size) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = CORNERS.map(([x, y]) => [x * size, y * size]);
  const [dx1, dx2, dy1, dy2] = [x1 - x2, x3 - x2, y1 - y2, y3 - y2];
  const [sx, sy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3];
  const all = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / all;
  const h = (dx1 * sy - sx * dy1) / all;
  return `matrix3d(${[
    (x1 - x0 + g * x1) / WIDE, (y1 - y0 + g * y1) / WIDE, 0, g / WIDE,
    (x3 - x0 + h * x3) / HIGH, (y3 - y0 + h * y3) / HIGH, 0, h / HIGH,
    0, 0, 1, 0, x0, y0, 0, 1,
  ].join(",")})`;
}

function Sheet({ time, note, ...rest }) {
  const say = (options) => new Date(time).toLocaleDateString("en-IN", { timeZone: "UTC", ...options });
  return (
    <span className="finish-sheet" {...rest}>
      <span className="finish-month">{say({ month: "long" })}</span>
      <b>{say({ day: "numeric" })}</b>
      <span className="finish-weekday">{say({ weekday: "long" })}</span>
      <span className="finish-note">{note}</span>
    </span>
  );
}

/** A tear-off calendar that shows one day. Another day tears the old page off. Without a date the page is empty. */
export default function Calendar({ date, note, className = "" }) {
  const box = useRef(null);
  const size = useWidth(box);
  const time = date?.getTime();
  const [pages, setPages] = useState({ now: time, note, old: null });
  if (time !== pages.now) setPages({ now: time, note, old: pages.now ? { time: pages.now, note: pages.note } : null });
  else if (note !== pages.note) setPages({ ...pages, note });
  return (
    <div className={`finish-calendar ${className}`}>
      <div ref={box} role="img" aria-label={date ? `Your last day: ${date.toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" })}` : "A calendar"} className="finish-stand">
        <img src="/space/plan-calendar.webp" width="1300" height="1300" alt="" fetchPriority="high" />
        {size > 0 && time !== undefined && (
          <span className="finish-front" style={{ transform: laidOn(size) }}>
            <Sheet time={time} note={note} />
            {pages.old && <Sheet key={pages.old.time} {...pages.old} data-torn onAnimationEnd={() => setPages((all) => ({ ...all, old: null }))} />}
          </span>
        )}
      </div>
    </div>
  );
}
