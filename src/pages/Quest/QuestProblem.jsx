import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api/index";
import ProblemDescription from "../../components/Workspace/ProblemDescription";
import ProblemEditor from "../../components/Workspace/ProblemEditor";
import ProblemSubmissions from "../../components/Workspace/ProblemSubmissions";
import WorkspaceLayout from "../../components/Workspace/WorkspaceLayout";
import EmptyState from "../../components/EmptyState";
import Spinner from "../../components/Spinner";
import usePageTitle from "../../hooks/usePageTitle";
import useProblem from "../../hooks/useProblem";
import { errorMessage } from "../../utils/errors";
import { ArrowLeft, FileText, History } from "lucide-react";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

export default function QuestProblem() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const questId = searchParams.get("questId");
  const nodeId = searchParams.get("nodeId");
  const navigate = useNavigate();
  const { problem, setProblem, error, answer, setAnswer, msg, submissions, submitting, submit, reveal, startedAt } = useProblem(id);
  const [activeTab, setActiveTab] = useState("description"); // 'description' | 'submissions'
  const [questNode, setQuestNode] = useState(null);
  usePageTitle(problem?.title);

  useEffect(() => {
    if (!questId || !nodeId) return;
    api.get(`/quests/${questId}`)
      .then((res) => {
        const nodes = res.data.sections.flatMap((section) => section.nodes);
        setQuestNode(nodes.find((n) => String(n.id) === nodeId) || null);
      })
      .catch((err) => console.error("Could not load the quest:", err));
  }, [questId, nodeId]);

  const problemIds = (questNode?.problemIds || []).map(String);
  const nextProblemId = problemIds[problemIds.indexOf(id) + 1] || null;

  const handleSubmit = async () => {
    const result = await submit();
    if (!result?.correct || !questId || !nodeId) return;
    try {
      const { data } = await api.post("/quests/progress", { questId, nodeId: Number(nodeId), type: "node", problemId: id });
      if (data.nodeComplete) {
        toast.success("Level complete!");
        confetti({ particleCount: 300, spread: 160, origin: { y: 0.6 } });
      } else {
        toast.success("Problem solved! Keep going!");
      }
    } catch (err) {
      toast.error(errorMessage(err, "Quest progress was not saved"));
    }
  };

  if (error) {
    return (
      <EmptyState title="Problem unavailable" text={error}>
        <Link to={questId ? `/quest/${questId}` : "/quest"} className="btn btn-primary">Back to the quest</Link>
      </EmptyState>
    );
  }
  if (!problem) return <Spinner className="min-h-screen" />;

  const position = problemIds.indexOf(id);

  return (
    <main className="flex flex-col flex-1 lg:h-dvh lg:flex-none">
      <header className="flex items-center gap-4 h-14 shrink-0 px-4 sm:px-6 bg-surface border-b border-line">
        <Link to={questId ? `/quest/${questId}` : "/quest"} className="btn btn-ghost btn-sm -ml-3"><ArrowLeft size={16} /> Map</Link>
        <p className="flex-1 min-w-0 truncate text-center font-semibold">{questNode?.title || "Quest"}</p>
        {position >= 0 && (
          <div className="flex items-center gap-1.5" role="img" aria-label={`Problem ${position + 1} of ${problemIds.length}`}>
            {problemIds.map((pid, i) => <span key={pid + i} className={`w-2.5 h-2.5 rounded-full border-[1.5px] ${i === position ? "bg-brand border-brand" : i < position ? "bg-success border-success" : "border-faint"}`} />)}
          </div>
        )}
      </header>

      <WorkspaceLayout
        active={activeTab}
        onChange={setActiveTab}
        tabs={[["description", "Question", FileText], ["submissions", "Submissions", History, submissions.length]]}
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
            nextProblemId={nextProblemId}
            onNextProblem={() => navigate(`/quest/problem/${nextProblemId}?questId=${questId}&nodeId=${nodeId}`)}
            onReveal={problem.attempted && !problem.solved && !problem.revealed ? async () => {
              if (await reveal()) setActiveTab("description");
            } : null}
          />
        )}
      >
        {activeTab === "description" && <ProblemDescription key={id} problem={problem} isQuestMode={!!questId} onReveal={reveal} onChange={(patch) => setProblem((p) => ({ ...p, ...patch }))} />}
        {activeTab === "submissions" && <ProblemSubmissions key={id} problem={problem} submissions={submissions} />}
      </WorkspaceLayout>
    </main>
  );
}
