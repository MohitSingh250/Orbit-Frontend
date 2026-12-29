import { Link } from "react-router-dom";
import { seen } from "../../../utils/solved";
import Globe from "./Globe";
import { Subjects, Total } from "./Parts";

/** Monday, the day of the moon: three planets with day and night. The part in the sunlight is what is solved. */
export default function DayAndNight({ total, levels, subjects, accuracy, grown, focus, pointAt, mine }) {
  return (
    <>
      <div className="grid grid-cols-1 items-center gap-x-4 gap-y-6 @lg:grid-cols-[118px_minmax(0,1fr)] @2xl:grid-cols-[128px_minmax(0,1fr)]">
        <Total total={total} levels={levels} accuracy={accuracy} />
        <ul className="grid grid-cols-[224fr_224fr_350fr]">
          {levels.map((l) => (
            <li key={l.id} className={`transition-opacity ${focus && focus !== l.id ? "opacity-45" : ""}`}>
              <Link to={`/problems?difficulty=${l.id}`} {...pointAt(l.id)} className="block text-center">
                <Globe level={l.id} lit={seen(l.share, 0.04) * grown} />
                <span className="mt-1 block text-[15px] font-semibold">{l.name}</span>
                <span className="text-sm text-muted"><b className="font-semibold text-ink">{l.solved}</b> of {l.all}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-center text-[13px] text-faint @lg:text-right">The part in the sunlight is solved</p>
      <Subjects subjects={subjects} mine={mine} bars />
    </>
  );
}
