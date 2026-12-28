import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { BookOpen, ChevronLeft, ChevronRight, FileText, History, MessagesSquare } from "lucide-react";
import api from "../api";
import DiscussionList from "../components/Discussion/DiscussionList";
import EmptyState from "../components/EmptyState";
import NewNumbers from "../components/Workspace/NewNumbers";
import ProblemEditor from "../components/Workspace/ProblemEditor";
import ProblemHelp from "../components/Workspace/ProblemHelp";
import ProblemSolutions from "../components/Workspace/ProblemSolutions";
import ProblemSubmissions from "../components/Workspace/ProblemSubmissions";
import ProblemTools from "../components/Workspace/ProblemTools";
import QuestionBar from "../components/Workspace/QuestionBar";
import QuestionClock from "../components/Workspace/QuestionClock";
import Workspace from "../components/Workspace/Workspace";
import useProblem from "../hooks/useProblem";
import { lastPlace } from "../utils/lastPlace";

function Neighbor({ problem, label, Icon }) {
  if (!problem) return <span className="icon-btn opacity-35"><Icon size={18} /></span>;
  return <Link to={`/problems/${problem._id}`} title={`${label}: ${problem.title}`} aria-label={`${label}: ${problem.title}`} className="icon-btn"><Icon size={18} /></Link>;
}

export default function ProblemDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const studyPlanId = searchParams.get("studyPlanId");
  const activeTab = searchParams.get("tab") || "description";
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id, searchParams.get("numbers"));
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
    window.scrollTo(0, 0);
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

  const back = studyPlanId ? { to: `/study-plan/${studyPlanId}`, label: "Plan" } : lastPlace();
  const next = !studyPlanId && neighbors.next ? { to: `/problems/${neighbors.next._id}`, label: "Next problem" } : { to: back.to, label: "Back to the list" };
  const patch = (change) => setProblem((p) => ({ ...p, ...change }));
  const unlocked = Boolean(problem?.solutionsOpen || problem?.solved || problem?.revealed);
  const canReveal = Boolean(problem?.attempted && !unlocked);
  const panels = {
    solutions: () => <ProblemSolutions problemId={id} unlocked={unlocked} canReveal={canReveal} onReveal={reveal} onCount={(solutionCount) => patch({ solutionCount })} />,
    submissions: () => <ProblemSubmissions problem={problem} submissions={submissions} />,
    discuss: () => <DiscussionList problemId={id} />,
  };

  return (
    <>
      <QuestionBar
        back={back}
        active={activeTab}
        onChange={openTab}
        steps={!studyPlanId && (
          <div className="flex">
            <Neighbor problem={neighbors.previous} label="Previous" Icon={ChevronLeft} />
            <Neighbor problem={neighbors.next} label="Next" Icon={ChevronRight} />
          </div>
        )}
        tabs={[
          ["description", "Question", FileText],
          ["solutions", "Solutions", BookOpen, problem?.solutionCount],
          ["submissions", "Submissions", History, submissions.length],
          ["discuss", "Discuss", MessagesSquare],
        ]}
      >
        {problem && !problem.locked && !problem.retired && <QuestionClock since={startedAt} running={!problem.justSolved} />}
        {problem && <ProblemTools key={id} problem={problem} onChange={patch} />}
      </QuestionBar>

      {error ? (
        <EmptyState title="Problem unavailable" text={error}>
          <Link to="/problems" className="btn btn-primary">All problems</Link>
        </EmptyState>
      ) : (
        <Workspace key={`${id} ${problem?.variant || ""}`} problem={problem} onChange={patch} panel={panels[activeTab]?.()}>
          <ProblemEditor
            problem={problem}
            answer={answer}
            setAnswer={setAnswer}
            submit={handleSubmit}
            submitting={submitting}
            msg={msg}
            startedAt={startedAt}
            active={activeTab === "description"}
            next={next}
            onOpenSolutions={() => openTab("solutions")}
          />
          <ProblemHelp problem={problem} onReveal={reveal} onChange={patch} />
          <NewNumbers problem={problem} plan={studyPlanId} />
        </Workspace>
      )}
    </>
  );
}
