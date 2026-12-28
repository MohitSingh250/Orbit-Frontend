import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Pace from "../../components/StudyPlan/Pace";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";
import { planEnd, planProgress } from "../../utils/plans";
import { topicStyle, topicSubject } from "../../utils/subjects";

const KINDS = { Intro: "Start from zero", Challenge: "Challenge", "Deep Dive": "One topic in depth", Skills: "Exam skills" };
const ORDER = Object.keys(KINDS);
const SUBJECTS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Maths"], ["mixed", "All three subjects"]];
const subjectOf = (plan) => topicSubject(plan.title) || "mixed";
const WEEKS = 24; // The longest plan at one problem a day

/** The plans a student is in the middle of. One click goes on with the next problem. */
function Ongoing({ entries }) {
  return (
    <section className="mb-7">
      <h2 className="mb-3 text-lg">Go on with your plan</h2>
      <ul className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {entries.map((entry) => {
          const { solved, total, nextLink } = planProgress(entry);
          return (
            <li key={entry._id}>
              <Link to={nextLink} className="group card card-link flex items-center gap-3.5 p-3.5">
                <OrbitRing value={total ? solved / total : 0} size={48} color="var(--color-success)" label={`${solved} of ${total} solved`}>
                  <span className="text-[13px] font-bold tabular-nums">{total ? Math.round((solved / total) * 100) : 0}%</span>
                </OrbitRing>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{entry.planId.title}</span>
                  <span className="block text-sm text-muted truncate">{solved ? `${solved} of ${plural(total, "problem")} solved` : "Solve the first problem"}</span>
                </span>
                <ArrowRight size={17} className="shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** One plan. The line has a short piece for every week that it takes at the chosen pace. */
function PlanCard({ plan, pace }) {
  const { color, Icon } = topicStyle(plan.title);
  const { days, until } = planEnd(plan.totalProblems, pace);
  return (
    <Link to={`/study-plan/${plan._id}`} state={{ pace }} className="card card-link h-full flex flex-col p-4 sm:p-5">
      <span className="flex items-start gap-3">
        <Icon size={20} style={{ color }} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0">
          <h3 className="text-[17px] leading-snug">{plan.title}</h3>
          <span className="block text-[13px] text-faint">{KINDS[plan.category] || plan.category}</span>
        </span>
      </span>
      <span className="mt-2.5 mb-4 text-sm text-muted text-pretty line-clamp-2">{plan.description}</span>
      {plan.totalProblems > 0 && (
        <span className="mt-auto">
          <span className="weeks" aria-hidden="true"><span style={{ width: `calc(${Math.min(1, Math.ceil(days / 7) / WEEKS) * 100}% - 3px)` }} /></span>
          <span className="mt-2 flex flex-wrap justify-between gap-x-3 text-[13px] text-muted">
            <span>{plural(plan.totalProblems, "problem")}</span>
            <span><b className="font-semibold text-ink tabular-nums">{plural(days, "day")}</b>, until {until}</span>
          </span>
        </span>
      )}
    </Link>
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
  const groups = [["Featured", shown.filter((p) => p.isFeatured)], [rest.length === shown.length ? "All plans" : "More plans", rest]].filter(([, list]) => list.length > 0);

  return (
    <Page
      title="Study plans" description="A fixed list of problems in a sensible order, at the pace you choose."
      actions={<Link to="/study-plan/my" className="btn btn-secondary">My plans</Link>}
    >
      {loading && <CardsSkeleton cards={6} height="h-[190px]" />}
      {!loading && plans.length === 0 && (
        <EmptyState compact title={failed ? "Could not load study plans" : "No study plans yet"} text={failed ? "Refresh the page to try again." : "New plans appear here."} />
      )}
      {mine.length > 0 && <Ongoing entries={mine} />}
      {plans.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-line-soft py-3">
          {subjects.length > 1 && (
            <div role="group" aria-label="Subject" className="flex gap-2 overflow-x-auto no-scrollbar max-sm:-mx-4 max-sm:px-4">
              {[["", "All plans"], ...subjects].map(([id, label]) => <button key={id} type="button" aria-pressed={subject === id} onClick={() => setSubject(id)} className="chip">{label}</button>)}
            </div>
          )}
          <div className="flex items-center gap-3 text-sm text-muted">If I solve <Pace value={pace} onChange={setPace} /> problems a day</div>
        </div>
      )}
      {groups.map(([title, list]) => (
        <section key={`${title} ${subject}`} className="mb-8">
          <h2 className="mb-3 text-lg">{title}</h2>
          <ul className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map((plan) => <li key={plan._id}><PlanCard plan={plan} pace={pace} /></li>)}</ul>
        </section>
      ))}
    </Page>
  );
}
