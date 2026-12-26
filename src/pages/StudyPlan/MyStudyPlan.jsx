import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Trophy } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { plural } from "../../utils/format";
import { planProgress } from "../../utils/plans";

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function OngoingPlan({ progress }) {
  const plan = progress.planId;
  if (!plan) return null;
  const { solved, total, nextLink } = planProgress(progress);
  const schedule = progress.schedule || {};
  const days = schedule.daysOfWeek || [];

  return (
    <li className="card p-5 flex flex-wrap items-center gap-x-5 gap-y-4">
      <OrbitRing value={total ? solved / total : 0} size={64} color="var(--color-success)" label={`${solved} of ${total} solved`}>
        <span className="text-sm font-bold">{total ? Math.round((solved / total) * 100) : 0}%</span>
      </OrbitRing>
      <div className="flex-1 min-w-[200px]">
        <h3 className="text-lg leading-snug"><Link to={`/study-plan/${plan._id}`} className="hover:text-brand-text transition-colors">{plan.title}</Link></h3>
        <p className="text-sm text-muted">{solved} of {plural(total, "problem")} solved</p>
        {days.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-muted">
            <span className="flex gap-1" role="img" aria-label={`Every ${days.join(", ")}`}>
              {DAYS.map((day) => <span key={day} className={`bubble !w-6 !h-6 !text-[11px] ${days.includes(day) ? "!bg-ink !border-ink !text-canvas" : "!border-line"}`}>{day[0]}</span>)}
            </span>
            {schedule.problemsPerDay} a day
          </div>
        )}
      </div>
      <Link to={nextLink} className="btn btn-primary">{solved ? "Continue" : "Start"} <ArrowRight size={16} /></Link>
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
    <Page title="My study plans" back={["All study plans", "/study-plan"]} width="narrow">
      {loading ? (
        <CardsSkeleton cards={2} className="grid gap-4" height="h-32" />
      ) : ongoing.length > 0 ? (
        <ul className="stagger grid gap-4">{ongoing.map((progress) => <OngoingPlan key={progress._id} progress={progress} />)}</ul>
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
