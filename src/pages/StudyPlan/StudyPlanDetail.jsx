import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ChevronDown, LogOut, Trophy } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import PlanMap from "../../components/StudyPlan/PlanMap";
import StudyPlanModal from "../../components/StudyPlan/StudyPlanModal";
import Count from "../../components/ui/Count";
import Level from "../../components/ui/Level";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import StatusRing from "../../components/ui/StatusRing";
import useLoginGuard from "../../hooks/useLoginGuard";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

export default function StudyPlanDetail() {
  const { id } = useParams();
  const requireLogin = useLoginGuard();
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const [plan, setPlan] = useState(null);
  const [progress, setProgress] = useState({ solvedProblems: [], isCompleted: false, started: false });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [hideSolved, setHideSolved] = useState(false);
  const [openParts, setOpenParts] = useState(null); // The parts someone opened; before that only the current one is open

  useEffect(() => {
    const fetchData = async () => {
      setError(null);
      try {
        const pRes = await api.get(`/study-plans/${id}`);
        setPlan(pRes.data);

        if (user) {
          const progRes = await api.get(`/study-plans/${id}/progress`);
          setProgress(progRes.data);
        }
        setLoading(false);
      } catch (err) {
        setError(errorMessage(err, "Could not load this plan"));
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleJoinPlan = async (schedule) => {
    try {
      await api.post('/study-plans/join', { planId: id, schedule });
      setProgress(prev => ({ ...prev, started: true }));
      setShowModal(false);
      toast.success("Study plan started!");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to join plan"));
    }
  };

  const handleQuitPlan = async () => {
    if (!(await confirmAction({ title: "Quit this plan?", text: "Your progress in it will be lost.", action: "Quit plan", danger: true }))) return;
    try {
      await api.post('/study-plans/quit', { planId: id });
      setProgress(prev => ({ ...prev, started: false, solvedProblems: [] }));
      toast.success("You left the plan");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to quit plan"));
    }
  };

  if (error) {
    return (
      <EmptyState title="Study plan unavailable" text={error}>
        <Link to="/study-plan" className="btn btn-secondary">All study plans</Link>
      </EmptyState>
    );
  }
  if (loading || !plan) return <PageSkeleton />;

  const problems = plan.modules.flatMap((m) => m.problemIds);
  const total = problems.length;
  const isSolved = (problem) => progress.solvedProblems.includes(problem._id);
  const solved = problems.filter(isSolved).length;
  const next = problems.find((problem) => !isSolved(problem));
  // A plan can have 30 parts, so only the one with the next problem is open at first.
  const current = Math.max(0, plan.modules.findIndex((m) => m.problemIds.includes(next)));
  const open = openParts || new Set([current]);
  const toggle = (index, on = !open.has(index)) => {
    const parts = new Set(open);
    if (on) parts.add(index);
    else parts.delete(index);
    setOpenParts(parts);
  };
  const showPart = (index) => {
    toggle(index, true);
    requestAnimationFrame(() => document.getElementById(`part-${index}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const allOpen = open.size === plan.modules.length;
  const problemLink = (problem) => `/problems/${problem._id}?studyPlanId=${id}`;

  return (
    <Page
      title={plan.title} description={plan.description} back={["All study plans", "/study-plan"]}
      actions={progress.started ? (
        <>
          <button onClick={handleQuitPlan} className="btn btn-ghost"><LogOut size={16} /> Quit plan</button>
          {next && <Link to={problemLink(next)} className="btn btn-primary">{solved ? "Continue" : "Solve the first problem"} <ArrowRight size={16} /></Link>}
        </>
      ) : (
        <button onClick={() => requireLogin("Sign in to start this plan") && setShowModal(true)} className="btn btn-primary btn-lg">Start plan</button>
      )}
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0">
          {plan.modules.length > 1 && <PlanMap parts={plan.modules.map((m) => ({ title: m.title, solved: m.problemIds.filter(isSolved).length, total: m.problemIds.length }))} current={next ? current : -1} onOpen={showPart} />}
          <div className="mt-6 mb-3 flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-lg">{plural(plan.modules.length, "part")}</h2>
            {solved > 0 && next && <button type="button" aria-pressed={hideSolved} onClick={() => setHideSolved(!hideSolved)} className="chip">Only what is left</button>}
            {plan.modules.length > 1 && <button type="button" onClick={() => setOpenParts(allOpen ? new Set() : new Set(plan.modules.keys()))} className="chip">{allOpen ? "Close all" : "Open all"}</button>}
          </div>
          <div className="space-y-2.5">
          {plan.modules.map((module, index) => (
            <details key={index} id={`part-${index}`} open={open.has(index)} onToggle={(e) => e.currentTarget.open !== open.has(index) && toggle(index, e.currentTarget.open)} className="group card overflow-hidden">
              <summary className="flex items-center gap-3 px-4 sm:px-5 py-4 list-none [&::-webkit-details-marker]:hidden hover:bg-fill/60 transition-colors">
                <h3 className="flex-1 min-w-0 text-base">{module.title}</h3>
                <span aria-hidden="true" className="hidden sm:flex gap-1">
                  {module.problemIds.slice(0, 12).map((problem) => <i key={problem._id} className={`w-2 h-2 rounded-full transition-colors ${isSolved(problem) ? "bg-success" : problem === next && progress.started ? "bg-brand" : "bg-line"}`} />)}
                </span>
                <span className="text-sm text-faint tabular-nums">{module.problemIds.filter(isSolved).length} of {module.problemIds.length}</span>
                <ChevronDown size={18} className="text-faint transition-transform group-open:rotate-180" />
              </summary>
              <ul className="border-t border-line-soft divide-y divide-line-soft">
                {hideSolved && module.problemIds.every(isSolved) && <li className="px-4 sm:px-5 py-3 text-sm text-success font-medium">Everything here is solved.</li>}
                {module.problemIds.filter((problem) => !hideSolved || !isSolved(problem)).map((problem) => (
                  <li key={problem._id}>
                    <Link to={problemLink(problem)} className={`flex items-center gap-3.5 px-4 sm:px-5 py-3 transition-colors ${problem === next && progress.started ? "bg-brand/10 hover:bg-brand/15" : "hover:bg-fill/60"}`}>
                      <StatusRing status={isSolved(problem) ? "solved" : undefined} />
                      <span className={`flex-1 min-w-0 truncate font-medium ${isSolved(problem) ? "text-muted" : ""}`}>{problem.title}</span>
                      {problem === next && progress.started && <span className="text-[13px] font-semibold text-brand-text">Next</span>}
                      <Level problem={problem} />
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          </div>
        </div>

        <aside className="space-y-8 order-first lg:order-none lg:sticky lg:top-[calc(var(--header-h)+24px)] self-start">
          <div className="flex items-center gap-4">
            <OrbitRing value={total ? solved / total : 0} size={72} stroke={5} color="var(--color-success)" label={`${solved} of ${total} solved`}>
              <span className="font-bold tabular-nums"><Count value={total ? Math.round((solved / total) * 100) : 0} from={0} />%</span>
            </OrbitRing>
            <p className="text-sm text-muted"><b className="block text-base text-ink">{solved} of {total} solved</b>{plural(plan.modules.length, "part")}</p>
          </div>
          {progress.isCompleted && <p className="notice notice-success flex items-center gap-2.5 font-semibold"><Trophy size={18} /> You completed this plan</p>}
          {plan.summary?.length > 0 && (
            <section>
              <h2 className="mb-3 text-base">What is inside</h2>
              <ul className="space-y-2 text-sm text-muted list-disc pl-4 marker:text-faint">{plan.summary.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </section>
          )}
          {plan.relatedPlans?.length > 0 && (
            <section>
              <h2 className="mb-2 text-base">Related plans</h2>
              <ul className="space-y-1">{plan.relatedPlans.map((rp) => <li key={rp._id}><Link to={`/study-plan/${rp._id}`} className="link text-sm">{rp.title}</Link></li>)}</ul>
            </section>
          )}
        </aside>
      </div>

      <StudyPlanModal isOpen={showModal} onClose={() => setShowModal(false)} onConfirm={handleJoinPlan} planTitle={plan.title} />
    </Page>
  );
}
