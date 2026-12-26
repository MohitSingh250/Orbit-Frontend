import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Bar from "../../components/ui/Bar";
import OrbitArt from "../../components/ui/OrbitArt";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";

const GRID = "grid gap-4 sm:grid-cols-2";
const levelCount = (quest) => quest.sections?.reduce((sum, section) => sum + section.nodes.length, 0) || quest.totalLevels;

export default function Quest() {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const [quests, setQuests] = useState([]);
  const [doneIn, setDoneIn] = useState({}); // Quest id -> finished levels
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api.get("/quests")
      .then((res) => setQuests(res.data))
      .catch((err) => {
        console.error(err);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    for (const { _id } of quests) {
      api.get(`/quests/progress/${_id}`)
        .then(({ data }) => current && setDoneIn((all) => ({ ...all, [_id]: data.completedNodes.length })))
        .catch((err) => console.error("Could not load the quest progress:", err));
    }
    return () => {
      current = false;
    };
  }, [quests, userId]);

  return (
    <Page title="Quests" description="Short levels of a few problems each. Finish one to open the next, and collect stars from the chests on the way.">
      {loading && <CardsSkeleton cards={4} className={GRID} height="h-[168px]" />}
      {!loading && quests.length === 0 && (
        <EmptyState compact title={failed ? "Could not load quests" : "No quests yet"} text={failed ? "Refresh the page to try again." : "New quests appear here."} />
      )}
      {!loading && quests.length > 0 && (
        <div className={`stagger ${GRID}`}>
          {quests.map((quest, i) => {
            const { color, Icon } = subjectStyle(quest.category);
            const levels = levelCount(quest);
            const done = doneIn[quest._id] || 0;
            const finished = done > 0 && done >= levels;
            return (
              <Link key={quest._id} to={`/quest/${quest._id}`} className="group card card-link relative overflow-hidden min-h-[168px] p-5 flex flex-col">
                <OrbitArt color={color} seed={i} />
                <Icon size={22} style={{ color }} aria-hidden="true" />
                <h2 className="relative mt-4 pr-16 text-lg leading-snug">{quest.title}</h2>
                {quest.description && <p className="relative mt-1 pr-10 text-sm text-muted line-clamp-2">{quest.description}</p>}
                <span className="relative mt-auto pt-4 flex items-center justify-between text-sm">
                  {finished
                    ? <span className="inline-flex items-center gap-1.5 font-medium text-success"><Check size={15} strokeWidth={3} /> Finished</span>
                    : <span className="text-faint">{done > 0 ? `${done} of ${plural(levels, "level")}` : plural(levels, "level")}</span>}
                  <span className="inline-flex items-center gap-1.5 font-semibold">{done > 0 && !finished ? "Continue" : "Open"} <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" /></span>
                </span>
                {done > 0 && <Bar value={done / levels} color="var(--color-success)" label={`${done} of ${levels} levels done`} className="mt-3" />}
              </Link>
            );
          })}
        </div>
      )}
    </Page>
  );
}
