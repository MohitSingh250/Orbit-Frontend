import { Suspense, lazy, useRef, useState } from "react";
import useGrow from "../../hooks/useGrow";
import { solvedLevels, solvedSubjects, weekday } from "../../utils/solved";
import Bar from "../ui/Bar";
import { Beside, Subjects } from "./solved/Parts";

/** Without a picture, when its file cannot be loaded: one bar for each level. */
const Plain = ({ levels, subjects, mine, ...rest }) => (
  <>
    <Beside levels={levels} {...rest}>
      <div aria-hidden="true" className="space-y-4 @lg:space-y-[55px] @lg:px-6">{levels.map((l) => <Bar key={l.id} value={l.share} color={`var(--color-${l.id})`} />)}</div>
    </Beside>
    <Subjects subjects={subjects} mine={mine} />
  </>
);
const picture = (load) => lazy(() => load().catch(() => ({ default: Plain })));

// One picture for each day of the week, from Sunday. The days are named after the sun, the moon and five planets, and so are the pictures.
const WEEK = [
  picture(() => import("./solved/SolarSystem")),
  picture(() => import("./solved/DayAndNight")),
  picture(() => import("./solved/HalfPlanet")),
  picture(() => import("./solved/Comets")),
  picture(() => import("./solved/Mosaic")),
  picture(() => import("./solved/Gyroscope")),
  picture(() => import("./solved/RingedPlanet")),
];

/** The solved problems and the subjects of a student. The picture changes every day at midnight in India. */
export default function SolvedCard({ data, mine }) {
  const card = useRef(null);
  const [today] = useState(weekday);
  const [focus, setFocus] = useState(null); // the level that somebody points at
  const grown = useGrow(card);
  const Picture = WEEK[today];
  const pointAt = (id) => ({ onPointerEnter: () => setFocus(id), onPointerLeave: () => setFocus(null), onFocus: () => setFocus(id), onBlur: () => setFocus(null) });
  return (
    <section ref={card} aria-label="Solved problems" className="card @container min-w-0 p-5 flex flex-col [&>:first-child]:flex-1">
      <Suspense fallback={<div className="min-h-[340px]" />}>
        <Picture
          total={data.totalSolved || 0} accuracy={data.accuracy || 0} levels={solvedLevels(data)} subjects={solvedSubjects(data)} mine={mine}
          grown={grown} focus={focus} pointAt={pointAt} toneOf={(id) => (focus && focus !== id ? "#444" : "#fff")}
        />
      </Suspense>
    </section>
  );
}
