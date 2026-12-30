import { useRef } from "react";
import { Link } from "react-router-dom";
import useFrame from "../../hooks/useFrame";
import useMediaQuery from "../../hooks/useMediaQuery";
import useWidth from "../../hooks/useWidth";
import { CHAPTERS, chapterLink, problemsIn } from "./chapters";
import Globe from "./Globe";
import { LARGE, WIDE } from "./look";
import { BALL, moonAt, nameAt, reachIn, RISE, SLOPE } from "./ring";
import useArrive from "./useArrive";
import useChapter from "./useChapter";
import { Contents, Drawing, Title } from "./WorldParts";

const FIRST = "permutations-combinations";
const ALL = CHAPTERS.Maths.map((c) => ({ ...c, lines: c.name.length > 12 ? c.name.split(/ (?=\S+$)/) : [c.name] })); // A long name takes two lines
const STEP = (2 * Math.PI) / ALL.length;
const FRONT = 0.74; // The angle of the best place: at the front, on the right
const placeOf = (id) => FRONT - ALL.findIndex((c) => c.id === id) * STEP;
const LEAN = `rotate(${(SLOPE * 180) / Math.PI})`;

const Ring = ({ level, children }) => <svg aria-hidden="true" viewBox="-560 -260 1120 520" width="1120" height="520" fill="none" className="fp-ring-line" style={{ zIndex: level }}><g transform={LEAN}>{children}</g></svg>;

