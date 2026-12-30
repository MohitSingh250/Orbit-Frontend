import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import QuestCard from "../../components/Quest/QuestCard";
import QuestNow from "../../components/Quest/QuestNow";
import QuestTreasure from "../../components/Quest/QuestTreasure";
import Page from "../../components/ui/Page";
import Skeleton from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { NO_PROGRESS, standing } from "../../utils/quests";
import { byWorld } from "../../utils/worlds";

const lastPlayed = (rows) => rows.filter((row) => row.done && row.next).sort((a, b) => new Date(b.playedAt || 0) - new Date(a.playedAt || 0))[0];

export default function Quest() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [params] = useSearchParams();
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
  const now = rows.find(({ quest }) => quest._id === params.get("world")) || lastPlayed(rows) || rows.find((row) => row.next) || rows[0];
  const others = rows.filter((row) => row !== now);

  return (
    <Page title="Quests" description="Choose a world and light it up, one level at a time." width="full">
      {loading && (
        <div role="status">
          <span className="sr-only">Loading</span><Skeleton className="h-[380px] !rounded-card" />
          <div className="mt-8 quest-grid">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-[300px] !rounded-card" />)}</div>
        </div>
      )}
      {!loading && !now && (
        <EmptyState compact title={failed ? "Could not load quests" : "No quests yet"} text={failed ? "Refresh the page to try again." : "New quests appear here."} />
      )}
      {!loading && now && (
        <>
          <QuestNow row={now} />
          {others.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3.5 text-lg">More quests</h2>
              <ul className="quest-grid stagger">
                {others.map((row) => <li key={row.quest._id}><QuestCard row={row} /></li>)}
                {user && <li><QuestTreasure rows={rows} /></li>}
              </ul>
            </section>
          )}
        </>
      )}
    </Page>
  );
}
