import { useRef } from "react";
import { Link } from "react-router-dom";
import useMediaQuery from "../../hooks/useMediaQuery";
import useWidth from "../../hooks/useWidth";
import { CHAPTERS, chapterLink } from "./chapters";
import Globe from "./Globe";
import { LARGE, WIDE } from "./look";
import RingWorld from "./RingWorld";
import useArrive from "./useArrive";
import useChapter from "./useChapter";
import { Drawing, Title } from "./WorldParts";

const ALL = CHAPTERS.Chemistry;
const FIRST = "equilibrium"; // The chapter whose drawing is open at first
const [CORE, TALL] = [292, 556];
const MIDDLE = TALL / 2 + 8;

/** The shells of the atom: [name, radius, chapters]. The chapters are listed in this order. */
const SHELLS = [["Inorganic", 352, ALL.slice(0, 5)], ["Organic", 536, ALL.slice(5, 12)], ["Physical", 722, ALL.slice(12)]];
const MOONS = SHELLS.flatMap(([, r, chapters]) => chapters.map((c, i) => {
  const y = (i - (chapters.length - 1) / 2) * ((TALL - 76) / (chapters.length - 1));
  return { ...c, x: Math.sqrt(r * r - y * y), y: MIDDLE + y };
}));

const GROUPS = Object.fromEntries(SHELLS.flatMap(([name, , chapters]) => chapters.map((c) => [c.id, name])));

/** Chemistry as an atom: the planet is its core, and the chapters stand on three shells. */
function Atom({ info, count }) {
  const room = useRef(null);
  const box = useRef(null);
  const width = useWidth(box);
  const [id, on, choose] = useChapter(FIRST);
  useArrive(room);
  const left = -116 + Math.min(0, width - 1096); // In a narrower window the whole atom moves to the left
  const chosen = ALL.find((c) => c.id === id);
  const shell = SHELLS.findIndex(([, , chapters]) => chapters.includes(chosen));

  return (
    <section ref={room} aria-labelledby="chemistry" className="fp-world">
      <div className={`${WIDE} pt-10 pb-4`}>
        <div ref={box} className="relative min-h-[556px]">
          {width > 0 && (
            <>
              <Globe name="chemistry" x={left} y={MIDDLE} r={CORE} turns className="fp-from-left" />
              <svg aria-hidden="true" viewBox={`0 0 1096 ${TALL}`} width="1096" height={TALL} fill="none" className="fp-shells">
                {SHELLS.map(([name, r], i) => (
                  <g key={name}>
                    <circle cx={left} cy={MIDDLE} r={r} data-on={i === shell || undefined} />
                    <circle r="2.6" className="fp-electron" style={{ offsetPath: `path("M${left} ${MIDDLE - r}a${r} ${r} 0 0 1 0 ${2 * r}a${r} ${r} 0 0 1 0 ${-2 * r}")`, animationDuration: `${26 + i * 9}s`, animationDelay: `${-3.2 - i * 4.1}s` }} />
                  </g>
                ))}
              </svg>
              {SHELLS.map(([name, r]) => <span key={name} className="fp-shell-name" style={{ left: left + Math.sqrt(r * r - 268 * 268) }}>{name}</span>)}
              {MOONS.map((c, i) => (
                <Link key={c.id} to={chapterLink(c.id)} {...on(c.id)} className="fp-moon" style={{ left: left + c.x, top: c.y, "--spin": `${((i * 67) % 40) - 20}deg` }}>
                  <img src="/space/fp-moon.webp" alt="" />
                  <span>{c.name}</span>
                </Link>
              ))}
            </>
          )}
          <div className="absolute inset-y-0 right-0 w-[312px] flex flex-col">
            <Title name="Chemistry" count={count} chapters={ALL} />
            <ul className="mt-4">
              {SHELLS.map(([name, , chapters], i) => (
                <li key={name}>
                  <button type="button" onClick={() => choose(chapters[(chapters.indexOf(chosen) + 1) % chapters.length].id)} aria-pressed={i === shell} data-on={i === shell || undefined} className="fp-entry w-full" style={{ "--tone": "var(--accent-purple)", height: 31 }}>
                    <span>{name}</span><i aria-hidden="true" /><b>{chapters.length} chapters</b>
                  </button>
                </li>
              ))}
            </ul>
            <Drawing chapter={chosen} info={info} className="fp-early mt-auto" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Chemistry(props) {
  return useMediaQuery(LARGE) ? <Atom {...props} /> : <RingWorld name="Chemistry" first={FIRST} tone="var(--accent-purple)" groups={GROUPS} {...props} />;
}
