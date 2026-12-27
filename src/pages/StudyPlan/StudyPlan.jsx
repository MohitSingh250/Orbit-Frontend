import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import OrbitArt from "../../components/ui/OrbitArt";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";
import { planProgress } from "../../utils/plans";
import { topicStyle, topicSubject } from "../../utils/subjects";

const GROUPS = [["Intro", "Start from zero"], ["Challenge", "Challenges"], ["Deep Dive", "One topic in depth"], ["Skills", "Exam skills"]];
const KNOWN = GROUPS.map(([category]) => category);
const SUBJECTS = [["physics", "Physics"], ["chemistry", "Chemistry"], ["maths", "Maths"], ["mixed", "All three subjects"]];
const subjectOf = (plan) => topicSubject(plan.title) || "mixed";

/** The plans a student is in the middle of. One click goes on with the next problem. */
function Ongoing({ entries }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-lg">Go on with your plan</h2>
      <ul className="stagger grid gap-3 sm:grid-cols-2">
        {entries.map((entry) => {
          const { solved, total, nextLink } = planProgress(entry);
          return (
            <li key={entry._id}>
              <Link to={nextLink} className="group card card-link flex items-center gap-4 p-4">
                <OrbitRing value={total ? solved / total : 0} size={52} color="var(--color-success)" label={`${solved} of ${total} solved`}>
                  <span className="text-[13px] font-bold tabular-nums">{total ? Math.round((solved / total) * 100) : 0}%</span>
                </OrbitRing>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{entry.planId.title}</span>
                  <span className="block text-sm text-muted">{solved ? `${solved} of ${plural(total, "problem")} solved` : "Solve the first problem"}</span>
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

function FeaturedCard({ plan, seed }) {
  const { color, Icon } = topicStyle(plan.title);
  return (
    <Link to={`/study-plan/${plan._id}`} className="group card card-link relative overflow-hidden min-h-[190px] p-5 flex flex-col">
      <OrbitArt color={color} seed={seed} />
      <Icon size={24} style={{ color }} aria-hidden="true" />
      <h3 className="relative mt-5 pr-12 text-lg leading-snug">{plan.title}</h3>
      <p className="relative mt-1 text-sm text-muted line-clamp-2">{plan.description}</p>
      <span className="relative mt-auto pt-4 flex items-center justify-between text-sm">
        <span className="text-faint">{plan.totalProblems > 0 && plural(plan.totalProblems, "problem")}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold">Open <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>
      </span>
    </Link>
  );
}

function PlanRow({ plan }) {
  const { color, Icon } = topicStyle(plan.title);
  return (
    <Link to={`/study-plan/${plan._id}`} className="group flex items-center gap-4 px-4 py-4 hover:bg-fill/60 transition-colors">
      <Icon size={20} style={{ color }} className="shrink-0" aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className="block font-semibold truncate">{plan.title}</span>
        <span className="block text-sm text-muted truncate">{plan.description}</span>
      </span>
      {plan.totalProblems > 0 && <span className="hidden sm:block text-sm text-faint whitespace-nowrap">{plural(plan.totalProblems, "problem")}</span>}
      <ChevronRight size={17} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export default function StudyPlan() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [mine, setMine] = useState([]);
  const [subject, setSubject] = useState("");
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
  const featured = shown.filter((p) => p.isFeatured);
  const rest = shown.filter((p) => !p.isFeatured);
  const groups = [
    ...GROUPS.map(([category, title]) => [title, rest.filter((p) => p.category === category)]),
    // Plans outside the known groups still need a place on the page.
    [rest.length === shown.length ? "All plans" : "More plans", rest.filter((p) => !KNOWN.includes(p.category))],
  ].filter(([, list]) => list.length > 0);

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
      {subjects.length > 1 && (
        <div role="group" aria-label="Subject" className="flex gap-2 mb-6 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          {[["", "All plans"], ...subjects].map(([id, label]) => <button key={id} type="button" aria-pressed={subject === id} onClick={() => setSubject(id)} className="chip">{label}</button>)}
        </div>
      )}
      {featured.length > 0 && (
        <section key={`featured ${subject}`} className="mb-10">
          <h2 className="mb-4 text-lg">Featured</h2>
          <div className="stagger grid gap-4 sm:grid-cols-2">{featured.map((plan, i) => <FeaturedCard key={plan._id} plan={plan} seed={i} />)}</div>
        </section>
      )}
      {groups.map(([title, list]) => (
        <section key={`${title} ${subject}`} className="mb-10">
          <h2 className="mb-4 text-lg">{title}</h2>
          <div className="stagger card overflow-hidden divide-y divide-line-soft">{list.map((plan) => <PlanRow key={plan._id} plan={plan} />)}</div>
        </section>
      ))}
    </Page>
  );
}
