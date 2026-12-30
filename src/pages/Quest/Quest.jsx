import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import QuestStage from "../../components/Quest/QuestStage";
import QuestStrip from "../../components/Quest/QuestStrip";
import QuestTotals from "../../components/Quest/QuestTotals";
import Page from "../../components/ui/Page";
import Skeleton from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { NO_PROGRESS, standing } from "../../utils/quests";
import { scatter } from "../../utils/stars";
import { subjectStyle } from "../../utils/subjects";
import { byWorld } from "../../utils/worlds";
import "../../components/Quest/stage.css";

const STARS = scatter(120);
const lastPlayed = (rows) => rows.filter((row) => row.done && row.next).sort((a, b) => new Date(b.playedAt || 0) - new Date(a.playedAt || 0))[0];

/** The page before anything is loaded: the row of quests, a world and the words beside it. */
function Loading() {
  return (
    <div role="status" className="contents">
      <span className="sr-only">Loading</span>
      <div className="quest-strip">{Array.from({ length: 10 }, (_, i) => <span key={i} className="quest-tab"><Skeleton className="quest-tab-world !rounded-full" /><Skeleton className="mt-2 h-3 w-16" /></span>)}</div>
      <div className="quest-stage">
        <div className="quest-stage-world"><Skeleton className="h-[62%] aspect-square mx-auto translate-y-[30%] !rounded-full opacity-50" /></div>
        <div className="quest-stage-words"><Skeleton className="h-4 w-40" /><Skeleton className="mt-4 h-11 w-4/5" /><Skeleton className="mt-5 h-4 w-full max-w-[380px]" /><Skeleton className="mt-7 h-20 w-full max-w-[380px]" /><Skeleton className="mt-7 h-12 w-48" /></div>
      </div>
    </div>
  );
}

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
  const now = rows.find(({ quest }) => quest._id === params.get("world")) || lastPlayed(rows) || rows.find((row) => row.next) || rows[0];

  if (!loading && !now) {
    return (
      <Page title="Quests" description="Choose a world and light it up, one level at a time." width="full">
        <EmptyState compact title={failed ? "Could not load quests" : "No quests yet"} text={failed ? "Refresh the page to try again." : "New quests appear here."} />
      </Page>
    );
  }
  return (
    <main className="quests">
      <div className="quests-page" style={{ "--quest": now ? subjectStyle(now.quest.category).color : "transparent" }}>
        <svg aria-hidden="true" className="quests-sky">{STARS.map(([x, y, r]) => <circle key={x} cx={`${x * 100}%`} cy={`${y * 100}%`} r={r} />)}</svg>
        <h1 className="sr-only">Quests</h1>
        {loading ? <Loading /> : (
          <>
            {user && <QuestTotals rows={rows} />}
            {/* The address remembers the chosen quest, for the way back from its islands. */}
            <QuestStrip rows={rows} now={now} onChoose={({ quest }) => setParams({ world: quest._id }, { replace: true })} />
            <QuestStage row={now} />
          </>
        )}
      </div>
    </main>
  );
}
