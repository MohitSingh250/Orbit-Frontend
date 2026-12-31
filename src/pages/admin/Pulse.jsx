import { useState } from "react";
import Skeleton from "../../components/ui/Skeleton";
import { amount } from "../../utils/admin";
import ActivityChart from "./ActivityChart";
import { Change } from "./Figures";

const PARTS = [["active", "Active students", "Students who answered a question or started a contest"], ["users", "New users"], ["submissions", "Answers"]];
const NOW = "var(--brand-orange)";
const BEFORE = "color-mix(in srgb, var(--brand-orange) 42%, var(--bg-secondary))";
const EARLIER = "color-mix(in srgb, var(--text-tertiary) 34%, var(--bg-secondary))";

/** The last 7 days in three figures. The chosen one opens its days below, where the 7 days have the full colour. */
export default function Pulse({ week, activity = [] }) {
  const [chosen, setChosen] = useState("active");
  const known = PARTS.filter(([key]) => key in (activity[0] || {}));
  const part = known.find(([key]) => key === chosen) || known[0];
  const tone = (i) => (i >= activity.length - 7 ? NOW : i >= activity.length - 14 ? BEFORE : EARLIER);
  return (
    <section aria-label="The last 7 days" className="adm-pulse">
      <div className="adm-pulse-tabs">
        {PARTS.map(([key, name, meaning]) => (
          <button key={key} title={meaning} type="button" aria-pressed={part?.[0] === key} disabled={!known.some(([id]) => id === key)} onClick={() => setChosen(key)}>
            <span className="max-w-full truncate text-sm text-muted max-sm:text-[13px] max-sm:tracking-tight">{name}</span>
            <strong>{week ? amount(week[key]?.now) : <Skeleton className="my-1.5 h-7 w-20" />}</strong>
            <span className="text-[13px] min-h-5">{week && <Change week={week[key]} />}</span>
          </button>
        ))}
      </div>
      {part
        ? <ActivityChart key={part[0]} title={part[1]} bare data={activity} series={[part.slice(0, 2)]} tone={tone} legend={[[NOW, "Last 7 days"], [BEFORE, "The week before"]]} height="h-56" />
        : <div className="p-6"><Skeleton className="h-60 w-full" /></div>}
    </section>
  );
}
