import { useState } from "react";
import { planEnd } from "../../utils/plans";
import { questionsIn, TIMES } from "../../utils/practice";
import { estimate, marksFor, percentileForRank, rankText } from "../../utils/rank";
import { LEVELS } from "../../utils/rating";
import { medalOf } from "../../utils/medals";
import Hourglass from "../Practice/Hourglass";
import { KEY } from "../Premium/key";
import World from "../Quest/World";
import SlideRule from "../Rank/SlideRule";
import Calendar from "../StudyPlan/Calendar";
import "../StudyPlan/plans.css";
import SmallDial from "../Syllabus/SmallDial";
import "../Syllabus/dial.css";
import TurnPicture from "../ui/TurnPicture";

const [CHAPTERS, MARKS, SPRINT, GOAL] = [54, 300, 165, 10000];
const SHAPES = [["field", "Magnetism"], ["carbon", "Carbon"], ["wave", "Waves"]];

/** One thing on the stage: its picture, the words beside it, and the buttons that change it. */
function Scene({ picture, title, text, choices, chosen, onChoose, flat, label }) {
  return (
    <>
      <div className="show-picture" data-flat={flat || undefined}>{picture}</div>
      <div className="show-words">
        <h2>{title}</h2>
        <p>{text}</p>
        {choices && (
          <div role="group" aria-label={label} className="show-choices">
            {choices.map(([value, name]) => <button key={value} type="button" aria-pressed={value === chosen} onClick={() => onChoose(value)} className="pill">{name}</button>)}
          </div>
        )}
      </div>
    </>
  );
}
const Strong = ({ children }) => <b className="font-semibold text-ink">{children}</b>;

export function Dial() {
  const [done, setDone] = useState(20);
  return (
    <Scene
      picture={<SmallDial value={done / CHAPTERS} color="var(--brand-orange)" className="show-dial" />}
      title="A speedometer for your marks" label="Finished chapters" choices={[10, 20, 30, 40, 54].map((n) => [n, n])} chosen={done} onChoose={setDone}
      text={<>With <Strong>{done} of {CHAPTERS} chapters</Strong> finished, about <Strong>{Math.round((done / CHAPTERS) * MARKS)} of {MARKS} marks</Strong> in JEE Main are ready. Every chapter is a book on your shelf.</>}
    />
  );
}
export function Plan() {
  const [pace, setPace] = useState(3);
  const { last, days } = planEnd(SPRINT, pace);
  return (
    <Scene
      picture={<Calendar date={last} note="JEE Main sprint, last day" className="show-calendar" />} title="A calendar for your plan"
      label="Problems a day" choices={[2, 3, 5, 8, 10].map((n) => [n, n])} chosen={pace} onChoose={setPace}
      text={<>With <Strong>{pace} problems a day</Strong> you finish the JEE Main sprint in <Strong>{days} days</Strong>. The page tears off when you change it.</>}
    />
  );
}
export function Sand() {
  const [minutes, setMinutes] = useState(30);
  const size = questionsIn(minutes);
  return (
    <Scene
      picture={<Hourglass size={size} color="var(--brand-orange)" className="show-world" />} title="An hourglass for a practice set"
      label="Minutes" choices={TIMES.map((n) => [n, n])} chosen={minutes} onChoose={setMinutes}
      text={<>In <Strong>{minutes} minutes</Strong> you can do <Strong>{size} questions</Strong> at the pace of JEE Main.</>}
    />
  );
}
export function Rule() {
  const [marks, setMarks] = useState(150);
  const rank = rankText(estimate(marks));
  return (
    <Scene
      flat picture={<SlideRule marks={marks} goal={{ marks: marksFor(percentileForRank(GOAL)), text: "Top 10,000" }} text={`${marks} marks, rank ${rank}`} onChange={setMarks} />}
      title="A slide rule for your rank" text={<>Pull the scales. <Strong>{marks} marks</Strong> brought the rank <Strong>{rank}</Strong> in JEE Main 2026.</>}
    />
  );
}
export function Worlds() {
  const [kind, setKind] = useState("carbon");
  return (
    <Scene
      picture={<World kind={kind} color="var(--brand-orange)" share={0.7} count={1300} className="show-world" />} title="A world for every quest" label="World"
      choices={SHAPES} chosen={kind} onChoose={setKind} text="Each quest is a world of its own. It lights up level by level, and its islands lead from the first idea to the end."
    />
  );
}
export function Medals() {
  const [id, setId] = useState("legend");
  const level = LEVELS.find((one) => one.id === id);
  return (
    <Scene
      picture={<TurnPicture key={id} item={{ name: `the ${level.name} medal` }} art={medalOf(level)} drag className="show-turn" />} title="Six medals to win" label="Medal"
      choices={LEVELS.map((one) => [one.id, one.name])} chosen={id} onChoose={setId} text={<>Contests move your rating, and the rating brings the medal. <Strong>{level.name}</Strong> starts at {level.from}. Turn it with your mouse or finger.</>}
    />
  );
}
export const Key = () => <Scene picture={<TurnPicture item={{ name: "the key" }} art={KEY} drag className="show-turn" />} title="One key for all of Orbit" text="Premium opens 20 more experiments, advice after every contest and longer practice sets. You can also get it with your OrbitCoins." />;
