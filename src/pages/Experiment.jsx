import { Suspense, useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Target } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { EXPERIMENTS, isFree, isOpen } from "../components/Lab/experiments";
import LockedExperiment from "../components/Lab/LockedExperiment";
import Room from "../components/Lab/Room";
import { SCENES } from "../components/Lab/scenes";
import Sketch from "../components/Lab/Sketch";
import Spinner from "../components/Spinner";
import Page from "../components/ui/Page";
import PremiumTag from "../components/Premium/PremiumTag";
import { AuthContext } from "../context/AuthContext";
import useStartPractice from "../hooks/useStartPractice";
import { rememberExperiment } from "../utils/lab";
import { hasPremium } from "../utils/premium";

const MORE = 3;
/** Experiments of the same chapters first, then those that come next in the same subject. */
function related({ id, subject, chapters }) {
  const others = EXPERIMENTS.filter((e) => e.id !== id);
  const same = others.filter((e) => e.chapters.some((chapter) => chapters.includes(chapter)));
  const own = others.filter((e) => e.subject === subject && !same.includes(e));
  const at = EXPERIMENTS.findIndex((e) => e.id === id);
  const next = own.toSorted((a, b) => ((EXPERIMENTS.indexOf(a) - at + EXPERIMENTS.length) % EXPERIMENTS.length) - ((EXPERIMENTS.indexOf(b) - at + EXPERIMENTS.length) % EXPERIMENTS.length));
  return [...same, ...next].slice(0, MORE);
}

/** One experiment: something to drag, the numbers behind it, three goals, a notebook and questions. */
export default function Experiment() {
  const { id } = useParams();
  const [round, setRound] = useState(0);
  const { start, starting } = useStartPractice();
  const restart = useCallback(() => setRound((n) => n + 1), []);
  const index = EXPERIMENTS.findIndex((e) => e.id === id);
  const { user, loading, unreachable } = useContext(AuthContext);
  const premium = hasPremium(user);
  const open = isOpen(id, premium);
  useEffect(() => {
    if (index >= 0 && open) rememberExperiment(id);
  }, [id, index, open]);
  if (index < 0) return <EmptyState title="There is no such experiment" text="It may have a new name."><Link to="/lab" className="btn btn-primary">All experiments</Link></EmptyState>;

  const experiment = EXPERIMENTS[index];
  const { name, about, chapters } = experiment;
  const [before, next] = [-1, 1].map((step) => EXPERIMENTS[(index + step + EXPERIMENTS.length) % EXPERIMENTS.length]);
  const Scene = SCENES[id];
  return (
    <Page
      title={name} description={about} back={["Experiments", "/lab"]}
      actions={(
        <>
          <Link to={`/lab/${before.id}`} aria-label={`Before: ${before.name}`} title={before.name} className="icon-btn icon-btn-outline"><ArrowLeft size={17} /></Link>
          <Link to={`/lab/${next.id}`} aria-label={`Next: ${next.name}`} title={next.name} className="icon-btn icon-btn-outline"><ArrowRight size={17} /></Link>
        </>
      )}
    >
      {open ? (
        <>
          {!premium && !isFree(id) && <p className="notice mb-4">This one belongs to Premium. This week it is open for everybody, until Sunday.</p>}
          <Room key={`${id}${round}`} restart={restart}><Suspense fallback={<Spinner />}><Scene id={id} /></Suspense></Room>
        </>
      ) : loading ? <Spinner />
        : !user && unreachable ? <EmptyState title="Orbit is not answering" text="You are still signed in. This page tries again every few seconds." />
          : <LockedExperiment experiment={experiment} />}
      <section aria-label="Go on" className="card mt-6 p-5 flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex-1 min-w-[220px]">
          <h2 className="text-base">Now use it in JEE questions</h2>
          <p className="mt-0.5 text-[15px] text-muted">Five questions that you have not solved yet, from the chapter of this experiment.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={starting} onClick={() => start({ chapters: [chapters[0]], source: "new", size: 5 })} className="btn btn-primary min-h-[44px]"><Target size={16} /> {starting ? "Making your set…" : "Start 5 questions"}</button>
          <Link to={`/syllabus/${chapters[0]}`} className="btn btn-secondary min-h-[44px]"><BookOpen size={16} /> Open the chapter</Link>
        </div>
      </section>
      <section aria-label="More experiments" className="mt-9">
        <h2 className="text-lg">More like this</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {related(experiment).map((e) => (
            <li key={e.id}>
              <Link to={`/lab/${e.id}`} className="card card-link h-full block overflow-hidden">
                <Sketch id={e.id} className="h-[104px] border-b border-line-soft" />
                <span className="flex items-center justify-between gap-3 px-4 py-3 font-medium">{e.name} {!isOpen(e.id, premium) && <PremiumTag />}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
