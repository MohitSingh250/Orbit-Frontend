import { Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, RotateCcw } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { EXPERIMENTS } from "../components/Lab/experiments";
import { SCENES } from "../components/Lab/scenes";
import Spinner from "../components/Spinner";
import Page from "../components/ui/Page";
import { subjectStyle } from "../utils/subjects";

/** One experiment: something to drag, the numbers behind it, and three goals. */
export default function Experiment() {
  const { id } = useParams();
  const [round, setRound] = useState(0);
  const index = EXPERIMENTS.findIndex((e) => e.id === id);
  if (index < 0) return <EmptyState title="There is no such experiment" text="It may have a new name."><Link to="/lab" className="btn btn-primary">All experiments</Link></EmptyState>;

  const { name, about, subject, chapters } = EXPERIMENTS[index];
  const next = EXPERIMENTS[(index + 1) % EXPERIMENTS.length];
  const Scene = SCENES[id];
  const { Icon, color } = subjectStyle(subject);
  return (
    <Page title={name} description={about} back={["Experiments", "/lab"]}>
      <Suspense fallback={<Spinner />}><Scene key={`${id}${round}`} id={id} /></Suspense>
      <nav aria-label="Go on" className="mt-6 flex flex-wrap gap-2">
        <Link to={`/syllabus/${chapters[0]}`} className="btn btn-secondary min-h-[44px]"><Icon size={16} style={{ color }} /> Questions from this chapter</Link>
        <Link to={`/lab/${next.id}`} className="btn btn-ghost min-h-[44px]">Next: {next.name} <ArrowRight size={16} /></Link>
        <button type="button" onClick={() => setRound(round + 1)} className="btn btn-ghost min-h-[44px] sm:ml-auto"><RotateCcw size={16} /> Start again</button>
      </nav>
    </Page>
  );
}
