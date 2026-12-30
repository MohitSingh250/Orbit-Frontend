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
import useTitle from "../hooks/useTitle";
import { lastPlace } from "../utils/lastPlace";

const linkTo = (problem, plan) => `/problems/${problem._id}${plan ? `?studyPlanId=${plan}` : ""}`;

function Neighbor({ problem, plan, label, Icon }) {
  if (!problem) return <span className="icon-btn opacity-35"><Icon size={18} /></span>;
  return <Link to={linkTo(problem, plan)} title={`${label}: ${problem.title}`} aria-label={`${label}: ${problem.title}`} className="icon-btn"><Icon size={18} /></Link>;
}

export default function ProblemDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const studyPlanId = searchParams.get("studyPlanId");
  const activeTab = searchParams.get("tab") || "description";
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id, searchParams.get("numbers"));
  const [neighbors, setNeighbors] = useState({}); // In a study plan: the ones beside it there, and `open`, the next one to solve
  useTitle(problem?.title);

  useEffect(() => {
    let current = true;
    setNeighbors({});
    api.get(`/problems/${id}/neighbors`, { params: { studyPlanId: studyPlanId || undefined } }).then((res) => current && setNeighbors(res.data)).catch(() => {});
    return () => {
      current = false;
    };
  }, [id, studyPlanId]);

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
  const { plan } = neighbors; // { title, place, total }
  const following = studyPlanId ? plan && neighbors.open : neighbors.next;
  const next = following ? { to: linkTo(following, studyPlanId), label: "Next problem" } : { to: back.to, label: studyPlanId ? "Back to the plan" : "Back to the list" };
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
        place={plan && `${plan.place} of ${plan.total}`}
        steps={(plan || !studyPlanId) && (
          <div className="flex">
            <Neighbor problem={neighbors.previous} plan={studyPlanId} label="Previous" Icon={ChevronLeft} />
            <Neighbor problem={neighbors.next} plan={studyPlanId} label="Next" Icon={ChevronRight} />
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
