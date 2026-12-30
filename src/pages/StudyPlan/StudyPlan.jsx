import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Pace from "../../components/StudyPlan/Pace";
import PlanCard, { PlanRow } from "../../components/StudyPlan/PlanCard";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";
import { KINDS, planProgress } from "../../utils/plans";
import { topicSubject } from "../../utils/subjects";

const ORDER = Object.keys(KINDS);
const SUBJECTS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Maths"], ["mixed", "All three subjects"]];
const subjectOf = (plan) => topicSubject(plan.title) || "mixed";

/** The plans a student is in the middle of. One click goes on with the next problem. */
function Ongoing({ entries }) {
  return (
    <section aria-label="Go on with your plan" className="mb-7">
      <ul className="stagger grid gap-3.5 grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))]">
        {entries.map((entry) => {
          const { solved, total, nextLink } = planProgress(entry);
          return (
            <li key={entry._id}>
              <Link to={nextLink} className="group card card-link flex items-center gap-4 p-4">
                <OrbitRing value={total ? solved / total : 0} size={54} color="var(--color-success)" label={`${solved} of ${total} solved`}>
                  <span className="text-[13px] font-bold tabular-nums">{total ? Math.round((solved / total) * 100) : 0}%</span>
                </OrbitRing>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{entry.planId.title}</span>
                  <span className="block text-sm text-muted truncate">{solved ? `${solved} of ${plural(total, "problem")} solved` : "Solve the first problem"}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text">{solved ? "Continue" : "Start"} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function StudyPlan() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [mine, setMine] = useState([]);
  const [subject, setSubject] = useState("");
  const [pace, setPace] = useState(3);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get("/study-plans")
      .then((res) => setPlans(res.data))
      .catch((err) => {
        console.error(err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    api.get("/study-plans/my")
      .then((res) => current && setMine(res.data.filter((entry) => entry.planId && !entry.isCompleted)))
      .catch((err) => console.error("Could not load your plans:", err));
    return () => {
      current = false;
    };
  }, [userId]);

  const subjects = SUBJECTS.filter(([id]) => plans.some((p) => subjectOf(p) === id));
  const shown = plans.filter((p) => !subject || subjectOf(p) === subject);
  const rest = shown.filter((p) => !p.isFeatured).sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  const featured = shown.filter((p) => p.isFeatured);

  return (
    <Page
      title="Study plans" description="A fixed list of problems in a sensible order, at the pace you choose."
      actions={<Link to="/study-plan/my" className="btn btn-secondary">My plans</Link>} width="full"
    >
      {loading && <CardsSkeleton cards={6} height="h-[230px]" />}
      {!loading && plans.length === 0 && (
        <EmptyState compact title={failed ? "Could not load study plans" : "No study plans yet"} text={failed ? "Refresh the page to try again." : "New plans appear here."} />
      )}
      {mine.length > 0 && <Ongoing entries={mine} />}
      {plans.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {subjects.length > 1 && (
            <div role="group" aria-label="Subject" className="flex gap-2 overflow-x-auto no-scrollbar max-sm:-mx-4 max-sm:px-4">
              {[["", "All plans"], ...subjects].map(([id, label]) => <button key={id} type="button" aria-pressed={subject === id} onClick={() => setSubject(id)} className="pill">{label}</button>)}
            </div>
          )}
          <div className="flex items-center gap-3 text-sm text-muted">If I solve <Pace value={pace} onChange={setPace} /> problems a day</div>
        </div>
      )}
      {featured.length > 0 && <ul key={`featured ${subject}`} aria-label="Featured" className="stagger grid gap-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))]">{featured.map((plan) => <li key={plan._id}><PlanCard plan={plan} pace={pace} /></li>)}</ul>}
      {rest.length > 0 && (
        <section key={`more ${subject}`} className="mt-8">
          {featured.length > 0 && <h2 className="mb-3 text-lg">More plans</h2>}
          <ul className="rows stagger">{rest.map((plan) => <li key={plan._id}><PlanRow plan={plan} pace={pace} /></li>)}</ul>
        </section>
      )}
    </Page>
  );
}
