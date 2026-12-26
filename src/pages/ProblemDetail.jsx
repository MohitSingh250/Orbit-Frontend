import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, FileText, FlaskConical, History, MessageSquare } from "lucide-react";
import api from "../api";
import DiscussionList from "../components/Discussion/DiscussionList";
import EmptyState from "../components/EmptyState";
import Spinner from "../components/Spinner";
import ProblemDescription from "../components/Workspace/ProblemDescription";
import ProblemEditor from "../components/Workspace/ProblemEditor";
import ProblemSolutions from "../components/Workspace/ProblemSolutions";
import ProblemSubmissions from "../components/Workspace/ProblemSubmissions";
import WorkspaceLayout from "../components/Workspace/WorkspaceLayout";
import usePageTitle from "../hooks/usePageTitle";
import useProblem from "../hooks/useProblem";

function Neighbor({ problem, label, Icon }) {
  if (!problem) return <span className="icon-btn opacity-35"><Icon size={18} /></span>;
  return <Link to={`/problems/${problem._id}`} title={`${label}: ${problem.title}`} aria-label={`${label}: ${problem.title}`} className="icon-btn"><Icon size={18} /></Link>;
}

export default function ProblemDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const studyPlanId = searchParams.get("studyPlanId");
  const activeTab = searchParams.get("tab") || "description";
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id);
  const [neighbors, setNeighbors] = useState({});
  usePageTitle(problem?.title);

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
        <Link to="/problems" className="btn btn-primary">All problems</Link>
      </EmptyState>
    );
  }
  if (!problem) return <Spinner />;

  const patch = (change) => setProblem((p) => ({ ...p, ...change }));
  const unlocked = Boolean(problem.solved || problem.revealed);
  const canReveal = Boolean(problem.attempted && !unlocked);

  return (
    <main className="flex flex-col flex-1 lg:h-[calc(100dvh-var(--header-h))] lg:flex-none [--panel-top:var(--header-h)]">
      <WorkspaceLayout
        active={activeTab}
        onChange={openTab}
        tabs={[
          ["description", "Question", FileText],
          ["solutions", "Solutions", FlaskConical, problem.solutionCount],
          ["submissions", "Submissions", History, submissions.length],
          ["discuss", "Discuss", MessageSquare],
        ]}
        tools={studyPlanId ? (
          <Link to={`/study-plan/${studyPlanId}`} className="btn btn-ghost btn-sm"><ChevronLeft size={16} /> Plan</Link>
        ) : (
          <>
            <Neighbor problem={neighbors.previous} label="Previous" Icon={ChevronLeft} />
            <Neighbor problem={neighbors.next} label="Next" Icon={ChevronRight} />
          </>
        )}
        answer={(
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
            onReveal={canReveal ? async () => {
              if (await reveal()) openTab("description");
            } : null}
          />
        )}
      >
        {activeTab === "description" && <ProblemDescription key={id} problem={problem} onChange={patch} onReveal={reveal} />}
        {activeTab === "solutions" && (
          <ProblemSolutions key={id} problemId={id} unlocked={unlocked} canReveal={canReveal} onReveal={reveal} onCount={(solutionCount) => patch({ solutionCount })} />
        )}
        {activeTab === "submissions" && <ProblemSubmissions key={id} problem={problem} submissions={submissions} />}
        {activeTab === "discuss" && <DiscussionList key={id} problemId={id} />}
      </WorkspaceLayout>
    </main>
  );
}
