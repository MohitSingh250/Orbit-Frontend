import React, { useContext, useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ChevronLeft, HelpCircle, Star } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import Spinner from "../../components/Spinner";
import QuestModal from "../../components/Quest/QuestModal";
import useLoginGuard from "../../hooks/useLoginGuard";
import useMediaQuery from "../../hooks/useMediaQuery";
import { errorMessage } from "../../utils/errors";

const NO_PROGRESS = { completedNodes: [], solvedProblems: [], activeNode: null, stars: 0, chestsOpened: [] };

export default function QuestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const requireLogin = useLoginGuard();
  const isNarrow = useMediaQuery("(max-width: 767px)");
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
        <Link to="/quest" className="text-[var(--brand-orange)] font-semibold">All quests</Link>
      </EmptyState>
    );
  }
  if (!quest) return <Spinner />;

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

  const handleStartQuest = () => {
    const ids = selectedNode.problemIds || [];
    const target = ids.find((pid) => !progress.solvedProblems.includes(pid)) || ids[0];
    if (!target) return toast.error("This level has no problems yet");
    navigate(`/quest/problem/${target}?questId=${id}&nodeId=${selectedNode.id}`);
  };

  const totalNodes = allNodes.length;


  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans selection:bg-[var(--brand-orange)]/30 flex overflow-hidden">
      
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <div className="h-16 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <Link to="/quest" className="w-8 h-8 flex items-center justify-center rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-primary)] transition-all border border-[var(--border-primary)]">
              <ChevronLeft size={20} />
            </Link>
            <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">{quest.title}</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <span title="Stars" className="flex items-center gap-1 text-xs font-bold text-[var(--brand-orange)]"><Star size={14} fill="currentColor" /> {progress.stars}</span>
            <span className="text-xs font-mono text-[var(--text-tertiary)]">{progress.completedNodes.length}/{totalNodes}</span>
            <div className="hidden md:flex gap-1">
              {Array.from({ length: totalNodes }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-2 w-2 rounded-full ${i < progress.completedNodes.length ? 'bg-[var(--color-easy)]' : 'bg-[var(--bg-tertiary)]'}`}
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Map Area */}
        <div className="flex-1 overflow-y-auto relative bg-[var(--bg-secondary)]">
          <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
          
          <div className="relative max-w-3xl mx-auto px-6 py-12 min-h-full">
            {quest.sections.map((section) => (
              <div key={section.id} className="mb-16 relative">
                <div className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-widest mb-12 pl-4 border-l-2 border-[var(--border-primary)]">
                  {section.title}
                </div>
                
                <div className="flex flex-col items-center gap-16 relative">
                  {/* Dashed Path Line */}
                  <svg className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none z-0" style={{ minHeight: section.nodes.length * 120 }}>
                    <path 
                      d={`M ${isNarrow ? 150 : 336} 20 ${section.nodes.map((_, i) => {
                        // Vertical snake path logic
                        const x = (isNarrow ? 150 : 336) + (Math.sin(i * 1.5) * 40); 
                        const y = i * 120 + 60;
                        return `L ${x} ${y}`;
                      }).join(' ')}`}
                      fill="none"
                      stroke="var(--border-primary)"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />
                  </svg>

                  {section.nodes.map((node, nIdx) => {
                    const status = getNodeStatus(node.id);
                    const xOffset = Math.sin(nIdx * 1.5) * 40; // Matching path offset
                    
                    return (
                    <motion.div
                      key={node.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="relative z-10"
                      style={{ transform: `translateX(${xOffset}px)` }}
                    >
                      {/* Node Item */}
                      <button
                        type="button"
                        className={`
                          group relative flex items-center gap-4 px-5 py-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer
                          ${status === 'active' 
                            ? 'bg-[var(--bg-tertiary)] border-[var(--color-easy)] shadow-[0_0_30px_-5px_rgba(45,181,93,0.4)] scale-110 animate-pulse' 
                            : status === 'completed'
                              ? 'bg-[var(--bg-tertiary)] border-[var(--border-primary)] opacity-80'
                              : 'bg-[var(--bg-tertiary)] border-[var(--border-primary)] opacity-50'}
                        `}
                        onClick={() => handleNodeClick(node)}
                      >
                        {/* Icon Box */}
                        <div className={`
                          w-12 h-12 rounded-xl flex items-center justify-center border overflow-hidden relative
                          ${status === 'active' 
                            ? 'bg-[var(--bg-secondary)] border-[var(--color-easy)]/30' 
                            : status === 'completed'
                              ? 'bg-[var(--color-easy)]/10 border-[var(--color-easy)]/30'
                              : 'bg-[var(--bg-secondary)] border-[var(--border-primary)]'}
                        `}>
                          {status === 'active' && <div className="absolute inset-0 bg-[var(--color-easy)]/10 animate-pulse"></div>}
                          
                          {node.type === 'chest' ? (
                            <img src="/store/treasure.png" alt="Chest" className={`w-8 h-8 object-contain ${status === 'locked' ? 'grayscale opacity-40' : ''}`} />
                          ) : node.type === 'mystery' ? (
                            <HelpCircle size={20} className="text-[var(--text-tertiary)]" />
                          ) : (
                            <img 
                              src="/store/hometree.png" 
                              alt="Level" 
                              className={`w-8 h-8 object-contain ${status === 'locked' ? 'grayscale opacity-30' : ''}`} 
                            />
                          )}
                        </div>

                        {/* Text Content */}
                        <div className="flex flex-col">
                          <span className={`text-sm font-medium ${status === 'locked' ? 'text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]'}`}>
                            {node.title || (node.type === 'chest' ? 'Bonus Chest' : 'Mystery')}
                          </span>
                          {status === 'active' && (
                            <span className="text-[10px] text-[var(--color-easy)] font-bold uppercase tracking-wider">Current</span>
                          )}
                        </div>

                        {/* Active Glow */}
                        {status === 'active' && (
                          <div className="absolute inset-0 rounded-2xl border border-[var(--color-easy)]/50 animate-pulse pointer-events-none"></div>
                        )}
                      </button>
                    </motion.div>
                  )})}
                </div>
              </div>
            ))}
            {!nextNode && <p className="text-center font-bold text-[var(--color-easy)]">Quest complete</p>}
          </div>
        </div>
      </div>


      <QuestModal 
        isOpen={selectedNode !== null}
        title={selectedNode?.title}
        onClose={() => setSelectedNode(null)}
        onConfirm={handleStartQuest} 
      />
    </div>
  );
}