/** Maths as a planet with all chapters on one ring. The ring turns slowly, and it can be turned by hand. */
export default function Maths({ info, count }) {
  const room = useRef(null);
  const box = useRef(null);
  const stage = useRef(null);
  const width = useWidth(box);
  const [id, on] = useChapter(FIRST);
  const turn = useRef({ at: placeOf(FIRST), speed: 0, hand: null, moved: false, held: false, goal: null }).current;
  useArrive(room);
  const wide = useMediaQuery(LARGE) && width > 0;
  const reach = reachIn(width);
  const down = wide ? Math.max(0, (1096 - width) * 0.22) : 0; // A narrower ring needs more room under the title
  const sizeOf = (chapter) => {
    const problems = problemsIn(info, chapter.id);
    return problems ? Math.min(24, Math.max(14, problems + 2)) : 17;
  };

  useFrame(box, ({ passed, still }) => {
    if (!stage.current) return;
    if (turn.goal !== null) {
      const way = turn.goal - turn.at;
      turn.at += still ? way : way * Math.min(1, passed * 5);
      if (Math.abs(way) < 0.002) turn.goal = null;
    } else if (!still && !turn.hand) {
      turn.speed += ((turn.held ? 0 : 0.045) - turn.speed) * Math.min(1, passed * 3);
      turn.at += turn.speed * passed;
    }
    const moons = [...stage.current.querySelectorAll("[data-moon]")];
    const sizes = moons.map(({ lastChild }) => [lastChild.offsetWidth, lastChild.offsetHeight]); // All of them first: reading between the changes is slow
    moons.forEach((moon, i) => {
      const a = turn.at + i * STEP;
      const { x, y, near } = moonAt(a, reach);
      const back = near < 0.5;
      moon.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      moon.style.zIndex = back ? 0 : 3;
      moon.style.setProperty("--scale", (0.62 + 0.38 * near).toFixed(3));
      moon.style.setProperty("--near", (0.35 + 0.65 * near).toFixed(3));
      // The words stand on the outer side of the moon, and glide from side to side as it goes round.
      const name = moon.lastChild;
      const [w, h] = sizes[i];
      const [nx, ny] = nameAt(a, sizeOf(ALL[i]), w, h);
      name.style.transform = `translate(${(nx - w / 2).toFixed(1)}px, ${(ny - h / 2).toFixed(1)}px)`;
      // Words that would go behind the planet fade out before they touch it.
      const gap = Math.hypot(Math.max(0, Math.abs(x + nx) - w / 2), Math.max(0, Math.abs(y + ny) - h / 2)) - BALL;
      name.toggleAttribute("data-over", !back && gap < 0);
      name.style.opacity = back ? Math.min(1, Math.max(0, gap / 22)) : 1;
    });
  });

  const hand = {
    onPointerDown: (e) => {
      turn.moved = false;
      if (e.pointerType !== "touch" && e.button === 0) turn.hand = { x: e.clientX, at: turn.at };
    },
    onPointerMove: (e) => {
      if (!turn.hand) return;
      const by = e.clientX - turn.hand.x;
      if (Math.abs(by) > 4) turn.moved = true;
      if (turn.moved) turn.at = turn.hand.at - by / reach;
    },
    onPointerUp: () => {
      turn.hand = null;
    },
    onPointerLeave: () => {
      turn.hand = null;
    },
    onClickCapture: (e) => {
      if (turn.moved) e.preventDefault(); // The end of a turn is not a click
      turn.moved = false;
    },
  };

  /** The mouse stops the ring. A chapter that is reached with the keyboard comes to the front, because it can be behind the planet. */
  const hold = (chapter) => {
    const choose = on(chapter);
    return {
      ...choose,
      onPointerEnter: (e) => {
        turn.held = e.pointerType !== "touch";
        choose.onPointerEnter(e);
      },
      onPointerLeave: () => {
        turn.held = false;
      },
      onFocus: (e) => {
        choose.onFocus();
        if (!e.currentTarget.matches(":focus-visible")) return;
        turn.held = true;
        const way = (placeOf(chapter) - turn.at) % (2 * Math.PI);
        turn.goal = turn.at + (Math.abs(way) > Math.PI ? way - Math.sign(way) * 2 * Math.PI : way);
      },
      onBlur: () => {
        turn.held = false;
      },
    };
  };

  return (
    <section ref={room} aria-labelledby="maths" className="fp-world">
      <div className={`${WIDE} pt-8 pb-6`}>
        <div ref={box} className="relative" style={wide ? { minHeight: 680 + down * 1.5 } : undefined}>
          {!wide && width > 0 && <Globe name="maths" x={width + (width > 600 ? -90 : 8)} y={width > 600 ? 110 : 34} r={width > 600 ? 130 : 92} />}
          <Title name="Maths" count={count} chapters={ALL} stacked={wide} />
          {wide && (
            <div ref={stage} className="fp-ring" style={{ top: 250 + down }} {...hand}>
              <Ring level={0}><ellipse rx={reach} ry={RISE} /><ellipse rx={reach - 9} ry={RISE - 4} opacity="0.45" /></Ring>
              <Globe name="maths" x={0} y={0} r={BALL} speed={0.07} turns className="fp-globe" />
              <Ring level={2}><path d={`M${-reach} 0A${reach} ${RISE} 0 0 0 ${reach} 0`} /><path d={`M${9 - reach} 0A${reach - 9} ${RISE - 4} 0 0 0 ${reach - 9} 0`} opacity="0.45" /></Ring>
              {ALL.map((c, i) => (
                <Link key={c.id} data-moon to={chapterLink(c.id)} draggable="false" {...hold(c.id)} className="fp-orbiter" style={{ "--size": `${sizeOf(c)}px`, "--spin": `${((i * 53) % 44) - 22}deg` }}>
                  <img src="/space/fp-moon.webp" alt="" draggable="false" />
                  <span className="fp-orbiter-name"><b>{c.lines[0]}{c.lines[1] && <> <br />{c.lines[1]}</>}</b><span>{problemsIn(info, c.id)}</span></span>
                </Link>
              ))}
            </div>
          )}
          {width > 600 && <Drawing chapter={ALL.find((c) => c.id === id)} info={info} className="fp-beside mt-8 lg:mt-0 lg:absolute lg:right-0 lg:bottom-0 lg:w-[590px]" />}
          {!wide && <Contents chapters={ALL} info={info} on={width > 600 ? on : undefined} color="var(--brand-orange)" />}
        </div>
      </div>
    </section>
  );
}
