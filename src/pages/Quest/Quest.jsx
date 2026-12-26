import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import OrbitArt from "../../components/ui/OrbitArt";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";

const GRID = "grid gap-4 sm:grid-cols-2";
const levelCount = (quest) => quest.sections?.reduce((sum, section) => sum + section.nodes.length, 0) || quest.totalLevels;

export default function Quest() {
  const [quests, setQuests] = useState([]);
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

  return (
    <Page title="Quests" description="Short levels of a few problems each. Finish one to open the next, and collect stars from the chests on the way.">
      {loading && <CardsSkeleton cards={4} className={GRID} height="h-[168px]" />}
      {!loading && quests.length === 0 && (
        <EmptyState compact title={failed ? "Could not load quests" : "No quests yet"} text={failed ? "Refresh the page to try again." : "New quests appear here."} />
      )}
      {!loading && quests.length > 0 && (
        <div className={GRID}>
          {quests.map((quest, i) => {
            const { color, Icon } = subjectStyle(quest.category);
            return (
              <Link key={quest._id} to={`/quest/${quest._id}`} className="card card-link relative overflow-hidden min-h-[168px] p-5 flex flex-col">
                <OrbitArt color={color} seed={i} />
                <Icon size={22} style={{ color }} aria-hidden="true" />
                <h2 className="relative mt-4 pr-16 text-lg leading-snug">{quest.title}</h2>
                {quest.description && <p className="relative mt-1 pr-10 text-sm text-muted line-clamp-2">{quest.description}</p>}
                <span className="relative mt-auto pt-4 flex items-center justify-between text-sm">
                  <span className="text-faint">{plural(levelCount(quest), "level")}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">Open <ArrowRight size={15} /></span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </Page>
  );
}
