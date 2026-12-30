import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Check, Star } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import Islands from "../../components/Quest/Islands";
import IslandsList from "../../components/Quest/IslandsList";
import IslandsSkeleton from "../../components/Quest/IslandsSkeleton";
import IslandTabs from "../../components/Quest/IslandTabs";
import { BESIDE } from "../../components/Quest/islandsMap";
import { readLevels } from "../../components/Quest/questLevels";
import { loadProgress, saveProgress } from "../../components/Quest/questProgress";
import World from "../../components/Quest/World";
import BackLink from "../../components/ui/BackLink";
import Count from "../../components/ui/Count";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useTitle from "../../hooks/useTitle";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { NO_PROGRESS } from "../../utils/quests";
import { subjectStyle } from "../../utils/subjects";
import { worldOf } from "../../utils/worlds";

const seenKey = (id) => `orbit-quest-${id}`;
const allQuests = (id) => `/quest?world=${id}`;

/** Where the page starts: the level of the address (`?level=4`), unless it was finished since the last visit, and the lamp the balloon was at. */
function startOf(quest, id, level) {
  const { levels, here } = quest;
  const last = sessionStorage.getItem(seenKey(id));
  const seen = last === null ? Math.max(0, here - 1) : Math.min(Number(last), here);
  const wanted = levels.findIndex((l) => String(l.id) === level);
  const chosen = wanted === -1 || wanted === here || (seen < here && wanted === seen) ? null : wanted;
  return { balloon: seen, chosen, open: chosen ?? here };
}

const scrolling = () => (lessMotion() ? "auto" : "smooth");

/** Brings a level into view once the list has changed. `focus` is for a button that has gone away with the click. */
const reveal = (i, { focus = false, scroll = true } = {}) => requestAnimationFrame(() => {
  const row = document.getElementById(`quest-level-${i}`);
  if (!row) return;
  if (focus) row.focus({ preventScroll: true });
  const { top, bottom } = row.getBoundingClientRect();
  if (scroll && (top < 90 || bottom > window.innerHeight - 130)) row.parentElement.scrollIntoView({ block: "nearest", behavior: scrolling() });
});

