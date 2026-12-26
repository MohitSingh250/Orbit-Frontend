import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api/index";
import ProblemDescription from "../../components/Workspace/ProblemDescription";
import ProblemEditor from "../../components/Workspace/ProblemEditor";
import ProblemSubmissions from "../../components/Workspace/ProblemSubmissions";
import EmptyState from "../../components/EmptyState";
import Spinner from "../../components/Spinner";
import useProblem from "../../hooks/useProblem";
import { errorMessage } from "../../utils/errors";
import { FileText, History, ChevronLeft, Map } from "lucide-react";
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
        <Link to={questId ? `/quest/${questId}` : "/quest"} className="px-5 py-2 rounded-lg bg-[var(--brand-orange)] text-white text-sm font-bold">Back to the quest</Link>
      </EmptyState>
    );
  }
  if (!problem) return <Spinner className="min-h-screen" />;

  return (
    <div className="lg:h-screen flex flex-col bg-[var(--bg-primary)] lg:overflow-hidden">
      {/* Quest Header */}
      <div className="h-16 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] flex items-center justify-between px-6 shadow-sm z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(questId ? `/quest/${questId}` : "/quest")}
            className="flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors text-sm font-bold uppercase tracking-wide"
          >
            <ChevronLeft size={18} />
            Map
          </button>
          <div className="h-6 w-[1px] bg-[var(--border-primary)]"></div>
          <div className="flex items-center gap-2 text-[var(--color-easy)] font-black tracking-wider">
            <Map size={20} />
            <span>QUEST MODE</span>
          </div>
        </div>
        
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2 max-w-[40%] truncate text-lg font-bold text-[var(--text-primary)]">
          {problem.title}
        </div>

        <div className="w-[150px] flex justify-end">
           {problemIds.length > 0 && (
             <div className="px-3 py-1 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-tertiary)]">
               Problem <span className="text-[var(--text-primary)] font-bold">{problemIds.indexOf(id) + 1}</span>
               <span className="mx-1">/</span>
               <span>{problemIds.length}</span>
             </div>
           )}
        </div> 
      </div>

      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        {/* LEFT PANEL: Tabs (Description, Submissions) */}
        <div className="w-full h-[65vh] lg:h-auto lg:w-1/2 flex flex-col border-r border-[var(--border-secondary)] bg-[var(--bg-secondary)]">
          
          {/* Tab Header */}
          <div className="flex items-center h-10 bg-[var(--bg-tertiary)] border-b border-[var(--border-secondary)]">
             <button
                onClick={() => setActiveTab("description")}
                className={`
                   flex items-center gap-2 px-4 h-full text-xs font-medium transition-colors border-r border-[var(--border-secondary)]
                   ${activeTab === "description" 
                      ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]" 
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"}
                `}
             >
                <FileText size={14} />
                Description
             </button>
             <button
                onClick={() => setActiveTab("submissions")}
                className={`
                   flex items-center gap-2 px-4 h-full text-xs font-medium transition-colors border-r border-[var(--border-secondary)]
                   ${activeTab === "submissions" 
                      ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]" 
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"}
                `}
             >
                <History size={14} />
                Submissions
             </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden relative">
             {activeTab === "description" && <ProblemDescription key={id} problem={problem} isQuestMode={!!questId} onReveal={reveal} onChange={(patch) => setProblem((p) => ({ ...p, ...patch }))} />}
             {activeTab === "submissions" && <ProblemSubmissions key={id} problem={problem} submissions={submissions} />}
          </div>

        </div>

        {/* RIGHT PANEL: Editor */}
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
              nextProblemId={nextProblemId}
              onNextProblem={() => navigate(`/quest/problem/${nextProblemId}?questId=${questId}&nodeId=${nodeId}`)}
           />
        </div>
      </div>
    </div>
  );
}
