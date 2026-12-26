import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Gift, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import QuestModal from "../../components/Quest/QuestModal";
import QuestPath from "../../components/Quest/QuestPath";
import Count from "../../components/ui/Count";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";

const NO_PROGRESS = { completedNodes: [], solvedProblems: [], activeNode: null, stars: 0, chestsOpened: [] };

export default function QuestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const requireLogin = useLoginGuard();
  const [quest, setQuest] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(NO_PROGRESS);
  const [selectedNode, setSelectedNode] = useState(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let current = true;
    setQuest(null);
    setError(null);
    Promise.all([api.get(`/quests/${id}`), userId ? api.get(`/quests/progress/${id}`) : { data: NO_PROGRESS }])
      .then(([questRes, progressRes]) => {
        if (!current) return;
        setProgress(progressRes.data);
        setQuest(questRes.data);
      })
      .catch((err) => current && setError(errorMessage(err, "Could not load this quest")));
    return () => {
      current = false;
    };
  }, [id, userId]);

  if (error) {
    return (
      <EmptyState title="Quest unavailable" text={error}>
        <Link to="/quest" className="btn btn-secondary">All quests</Link>
      </EmptyState>
    );
  }
  if (!quest) return <PageSkeleton />;

  const allNodes = quest.sections.flatMap((section) => section.nodes);
  const nextNode = allNodes.find((node) => !progress.completedNodes.includes(node.id));

  const getNodeStatus = (nodeId) => {
    if (progress.completedNodes.includes(nodeId)) return "completed";
    return nextNode?.id === nodeId ? "active" : "locked";
  };

  const openReward = async (node) => {
    if (opening) return;
    setOpening(true);
    try {
      const { data } = await api.post("/quests/progress", { questId: id, nodeId: node.id, type: node.type });
      toast.success(`You found ${data.stars - progress.stars} stars!`);
      setProgress(data);
    } catch (err) {
      toast.error(errorMessage(err, "Could not open this"));
    } finally {
      setOpening(false);
    }
  };

  const handleNodeClick = (node) => {
    const status = getNodeStatus(node.id);
    if (status === "locked") return toast("Finish the earlier levels first");
    if (!requireLogin("Sign in to start this quest")) return;
    if (node.type === "node") return setSelectedNode(node);
    if (status === "completed") return toast("You have already opened this");
    openReward(node);
  };

  const openProblem = (index) => {
    const target = levelProblems[index];
    if (!target) return toast.error("This level has no problems yet");
    navigate(`/quest/problem/${target}?questId=${id}&nodeId=${selectedNode.id}`);
  };

  const done = progress.completedNodes.length;
  const levelProblems = selectedNode?.problemIds || [];

  return (
    <Page
      title={quest.title} description={quest.description} back={["All quests", "/quest"]}
      actions={(
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <span title="Stars" className="flex items-center gap-1.5 font-semibold tabular-nums"><Star size={17} className="text-medium fill-current" /> <span><Count value={progress.stars} /> {progress.stars === 1 ? "star" : "stars"}</span></span>
          <span className="flex items-center gap-3">
            <OrbitRing value={done / allNodes.length} size={44} color="var(--color-success)" label={`${done} of ${allNodes.length} levels done`} />
            <span className="text-sm leading-tight text-muted"><b className="block text-base leading-tight text-ink tabular-nums">{done} of {allNodes.length}</b> levels</span>
          </span>
          {nextNode && (
            <button type="button" onClick={() => handleNodeClick(nextNode)} disabled={opening} className="btn btn-primary">
              {nextNode.type === "node" ? <>{done ? "Continue" : "Start"} <ArrowRight size={16} /></> : <><Gift size={16} /> Open the {nextNode.type === "chest" ? "chest" : "mystery"}</>}
            </button>
          )}
        </div>
      )}
    >
      <div className="card py-8 sm:py-12 px-2 overflow-hidden">
        {quest.sections.map((section) => (
          <section key={section.id} className="mb-8 last:mb-0">
            <h2 className="mb-6 text-center text-base text-muted">
              {section.title} <span className="ml-1.5 text-sm font-medium text-faint">{section.nodes.filter((node) => progress.completedNodes.includes(node.id)).length} of {section.nodes.length}</span>
            </h2>
            <QuestPath nodes={section.nodes} statusOf={getNodeStatus} onOpen={handleNodeClick} />
          </section>
        ))}
        {!nextNode && <p className="mt-6 text-center font-semibold text-success">Quest complete. Well done!</p>}
      </div>

      <QuestModal
        isOpen={selectedNode !== null}
        title={selectedNode?.title}
        problems={levelProblems.map((pid) => progress.solvedProblems.includes(pid))}
        onClose={() => setSelectedNode(null)}
        onOpen={openProblem}
      />
    </Page>
  );
}
