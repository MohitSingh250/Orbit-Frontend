import { useRef } from "react";
import { Link } from "react-router-dom";
import useMediaQuery from "../../hooks/useMediaQuery";
import useWidth from "../../hooks/useWidth";
import { CHAPTERS, chapterLink, problemsIn } from "./chapters";
import Globe from "./Globe";
import { LARGE, WIDE } from "./look";
import useArrive from "./useArrive";
import useChapter from "./useChapter";
import { Contents, Drawing, Title } from "./WorldParts";

const [LINE, BALL, LEFT, PITCH] = [27, 430, 396, Math.tan((12 * Math.PI) / 180)];
const MIDDLE = (CHAPTERS.Physics.length * LINE) / 2;
const ROWS = CHAPTERS.Physics.map((c, i) => ({ ...c, off: i * LINE + LINE / 2 - MIDDLE }));

/** A line of the same latitude on the ball, from its left edge to the middle. `at` is the height at the edge, from -1 to 1 (down). */
function latitude(at) {
  const points = [];
  for (let z = 0; z < 1; z += 0.025) {
    const y = at + z * PITCH;
    const x2 = 1 - y * y - z * z;
    if (x2 < 0.02) break;
    points.push(`${(-Math.sqrt(x2)).toFixed(4)} ${y.toFixed(4)}`);
  }
  return `M${points.join("L")}`;
}
const LATITUDES = ROWS.map(({ id, off }) => [id, latitude(off / BALL)]);

/** Physics as a planet at the edge of the window. Every line of its contents page ends at the ball and goes on as a line around it. */
export default function Physics({ info, count }) {
  const room = useRef(null);
  const box = useRef(null);
  const width = useWidth(box);
  const [id, on] = useChapter("optics");
  useArrive(room);
  const wide = useMediaQuery(LARGE) && width > 0;
  const centre = width + 72;
  const chosen = ROWS.find((c) => c.id === id);

  return (
    <section ref={room} aria-labelledby="physics" className="fp-world">
      <div className={`${WIDE} pt-12 lg:pt-16 pb-8`}>
        <div ref={box} className="relative lg:min-h-[540px]">
          {!wide && width > 0 && <Globe name="physics" x={width + 8} y={34} r={width > 600 ? 150 : 92} />}
          {wide && (
            <Globe name="physics" x={centre} y={MIDDLE} r={BALL} speed={0.035} turns className="fp-from-right">
              <svg viewBox="-1.05 -1.05 2.1 2.1" fill="none" className="fp-lines">
                <defs><linearGradient id="fp-in" gradientUnits="userSpaceOnUse" x1="-1" y1="0" x2="-0.24" y2="0"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
                {LATITUDES.map(([key, d]) => <path key={key} d={d} stroke="url(#fp-in)" data-on={key === id || undefined} />)}
              </svg>
              <span className="fp-satellite" style={{ "--turn": `${-Math.asin(chosen.off / BALL)}rad` }}><img src="/space/fp-moon.webp" alt="" /></span>
            </Globe>
          )}
          <div className="relative lg:w-[352px] lg:min-h-[540px] flex flex-col">
            <Title name="Physics" count={count} chapters={ROWS} />
            <p className="mt-5 max-w-[30ch] lg:max-w-[34ch] text-[15px] leading-relaxed text-muted">More than 1,600 problems have a drawing, and 700 of them move.{width > 600 && " Choose a chapter to try one of them."}</p>
            {width > 600 && <Drawing chapter={chosen} info={info} className="mt-8 lg:mt-auto" />}
          </div>
          {wide ? (
            <ul>
              {ROWS.map((c, i) => (
                <li key={c.id}>
                  <Link
                    to={chapterLink(c.id)} {...on(c.id)} className="fp-entry"
                    style={{ "--tone": "var(--accent-blue)", position: "absolute", left: LEFT, top: i * LINE, height: LINE, width: centre - Math.sqrt(BALL * BALL - c.off * c.off) - LEFT - 24 }}
                  >
                    <span>{c.name}</span><i aria-hidden="true" /><b>{problemsIn(info, c.id)}</b>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Contents chapters={ROWS} info={info} on={width > 600 ? on : undefined} color="var(--accent-blue)" />}
        </div>
      </div>
    </section>
  );
}
