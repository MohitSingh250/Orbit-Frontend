import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Gift, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import { AuthContext } from "../../context/AuthContext";
import EmptyState from "../../components/EmptyState";
import ChestOpen from "../../components/Quest/ChestOpen";
import QuestMap from "../../components/Quest/QuestMap";
import QuestModal from "../../components/Quest/QuestModal";
import World from "../../components/Quest/World";
import BackLink from "../../components/ui/BackLink";
import Count from "../../components/ui/Count";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoginGuard from "../../hooks/useLoginGuard";
import { errorMessage } from "../../utils/errors";
import { isGift, levelTitle, NO_PROGRESS, standing } from "../../utils/quests";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";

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
  const [reward, setReward] = useState(null);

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

  const row = standing(quest, progress);
  const { levels, done, next } = row;
  const { color, Icon } = subjectStyle(quest.category);

  const openReward = async (node) => {
    if (opening) return;
    setOpening(true);
    try {
      const { data } = await api.post("/quests/progress", { questId: id, nodeId: node.id, type: node.type });
      setReward({ stars: data.stars - progress.stars, total: data.stars, last: !standing(quest, data).next, progress: data });
    } catch (err) {
      toast.error(errorMessage(err, "Could not open this"));
    } finally {
      setOpening(false);
    }
  };

  // The ship flies on when the chest is closed, after the focus is back on the map.
  const closeReward = () => {
    setReward(null);
    requestAnimationFrame(() => setProgress(reward.progress));
  };

  const openLevel = (level) => {
    const finished = row.isDone(level);
    if (!finished && level !== next) return toast("Finish the earlier levels first");
    if (!requireLogin("Sign in to start this quest")) return;
    if (!isGift(level)) return setSelectedNode(level);
    if (finished) return toast("You have already opened this");
    openReward(level);
  };

  const openProblem = (index) => {
    const target = levelProblems[index];
    if (!target) return toast.error("This level has no problems yet");
    navigate(`/quest/problem/${target}?questId=${id}&nodeId=${selectedNode.id}`);
  };

  const levelProblems = selectedNode?.problemIds || [];
  const region = selectedNode && quest.sections.find((section) => section.nodes.includes(selectedNode));

  return (
    <Page>
      <BackLink to={`/quest?world=${id}`}>All quests</BackLink>
      <header className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-4">
        <World kind={worldOf(quest)} color={color} share={row.share} count={520} className="w-[84px] h-[84px] sm:w-[124px] sm:h-[124px] shrink-0 -my-1.5 -ml-1.5" />
        <div className="flex-1 min-w-[190px]">
          <h1 className="flex items-center gap-2.5 text-[24px] sm:text-[32px] leading-[1.12]">{quest.title} <Icon size={20} aria-hidden="true" className="shrink-0" style={{ color }} /></h1>
          {quest.description && <p className="mt-1.5 max-w-[56ch] text-sm sm:text-[15px] text-muted text-pretty">{quest.description}</p>}
        </div>
        <div className="max-sm:w-full flex items-center gap-x-6">
          <div className="max-sm:flex-1 sm:w-[168px] text-sm">
            <p className="mb-2 flex items-center justify-between gap-3">
              <span className="text-muted"><b className="font-semibold text-ink">{done} of {levels.length}</b> levels</span>
              <span title={progress.stars === 1 ? "1 star" : `${progress.stars} stars`} className="flex items-center gap-1.5 font-semibold"><Star size={15} aria-label="Stars" className="fill-current text-(--gold)" /> <Count value={progress.stars} /></span>
            </p>
            <Bar value={row.share} color={color} label={`${done} of ${levels.length} levels done`} />
          </div>
          {next && (
            <button type="button" onClick={() => openLevel(next)} disabled={opening} className="btn btn-primary min-h-[44px]">
              {isGift(next) ? <><Gift size={16} /> Open the {next.type === "chest" ? "chest" : "mystery"}</> : <>{done ? "Continue" : "Start"} <ArrowRight size={16} /></>}
            </button>
          )}
        </div>
      </header>

      <QuestMap key={id} quest={quest} row={row} solvedProblems={progress.solvedProblems} color={color} onOpen={openLevel} />
      {!next && <p className="mt-6 text-center font-semibold text-success">Quest complete. Well done!</p>}

      <QuestModal
        isOpen={selectedNode !== null}
        title={selectedNode && levelTitle(selectedNode)}
        place={region && `${region.title}, level ${levels.indexOf(selectedNode) + 1} of ${levels.length}`}
        color={color}
        problems={levelProblems.map((pid) => progress.solvedProblems.includes(pid))}
        onClose={() => setSelectedNode(null)}
        onOpen={openProblem}
      />
      <ChestOpen reward={reward} onClose={closeReward} />
    </Page>
  );
}
