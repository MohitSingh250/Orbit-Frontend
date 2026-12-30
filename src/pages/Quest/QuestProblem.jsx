import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FileText, History } from "lucide-react";
import api from "../../api/index";
import { loadProgress, saveProgress } from "../../components/Quest/questProgress";
import ProblemEditor from "../../components/Workspace/ProblemEditor";
import ProblemHelp from "../../components/Workspace/ProblemHelp";
import ProblemSubmissions from "../../components/Workspace/ProblemSubmissions";
import ProblemTools from "../../components/Workspace/ProblemTools";
import QuestionBar from "../../components/Workspace/QuestionBar";
import QuestionClock from "../../components/Workspace/QuestionClock";
import Workspace from "../../components/Workspace/Workspace";
import EmptyState from "../../components/EmptyState";
import useProblem from "../../hooks/useProblem";
import useTitle from "../../hooks/useTitle";
import { errorMessage } from "../../utils/errors";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

export default function QuestProblem() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const questId = searchParams.get("questId");
  const nodeId = searchParams.get("nodeId");
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id);
  const [activeTab, setActiveTab] = useState("description"); // 'description' | 'submissions'
  const [questNode, setQuestNode] = useState(null);
  const [solved, setSolved] = useState([]); // The problems of this quest that are done
  useTitle(problem?.title);

  useEffect(() => {
    if (!questId || !nodeId) return;
    api.get(`/quests/${questId}`)
      .then((res) => {
        const nodes = res.data.sections.flatMap((section) => section.nodes);
        setQuestNode(nodes.find((n) => String(n.id) === nodeId) || null);
      })
      .catch((err) => console.error("Could not load the quest:", err));
    loadProgress(questId).then((progress) => setSolved(progress.solvedProblems.map(String))).catch((err) => console.error("Could not load your progress:", err));
  }, [questId, nodeId]);

  const problemIds = (questNode?.problemIds || []).map(String);
  const position = problemIds.indexOf(id);
  const nextProblemId = [...problemIds.slice(position + 1), ...problemIds.slice(0, Math.max(0, position))].find((other) => !solved.includes(other)); // Also one that was skipped before

  const handleSubmit = async () => {
    const result = await submit();
    if (!result?.correct || !questId || !nodeId) return;
    try {
      const { nodeComplete, solvedProblems } = await saveProgress({ questId, nodeId: Number(nodeId), type: "node", problemId: id });
      setSolved(solvedProblems.map(String));
      if (nodeComplete) {
        toast.success("Level complete!");
        confetti({ particleCount: 300, spread: 160, origin: { y: 0.6 } });
      } else {
        toast.success("Problem solved! Keep going!");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Quest progress was not saved"));
    }
  };

  const back = { to: questId ? `/quest/${questId}${nodeId ? `?level=${nodeId}` : ""}` : "/quest", label: "Map" };
  const next = nextProblemId ? { to: `/quest/problem/${nextProblemId}?questId=${questId}&nodeId=${nodeId}`, label: "Next problem" } : { to: back.to, label: "Back to the map" };
  const patch = (change) => setProblem((p) => ({ ...p, ...change }));

  return (
    <>
      <QuestionBar
        back={back}
        place={questNode?.title}
        active={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo(0, 0);
        }}
        tabs={[["description", "Question", FileText], ["submissions", "Submissions", History, submissions.length]]}
      >
        {position >= 0 && (
          <div className="hidden sm:flex items-center gap-1.5 mr-2" role="img" aria-label={`Problem ${position + 1} of ${problemIds.length}`}>
            {problemIds.map((pid, i) => <span key={pid + i} className={`w-2.5 h-2.5 rounded-full border-[1.5px] ${i === position ? "bg-brand border-brand" : solved.includes(pid) ? "bg-success border-success" : "border-faint"}`} />)}
          </div>
        )}
        {problem && !problem.locked && !problem.retired && <QuestionClock since={startedAt} running={!problem.justSolved} />}
        {problem && <ProblemTools key={id} problem={problem} onChange={patch} />}
      </QuestionBar>

      {error ? (
        <EmptyState title="Problem unavailable" text={error}>
          <Link to={back.to} className="btn btn-primary">Back to the quest</Link>
        </EmptyState>
      ) : (
        <Workspace key={id} problem={problem} similar={!questId} onChange={patch} panel={activeTab === "submissions" && <ProblemSubmissions problem={problem} submissions={submissions} />}>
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
          />
          <ProblemHelp problem={problem} onReveal={reveal} onChange={patch} />
        </Workspace>
      )}
    </>
  );
}
