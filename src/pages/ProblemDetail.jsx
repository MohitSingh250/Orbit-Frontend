import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, FileText, FlaskConical, History, MessageSquare } from "lucide-react";
import api from "../api";
import DiscussionList from "../components/Discussion/DiscussionList";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import PanelTabs from "../components/Workspace/PanelTabs";
import ProblemDescription from "../components/Workspace/ProblemDescription";
import ProblemEditor from "../components/Workspace/ProblemEditor";
import ProblemSolutions from "../components/Workspace/ProblemSolutions";
import ProblemSubmissions from "../components/Workspace/ProblemSubmissions";
import useProblem from "../hooks/useProblem";

function Neighbor({ problem, label, Icon }) {
  const style = "p-1.5 rounded-md";
  if (!problem) return <span className={`${style} text-[var(--text-tertiary)] opacity-40`}><Icon size={16} /></span>;
  return <Link to={`/problems/${problem._id}`} title={`${label}: ${problem.title}`} aria-label={`${label}: ${problem.title}`} className={`${style} text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]`}><Icon size={16} /></Link>;
}

export default function ProblemDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const studyPlanId = searchParams.get("studyPlanId");
  const activeTab = searchParams.get("tab") || "description";
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id);
  const [neighbors, setNeighbors] = useState({});

  useEffect(() => {
    let current = true;
    setNeighbors({});
    api.get(`/problems/${id}/neighbors`).then((res) => current && setNeighbors(res.data)).catch(() => {});
    return () => {
      current = false;
    };
  }, [id]);

  const openTab = (tab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === "description") next.delete("tab");
    else next.set("tab", tab);
    setSearchParams(next, { replace: true });
  };

  const handleSubmit = async () => {
    const result = await submit();
    if (result?.correct && studyPlanId) {
      try {
        await api.post("/study-plans/progress", { planId: studyPlanId, problemId: id });
      } catch (err) {
        console.error("Failed to update study plan progress", err);
      }
    }
  };

  if (error) {
    return (
      <EmptyState title="Problem unavailable" text={error}>
        <Link to="/problems" className="px-5 py-2 rounded-lg bg-[var(--brand-orange)] text-white text-sm font-bold">All problems</Link>
      </EmptyState>
    );
  }
  if (!problem) return <Spinner />;

  const patch = (change) => setProblem((p) => ({ ...p, ...change }));
  const unlocked = Boolean(problem.solved || problem.revealed);
  const canReveal = Boolean(problem.attempted && !unlocked);

  return (
    <div className="lg:h-[calc(100vh-50px)] flex flex-col lg:flex-row bg-[var(--bg-primary)] lg:overflow-hidden relative">
      <div className="w-full h-[65vh] lg:h-auto lg:w-1/2 flex flex-col border-r border-[var(--border-secondary)] bg-[var(--bg-secondary)]">
        <PanelTabs
          active={activeTab}
          onChange={openTab}
          tabs={[
            ["description", "Description", FileText],
            ["solutions", "Solutions", FlaskConical, problem.solutionCount],
            ["submissions", "Submissions", History, submissions.length],
            ["discuss", "Discuss", MessageSquare],
          ]}
        >
          {studyPlanId ? (
            <Link to={`/study-plan/${studyPlanId}`} className="px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Back to plan</Link>
          ) : (
            <>
              <Neighbor problem={neighbors.previous} label="Previous" Icon={ChevronLeft} />
              <Neighbor problem={neighbors.next} label="Next" Icon={ChevronRight} />
            </>
          )}
        </PanelTabs>

        <div className="flex-1 overflow-hidden relative">
          {activeTab === "description" && <ProblemDescription key={id} problem={problem} onChange={patch} onReveal={reveal} />}
          {activeTab === "solutions" && (
            <ProblemSolutions key={id} problemId={id} unlocked={unlocked} canReveal={canReveal} onReveal={reveal} onCount={(solutionCount) => patch({ solutionCount })} />
          )}
          {activeTab === "submissions" && <ProblemSubmissions key={id} problem={problem} submissions={submissions} />}
          {activeTab === "discuss" && <DiscussionList key={id} problemId={id} />}
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col bg-[var(--bg-primary)]">
        <ProblemEditor
          key={id}
          problem={problem}
          answer={answer}
          setAnswer={setAnswer}
          submit={handleSubmit}
          submitting={submitting}
          msg={msg}
          startedAt={startedAt}
          nextProblem={studyPlanId ? null : neighbors.next}
          onOpenSolutions={() => openTab("solutions")}
        />
      </div>
    </div>
  );
}
