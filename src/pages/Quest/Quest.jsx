import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Star } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import WorldPicker from "../../components/Quest/WorldPicker";
import WorldStage from "../../components/Quest/WorldStage";
import Count from "../../components/ui/Count";
import Page from "../../components/ui/Page";
import Skeleton from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { NO_PROGRESS, standing } from "../../utils/quests";
import { byWorld } from "../../utils/worlds";

const PANEL = "quest-world";
const lastPlayed = (rows) => rows.filter((row) => row.done && row.next).sort((a, b) => new Date(b.playedAt || 0) - new Date(a.playedAt || 0))[0];

export default function Quest() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [params, setParams] = useSearchParams();
  const [quests, setQuests] = useState([]);
  const [progress, setProgress] = useState({}); // Quest id -> progress
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const { data } = await api.get("/quests");
        // All progress first, so the page opens at the quest that was played last. A failed one counts as not started.
        const all = userId ? await Promise.all(data.map(({ _id }) => api.get(`/quests/progress/${_id}`).catch((err) => console.error("Could not load the quest progress:", err)))) : [];
        if (!current) return;
        setProgress(Object.fromEntries(data.map(({ _id }, i) => [_id, all[i]?.data || NO_PROGRESS])));
        setQuests(data);
      } catch (err) {
        console.error(err);
        if (current) setFailed(true);
      } finally {
        if (current) setLoading(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [userId]);

  const rows = quests.filter((quest) => quest.sections?.length).sort(byWorld).map((quest) => {
    const own = progress[quest._id];
    return { quest, ...standing(quest, own), stars: own?.stars || 0, playedAt: own?.updatedAt };
  });
  const row = rows.find(({ quest }) => quest._id === params.get("world")) || lastPlayed(rows) || rows[0];
  const choose = (id) => setParams({ world: id }, { replace: true, preventScrollReset: true });
  const step = (by) => choose(rows[(rows.indexOf(row) + by + rows.length) % rows.length].quest._id);
  const stars = rows.reduce((sum, r) => sum + r.stars, 0);

  return (
    <Page
      title="Quests" description="Choose a world and light it up, one level at a time."
      actions={stars > 0 && <span className="inline-flex items-center gap-1.5 font-semibold"><Star size={17} className="fill-current text-(--gold)" /> <Count value={stars} /> {stars === 1 ? "star" : "stars"}</span>}
    >
      {loading && <div role="status"><span className="sr-only">Loading</span><Skeleton className="h-[640px] lg:h-[540px] !rounded-card" /></div>}
      {!loading && !row && (
        <EmptyState compact title={failed ? "Could not load quests" : "No quests yet"} text={failed ? "Refresh the page to try again." : "New quests appear here."} />
      )}
      {!loading && row && (
        <div className="worlds card">
          <div className="worlds-inner">
            <WorldPicker rows={rows} chosen={row.quest._id} onChoose={choose} panel={PANEL} />
            <WorldStage id={PANEL} row={row} onStep={step} />
          </div>
        </div>
      )}
    </Page>
  );
}
