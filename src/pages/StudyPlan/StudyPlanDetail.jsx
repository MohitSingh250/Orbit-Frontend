import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight, LogOut, Trophy } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import PlanParts from "../../components/StudyPlan/PlanParts";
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
import { paceOf, planArt, splitTitle } from "../../utils/plans";

const AFTER = 2; // So many parts after the open one are on the page too

/** The name of the open part, how far it is, and the way to the parts beside it. */
function PartHead({ part: { title, solved, total }, place, count, onOpen, children }) {
  const [label, name] = splitTitle(title);
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2.5 px-4 sm:px-6 py-4 border-b border-line-soft">
      <div className="flex-1 min-w-[200px]">
        <p className="text-[13px] text-faint">{label || (count > 1 ? `Part ${place + 1}` : "All problems")}, {solved} of {total} solved</p>
        <h2 className="text-xl leading-snug">{name}</h2>
      </div>
      {children}
      {count > 1 && (
        <div className="flex gap-1.5">
          <button type="button" disabled={place === 0} onClick={() => onOpen(place - 1)} title="Part before" aria-label="Part before" className="icon-btn icon-btn-outline"><ChevronLeft size={18} /></button>
          <button type="button" disabled={place === count - 1} onClick={() => onOpen(place + 1)} title="Next part" aria-label="Next part" className="icon-btn icon-btn-outline"><ChevronRight size={18} /></button>
        </div>
      )}
    </header>
  );
}