function QuestIslands({ data, progress, onProgress, signedIn }) {
  const id = data._id;
  const quest = useMemo(() => ({ ...readLevels(data, progress), stars: progress.stars }), [data, progress]);
  const { levels, sections, here, done, finished } = quest;
  const { color } = subjectStyle(data.category);
  const requireLogin = useLoginGuard();
  const [params, setParams] = useSearchParams();
  const [start] = useState(() => startOf(quest, id, params.get("level")));
  const [arriving, setArriving] = useState(true); // The balloon is still where it was seen last
  const [chosen, setChosen] = useState(start.chosen); // A level that is open in the list instead of the next one
  const [near, setNear] = useState(null); // The level that is pointed at
  const [reward, setReward] = useState(null); // { i, stars } of a chest that was opened just now
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const page = useRef(null);

  const at = chosen ?? here;
  const focus = sections.findIndex(({ first, levels: own }) => at < first + own.length);
  const balloon = arriving ? start.balloon : Math.min(near ?? at, here);

  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), 700);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => sessionStorage.setItem(seenKey(id), here), [id, here]);

  // The address remembers the level, for the way back from a problem.
  const level = chosen === null ? null : String(levels[chosen].id);
  useEffect(() => {
    if (params.get("level") !== level) setParams(level ? { level } : {}, { replace: true, preventScrollReset: true });
  }, [level, params, setParams]);

  // Beside the islands the list can be longer than the screen. Below them the islands come first.
  useEffect(() => {
    if (page.current.clientWidth >= BESIDE) reveal(start.open);
  }, [start]);

  const open = (i) => {
    setReward(null);
    setNear(null);
    setChosen(i === here ? null : i);
  };
  const choose = (i) => {
    open(i);
    reveal(i);
  };
  const back = () => {
    open(here);
    reveal(here, { focus: true });
  };
  /** From an opened chest to the next level. On small screens the islands may be out of view. */
  const fly = () => {
    const below = page.current.clientWidth < BESIDE;
    open(here);
    reveal(here, { focus: true, scroll: !below });
    if (below) window.scrollTo({ top: 0, behavior: scrolling() });
  };
  const visit = (s) => {
    const { first, levels: own } = sections[s];
    choose(here >= first && here < first + own.length ? here : first);
  };

  /** Opens a chest, or closes a level that has nothing left to solve. First on the server, then on the page. */
  const finish = async ({ i, id: nodeId, gift }) => {
    if (sending.current || !requireLogin("Sign in to start this quest")) return;
    sending.current = true;
    setBusy(true);
    try {
      const saved = await saveProgress({ questId: id, nodeId, type: gift || "node" });
      if (gift) {
        setReward({ i, stars: saved.stars - progress.stars });
        setChosen((old) => old ?? i); // The balloon waits at the chest
      }
      onProgress(saved);
      const now = readLevels(data, saved);
      if (!gift || now.finished) reveal(now.here, { focus: true }); // The button has gone away
    } catch (err) {
      toast.error(errorMessage(err, "Could not open this"));
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <main ref={page} className="qs" style={{ "--quest": color }}>
      <div className="qs-page">
        <div className="qs-words">
          <BackLink to={allQuests(id)} className="">All quests</BackLink>
          <header className="qs-head">
            <Link to={allQuests(id)} tabIndex={-1} aria-hidden="true" className="qs-world"><World kind={worldOf(data)} color={color} share={done / levels.length} count={720} className="w-full h-full" /></Link>
            <div className="min-w-0">
              <h1 className="qs-title">{data.title}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted">
                {finished ? <span className="flex items-center gap-1.5 font-semibold text-success"><Check size={15} strokeWidth={3} aria-hidden="true" /> Finished</span> : <span>{signedIn ? <><b className="font-semibold text-ink">{done} of {levels.length}</b> levels</> : plural(levels.length, "level")}</span>}
                {signedIn && <span className="flex items-center gap-1.5"><Star size={14} aria-hidden="true" className="fill-current text-(--gold)" /> <span><b className="font-semibold text-ink"><Count value={quest.stars} /></b> {quest.stars === 1 ? "star" : "stars"}</span></span>}
              </p>
            </div>
          </header>
          {sections.length > 1 && <IslandTabs sections={sections} focus={focus} onVisit={visit} />}
          <IslandsList
            quest={quest} focus={focus} at={at} near={near} reward={reward?.i === at ? reward.stars : 0} busy={busy}
            linkTo={(own, problem) => `/quest/problem/${problem._id}?questId=${id}&nodeId=${own.id}`} guard={(e) => requireLogin("Sign in to start this quest") || e.preventDefault()}
            onNear={setNear} onChoose={choose} onFinish={finish} onFly={fly} onBack={back}
          />
        </div>
        <Islands quest={quest} focus={focus} at={at} here={here} balloon={balloon} near={near} sparks={reward?.stars > 0 ? reward.i : null} onNear={setNear} onChoose={choose} onVisit={visit} />
      </div>
    </main>
  );
}

export default function QuestDetail() {
  const { id } = useParams();
  const { user, loading } = useContext(AuthContext);
  const userId = user?._id;
  const [loaded, setLoaded] = useState({}); // { quest, progress } or { error, gone }
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (loading) return undefined;
    let current = true;
    setLoaded({});
    Promise.all([api.get(`/quests/${id}`), userId ? loadProgress(id) : NO_PROGRESS])
      .then(([{ data }, progress]) => current && setLoaded({ quest: data, progress }))
      .catch((err) => current && setLoaded({ error: errorMessage(err, "Could not load this quest"), gone: err.response?.status === 404 }));
    return () => {
      current = false;
    };
  }, [id, userId, loading, attempt]);

  const { quest, progress, error, gone } = loaded;
  useTitle(quest?.title);
  if (error) {
    return (
      <EmptyState title="Quest unavailable" text={error}>
        {!gone && <button type="button" onClick={() => setAttempt(attempt + 1)} className="btn btn-primary">Try again</button>}
        <Link to="/quest" className="btn btn-secondary">All quests</Link>
      </EmptyState>
    );
  }
  if (quest?._id !== id) return <IslandsSkeleton back={allQuests(id)} />;
  if (!quest.sections.some(({ nodes }) => nodes.length)) {
    return (
      <EmptyState title={quest.title} text="This quest has no levels yet.">
        <Link to="/quest" className="btn btn-secondary">All quests</Link>
      </EmptyState>
    );
  }
  return <QuestIslands key={`${id}-${userId}`} data={quest} progress={progress} onProgress={(saved) => setLoaded({ quest, progress: saved })} signedIn={Boolean(userId)} />;
}
