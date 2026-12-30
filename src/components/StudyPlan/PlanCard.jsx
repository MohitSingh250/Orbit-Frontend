import { Link } from "react-router-dom";
import { plural } from "../../utils/format";
import { KINDS, planArt, planEnd } from "../../utils/plans";
import { topicStyle } from "../../utils/subjects";

const WEEKS = 24; // The longest plan at one problem a day
const weeksOf = (days) => `calc(${Math.min(1, Math.ceil(days / 7) / WEEKS) * 100}% - 3px)`;

/** A plan with its planet. The line has a short piece for every week that it takes at the chosen pace. */
export default function PlanCard({ plan, pace }) {
  const { color } = topicStyle(plan.title);
  const { days, until } = planEnd(plan.totalProblems, pace);
  return (
    <Link to={`/study-plan/${plan._id}`} state={{ pace }} className="plan-card card card-link group" style={{ "--subject": color }}>
      <img src={`/space/${planArt(plan)}.webp`} alt="" loading="lazy" className="plan-card-art" />
      <span className="relative flex-1 flex flex-col p-5">
        <span className="text-[13px] text-faint">{KINDS[plan.category] || plan.category}</span>
        <h3 className="mt-1 max-w-[62%] text-[19px] leading-[1.2] text-balance">{plan.title}</h3>
        <span className="mt-2 mb-5 max-w-[66%] text-sm text-muted text-pretty line-clamp-3">{plan.description}</span>
        {plan.totalProblems > 0 && (
          <span className="mt-auto">
            <span className="weeks" aria-hidden="true"><span style={{ width: weeksOf(days) }} /></span>
            <span className="mt-2.5 flex flex-wrap justify-between gap-x-3 text-[13px] text-muted">
              <span>{plural(plan.totalProblems, "problem")}</span>
              <span><b className="font-semibold text-ink tabular-nums">{plural(days, "day")}</b>, until {until}</span>
            </span>
          </span>
        )}
      </span>
    </Link>
  );
}