export default function StudyPlanDetail() {
  const { id } = useParams();
  const { state } = useLocation(); // { pace }, chosen on the list of plans
  const requireLogin = useLoginGuard();
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const [plan, setPlan] = useState(null);
  const [progress, setProgress] = useState({ solvedProblems: [], isCompleted: false, started: false });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [hideSolved, setHideSolved] = useState(false);
  const [chosen, setChosen] = useState(null); // The part someone opened; before that the one with the next problem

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
    if (!(await confirmAction({ title: "Quit this plan?", text: "It leaves your list. The problems you solved stay solved.", action: "Quit plan", danger: true }))) return;
    try {
      await api.post('/study-plans/quit', { planId: id });
      setProgress(prev => ({ ...prev, started: false }));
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
  const current = Math.max(0, plan.modules.findIndex((m) => m.problemIds.includes(next)));
  const open = chosen ?? current;
  const part = plan.modules[open];
  const parts = plan.modules.map((m) => ({ title: m.title, solved: m.problemIds.filter(isSolved).length, total: m.problemIds.length }));
  const problemLink = (problem) => `/problems/${problem._id}?studyPlanId=${id}`;

  const row = (problem) => {
    const now = problem === next && progress.started;
    return (
      <li key={problem._id} className={now ? "!bg-brand/12" : undefined}>
        <Link to={problemLink(problem)} className="group flex items-center gap-3.5 px-3 py-2.5">
          <StatusRing status={isSolved(problem) ? "solved" : undefined} />
          <span className={`flex-1 min-w-0 truncate font-medium ${isSolved(problem) ? "text-muted" : ""}`}>{problem.title}</span>
          {now && <span className="text-[13px] font-semibold text-brand-text">Next</span>}
          <Level problem={problem} />
          <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5 max-sm:hidden" />
        </Link>
      </li>
    );
  };

  return (
    <Page
      title={plan.title} description={plan.description} back={["All study plans", "/study-plan"]} width="full"
      actions={progress.started ? (
        <>
          <button onClick={handleQuitPlan} className="btn btn-ghost"><LogOut size={16} /> Quit plan</button>
          {next && <Link to={problemLink(next)} className="btn btn-primary">{solved ? "Continue" : "Solve the first problem"} <ArrowRight size={16} /></Link>}
        </>
      ) : (
        <button onClick={() => requireLogin("Sign in to start this plan") && setShowModal(true)} className="btn btn-primary btn-lg">Start plan</button>
      )}
    >
      {progress.isCompleted && <p className="notice notice-success mb-4 flex items-center gap-2.5 font-semibold"><Trophy size={18} /> You completed this plan</p>}

      <div className="split">
        {part && (
          <div className={`card overflow-hidden ${parts.length > 1 ? "plan-player" : ""}`}>
            {parts.length > 1 && <PlanParts parts={parts} current={next ? current : -1} open={open} onOpen={setChosen} />}
            <section id="plan-part" role={parts.length > 1 ? "tabpanel" : undefined} aria-labelledby={parts.length > 1 ? `part-${open}` : undefined} className="min-w-0">
              <PartHead part={parts[open]} place={open} count={parts.length} onOpen={setChosen}>
                {parts[open].solved > 0 && parts[open].solved < parts[open].total && <button type="button" aria-pressed={hideSolved} onClick={() => setHideSolved(!hideSolved)} className="chip">Only what is left</button>}
              </PartHead>
              <ul key={open} className="rows animate-fade p-2 sm:p-3">
                {part.problemIds.filter((problem) => !hideSolved || !isSolved(problem) || parts[open].solved === parts[open].total).map(row)}
              </ul>
              {parts[open].solved === parts[open].total && open < parts.length - 1 && (
                <p className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-line-soft text-sm font-medium text-success">
                  Everything here is solved. <button type="button" onClick={() => setChosen(open + 1)} className="btn btn-sm btn-secondary">Next part <ArrowRight size={15} /></button>
                </p>
              )}
              {plan.modules.slice(open + 1, open + 1 + AFTER).map((module, i) => (
                <div key={open + i} className="animate-fade px-2 sm:px-3 pb-3">
                  <h3 className="flex items-baseline justify-between gap-4 px-3 pt-3 pb-2 border-t border-line-soft text-[14px] font-semibold tracking-normal text-muted"><span className="truncate">{module.title}</span><span className="shrink-0 text-[13px] font-normal text-faint">{parts[open + 1 + i].solved} of {parts[open + 1 + i].total} solved</span></h3>
                  <ul className="rows">{module.problemIds.map(row)}</ul>
                </div>
              ))}
            </section>
          </div>
        )}
        <aside aria-label="About this plan" className="space-y-7 [&>*+*]:pt-7 [&>*+*]:border-t [&>*+*]:border-line max-desk:order-first">
          <div className="flex items-center gap-4">
            <OrbitRing value={total ? solved / total : 0} size={84} stroke={5} color="var(--color-success)" label={`${solved} of ${total} solved`}>
              <span className="text-lg font-bold tabular-nums"><Count value={total ? Math.round((solved / total) * 100) : 0} from={0} />%</span>
            </OrbitRing>
            <p className="flex-1 text-sm text-muted"><b className="block text-lg leading-snug text-ink">{solved} of {total}</b>solved, {plural(plan.modules.length, "part")}</p>
            <img src={`/space/${planArt(plan)}.webp`} alt="" className="w-[72px] h-[72px] object-contain" />
          </div>
          {plan.summary?.length > 0 && (
            <section>
              <h2 className="mb-3 text-base">What is inside</h2>
              <ul className="space-y-2.5 text-sm text-muted">{plan.summary.map((item, i) => <li key={i} className="flex gap-2.5"><Check size={16} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-success" />{item}</li>)}</ul>
            </section>
          )}
          {plan.relatedPlans?.length > 0 && (
            <section>
              <h2 className="mb-2 text-base">Related plans</h2>
              <ul className="-mx-3">{plan.relatedPlans.map((rp) => <li key={rp._id}><Link to={`/study-plan/${rp._id}`} className="plain-link"><img src={`/space/${planArt(rp)}.webp`} alt="" className="w-7 h-7 object-contain" />{rp.title}</Link></li>)}</ul>
            </section>
          )}
        </aside>
      </div>

      <StudyPlanModal isOpen={showModal} onClose={() => setShowModal(false)} onConfirm={handleJoinPlan} planTitle={plan.title} pace={state?.pace ?? paceOf({ days: plan.modules.every((m) => splitTitle(m.title)[0].startsWith("Day")) && plan.modules.length, totalProblems: total })} total={total - solved} />
    </Page>
  );
}
