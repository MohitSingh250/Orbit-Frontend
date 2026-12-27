import { useMemo, useRef, useState } from "react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { shortDate } from "../../utils/format";

const HEIGHT = 128;
const PAD = { left: 6, right: 14, top: 20, bottom: 14 };
const SCHOLAR = 1600; // From this rating on, the best quarter of all players are Scholars
const STEPS = 16;
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/** A soft curve through all points that never swings past them, as short straight pieces with the way flown so far. */
function curve(points) {
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x || 1));
  const lean = points.map((_, i) => {
    const [a, b] = [slopes[i - 1] ?? slopes[i] ?? 0, slopes[i] ?? slopes[i - 1] ?? 0];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const way = [{ ...points[0], length: 0 }];
  const stops = [0];
  for (let i = 1; i < points.length; i += 1) {
    const [from, to] = [points[i - 1], points[i]];
    const width = to.x - from.x;
    for (let n = 1; n <= STEPS; n += 1) {
      const t = n / STEPS;
      const y = (2 * t ** 3 - 3 * t ** 2 + 1) * from.y + (t ** 3 - 2 * t ** 2 + t) * width * lean[i - 1] + (3 * t ** 2 - 2 * t ** 3) * to.y + (t ** 3 - t ** 2) * width * lean[i];
      const x = from.x + width * t;
      const last = way.at(-1);
      way.push({ x, y, length: last.length + Math.hypot(x - last.x, y - last.y) });
    }
    stops.push(way.at(-1).length);
  }
  return { way, stops };
}
const line = (way) => `M${way.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`;

/** The rating as the flight of a planet, one stop for each contest, oldest first. It flies to the contest that is pointed at. */
export default function FlightPath({ history, chosen, onChoose }) {
  const frame = useRef(null);
  const planet = useRef(null);
  const flown = useRef(null);
  const place = useRef(0);
  const width = useWidth(frame);
  const [touched, setTouched] = useState(false);

  const { points, way, stops, scholar } = useMemo(() => {
    const ratings = history.map((h) => h.rating);
    const low = Math.min(...ratings) - 25;
    const best = Math.max(...ratings);
    const high = best < SCHOLAR && best > SCHOLAR - 250 ? SCHOLAR + 20 : best + 25;
    const xOf = (i) => PAD.left + (history.length > 1 ? i / (history.length - 1) : 1) * Math.max(1, width - PAD.left - PAD.right);
    const yOf = (rating) => PAD.top + (1 - (rating - low) / (high - low)) * (HEIGHT - PAD.top - PAD.bottom);
    const list = history.map((h, i) => ({ x: xOf(i), y: yOf(h.rating) }));
    // A single contest still gets a way to fly.
    const curved = curve(list.length > 1 ? list : [{ x: PAD.left, y: list[0].y }, list[0]]);
    return { points: list, ...curved, stops: list.length > 1 ? curved.stops : [curved.stops[1]], scholar: SCHOLAR > low && SCHOLAR < high ? yOf(SCHOLAR) : null };
  }, [history, width]);

  const index = chosen ?? history.length - 1;
  useFrame(frame, ({ passed, still }) => {
    if (!flown.current) return; // Not measured yet
    const target = stops[index];
    const whole = way.at(-1).length || 1;
    // The first flight takes a moment; after that the planet hurries.
    place.current = still ? target : place.current + (target - place.current) * Math.min(1, passed * (touched ? 9 : 2.6));
    if (Math.abs(target - place.current) < 0.2) place.current = target;
    const next = Math.max(1, way.findIndex((p) => p.length >= place.current - 0.001));
    const [a, b] = [way[next - 1], way[next]];
    const t = Math.min(1, (place.current - a.length) / (b.length - a.length || 1));
    planet.current.setAttribute("transform", `translate(${(a.x + (b.x - a.x) * t).toFixed(2)} ${(a.y + (b.y - a.y) * t).toFixed(2)})`);
    flown.current.setAttribute("stroke-dasharray", `${place.current / whole} 2`);
  });

  const choose = (i) => {
    setTouched(true);
    onChoose(i);
  };
  const point = (e) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    choose(points.reduce((best, p, i) => (Math.abs(p.x - x) < Math.abs(points[best].x - x) ? i : best), 0));
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") return choose(null);
    const next = { Home: 0, End: history.length - 1 }[e.key] ?? (KEYS[e.key] ? index + KEYS[e.key] : undefined);
    if (next === undefined) return undefined;
    e.preventDefault();
    return choose(Math.min(history.length - 1, Math.max(0, next)));
  };
  const at = history[index];
  const labelRight = Math.abs(points[0].y - scholar) < Math.abs(points.at(-1).y - scholar); // Where the curve is further away

  return (
    <div
      ref={frame} role="slider" tabIndex={0} aria-label="Contest rating over time" aria-valuemin={1} aria-valuemax={history.length} aria-valuenow={index + 1}
      aria-valuetext={`${at.title}, ${shortDate(at.date)}: rating ${at.rating}`} onKeyDown={onKeyDown} onBlur={() => onChoose(null)} className="rounded-lg"
    >
      <svg
        width="100%" height={HEIGHT} fill="none" aria-hidden="true" className="block overflow-visible select-none touch-pan-y cursor-crosshair"
        onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && onChoose(null)}
      >
        <rect width="100%" height={HEIGHT} fill="transparent" />
        {width > 0 && (
          <>
            {scholar !== null && (
              <g>
                <line x1="0" x2={width} y1={scholar} y2={scholar} stroke="var(--gold)" strokeDasharray="3 5" opacity="0.7" />
                <text x={labelRight ? width : 0} textAnchor={labelRight ? "end" : "start"} y={scholar - 6} fontSize="11" fontWeight="600" fill="var(--text-secondary)">Scholar 1,600</text>
              </g>
            )}
            <path d={`${line(way)}L${way.at(-1).x} ${HEIGHT}L${way[0].x} ${HEIGHT}Z`} fill="var(--brand-orange)" opacity="0.07" />
            <path d={line(way)} stroke="var(--text-tertiary)" strokeWidth="1.5" strokeDasharray="1 5" strokeLinecap="round" opacity="0.8" />
            <path ref={flown} d={line(way)} pathLength="1" stroke="var(--brand-orange)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p) => <circle key={p.x} cx={p.x} cy={p.y} r="2.6" fill="var(--bg-secondary)" stroke="var(--brand-orange)" strokeWidth="1.5" />)}
          </>
        )}
        <g ref={planet}>
          <circle r="6" stroke="var(--brand-orange)" strokeWidth="1.5" className="planet-call" />
          <circle r="6.5" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="2.5" />
        </g>
      </svg>
    </div>
  );
}
