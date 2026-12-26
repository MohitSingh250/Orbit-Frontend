import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import OrbitArt from "../../components/ui/OrbitArt";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { plural } from "../../utils/format";
import { topicStyle } from "../../utils/subjects";

const GROUPS = [["Intro", "Start from zero"], ["Challenge", "30-day challenges"], ["Deep Dive", "One topic in depth"]];
const KNOWN = GROUPS.map(([category]) => category);

function FeaturedCard({ plan, seed }) {
  const { color, Icon } = topicStyle(plan.title);
  return (
    <Link to={`/study-plan/${plan._id}`} className="card card-link relative overflow-hidden min-h-[190px] p-5 flex flex-col">
      <OrbitArt color={color} seed={seed} />
      <Icon size={24} style={{ color }} aria-hidden="true" />
      <h3 className="relative mt-5 pr-12 text-lg leading-snug">{plan.title}</h3>
      <p className="relative mt-1 text-sm text-muted line-clamp-2">{plan.description}</p>
      <span className="relative mt-auto pt-4 flex items-center justify-between text-sm">
        <span className="text-faint">{plan.totalProblems > 0 && plural(plan.totalProblems, "problem")}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold">Open <ArrowRight size={15} /></span>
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

  const featured = plans.filter((p) => p.isFeatured);
  const rest = plans.filter((p) => !p.isFeatured);
  const groups = [
    ...GROUPS.map(([category, title]) => [title, rest.filter((p) => p.category === category)]),
    // Plans outside the known groups still need a place on the page.
    [rest.length === plans.length ? "All plans" : "More plans", rest.filter((p) => !KNOWN.includes(p.category))],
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
      {featured.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg">Featured</h2>
          <div className="grid gap-4 sm:grid-cols-2">{featured.map((plan, i) => <FeaturedCard key={plan._id} plan={plan} seed={i} />)}</div>
        </section>
      )}
      {groups.map(([title, list]) => (
        <section key={title} className="mb-10">
          <h2 className="mb-4 text-lg">{title}</h2>
          <div className="card overflow-hidden divide-y divide-line-soft">{list.map((plan) => <PlanRow key={plan._id} plan={plan} />)}</div>
        </section>
      ))}
    </Page>
  );
}
