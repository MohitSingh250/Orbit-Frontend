import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpenCheck, CalendarRange, Hourglass, KeyRound, Map, Medal, Ruler } from "lucide-react";
import { Dial, Key, Medals, Plan, Rule, Sand, Worlds } from "./tryouts";
import "./news.css";

/** What can be tried on the page "What's new": [id, name, sign, the scene, where it leads, the words of the link]. */
const TRYOUTS = [
  ["rank", "Rank estimator", Ruler, Rule, "/rank-estimator", "Open the slide rule"],
  ["plans", "Study plans", CalendarRange, Plan, "/study-plan", "Choose your last day"],
  ["syllabus", "Syllabus", BookOpenCheck, Dial, "/syllabus", "See the bookshelf"],
  ["practice", "Practice sets", Hourglass, Sand, "/practice", "Start a practice set"],
  ["quests", "Quests", Map, Worlds, "/quest", "See all quests"],
  ["medals", "Level medals", Medal, Medals, "/contests", "Go to the contests"],
  ["premium", "Orbit Premium", KeyRound, Key, "/premium", "See what it opens"],
];

/** The new things of Orbit on a stage. One stands in the light and can be tried, the others wait beside it. */
export default function Stage() {
  const [chosen, setChosen] = useState(TRYOUTS[0][0]);
  const [, , , Scene, to, action] = TRYOUTS.find(([id]) => id === chosen);
  return (
    <section aria-label="Try it here" className="show">
      <div className="show-grid">
        <div role="group" aria-label="New in Orbit" className="show-list">
          {TRYOUTS.map(([id, name, Icon]) => <button key={id} type="button" aria-pressed={id === chosen} onClick={() => setChosen(id)}><Icon size={19} aria-hidden="true" />{name}</button>)}
        </div>
        <div key={chosen} className="show-scene">
          <Scene />
          <Link to={to} className="btn btn-primary btn-lg show-link">{action} <ArrowRight size={18} /></Link>
        </div>
      </div>
    </section>
  );
}
