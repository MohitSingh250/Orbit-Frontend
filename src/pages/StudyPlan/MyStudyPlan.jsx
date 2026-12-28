import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Trophy } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { plural } from "../../utils/format";
import { planEnd, planProgress, todayName, WEEKDAYS } from "../../utils/plans";

/** One plan: how far it is, what today asks for, and when it is done at the chosen pace. */
function OngoingPlan({ progress }) {
  const plan = progress.planId;
  if (!plan) return null;
  const { solved, total, nextLink } = planProgress(progress);
  const { daysOfWeek: days = [], problemsPerDay: pace = 1 } = progress.schedule || {};
  const today = todayName();
  const { until } = planEnd(total - solved, pace, days);

  return (
    <li className="card p-5 flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <OrbitRing value={total ? solved / total : 0} size={60} color="var(--color-success)" label={`${solved} of ${total} solved`}>
          <span className="text-sm font-bold">{total ? Math.round((solved / total) * 100) : 0}%</span>
        </OrbitRing>
        <div className="min-w-0">
          <h3 className="text-lg leading-snug"><Link to={`/study-plan/${plan._id}`} className="hover:text-brand-text transition-colors">{plan.title}</Link></h3>
          <p className="text-sm text-muted">{solved} of {plural(total, "problem")} solved</p>
        </div>
      </div>
      {days.length > 0 && (
        <ul aria-label="Days with problems" className="flex justify-between gap-1 max-w-[340px]">
          {WEEKDAYS.map(([id, name]) => {
            const on = days.includes(id);
            return (
              <li key={id} aria-label={`${name}${on ? "" : ", free"}`} aria-current={id === today ? "date" : undefined} className="flex flex-col items-center gap-1.5 aria-[current]:after:w-1.5 aria-[current]:after:h-1.5 aria-[current]:after:rounded-full aria-[current]:after:bg-brand">
                <span aria-hidden="true" className={`bubble !w-8 !h-8 !text-xs ${on ? "!bg-ink !border-ink !text-canvas" : "!border-line"}`}>{name[0]}</span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-auto pt-4 border-t border-line-soft flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <p className="text-sm text-muted"><b className="block font-semibold text-ink">{!days.length || days.includes(today) ? `Today: ${plural(Math.min(pace, total - solved), "problem")}` : "Today is free"}</b>{total > solved && `Done around ${until}`}</p>
        <Link to={nextLink} className="btn btn-primary">{solved ? "Continue" : "Start"} <ArrowRight size={16} /></Link>
      </div>
    </li>
  );
}

export default function MyStudyPlan() {
  const [plans, setPlans] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const ongoing = plans.filter((p) => !p.isCompleted);
  const completed = plans.filter((p) => p.isCompleted && p.planId);

  useEffect(() => {
    api.get("/study-plans/my")
      .then((res) => setPlans(res.data))
      .catch((err) => {
        console.error(err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <Page title="My study plans" back={["All study plans", "/study-plan"]} width="medium">
      {loading ? (
        <CardsSkeleton cards={2} className="grid gap-4 md:grid-cols-2" height="h-[210px]" />
      ) : ongoing.length > 0 ? (
        <ul className="stagger grid gap-4 md:grid-cols-2">{ongoing.map((progress) => <OngoingPlan key={progress._id} progress={progress} />)}</ul>
      ) : (
        <div className="card">
          <EmptyState compact title={failed ? "Could not load your plans" : "No plan in progress"} text={failed ? "Refresh the page to try again." : "Pick a plan and it stays here until you finish it."}>
            {!failed && <Link to="/study-plan" className="btn btn-primary">Browse plans</Link>}
          </EmptyState>
        </div>
      )}
      {completed.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg">Finished</h2>
          <div className="card divide-y divide-line-soft overflow-hidden">
            {completed.map(({ _id, planId, solvedProblems }) => (
              <Link key={_id} to={`/study-plan/${planId._id}`} className="flex items-center gap-4 px-4 py-4 hover:bg-fill/60 transition-colors">
                <Trophy size={19} className="text-medium" />
                <span className="flex-1 min-w-0 font-semibold truncate">{planId.title}</span>
                <span className="text-sm text-faint whitespace-nowrap">{plural(solvedProblems.length, "problem")}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Page>
  );
}
